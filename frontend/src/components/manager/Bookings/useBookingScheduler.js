import { useEffect, useRef, useState } from 'react';
import { Scheduler } from '@dhx/trial-scheduler';
import '@dhx/trial-scheduler/codebase/dhtmlxscheduler.css';
import {
  prepareDoctors,
  prepareShifts,
  prepareAppointments,
  createLookups,
  attachAvatars,
} from './transforms';
import {
  configureScheduler,
  getTimeFormatString,
} from './bookingSchedulerConfig';
import { registerTemplates } from './bookingTemplates';
import { registerClientAutocomplete } from './clientAutocomplete';
import { registerEventHandlers, attachDataProcessor } from './bookingEvents';
import { applyTimespans } from './timespans/applyTimespans';

/**
 * Owns the DHTMLX scheduler instance for the bookings view: prepares the data,
 * configures the instance, registers templates/autocomplete/events, draws the
 * timespans, and tears the instance down on cleanup. Returns the live instance
 * (or `{}` before the first build) for the component to pass to the minical and
 * the `addEventNow` ref.
 *
 * The instance is rebuilt when the underlying data changes, but a change of the
 * doctor/specialization *filter* only re-applies the filter in place
 * (setCurrentView) rather than recreating the whole scheduler — the filter
 * functions read the latest filter through `filtersRef`.
 */
export function useBookingScheduler({
  containerRef,
  data,
  filters,
  dispatch,
  fetchClients,
  onCreateClient,
}) {
  const {
    doctors,
    appointments,
    settings,
    specializations,
    clients,
    clinicShifts,
    doctorShifts,
  } = data;
  const [scheduler, setScheduler] = useState({});

  // Latest scheduler instance and filter, read by the filter effect and the
  // event handlers without forcing a full rebuild.
  const schedulerRef = useRef(null);
  const filtersRef = useRef(filters);
  const isFirstFilterRun = useRef(true);

  useEffect(() => {
    const instance = Scheduler.getSchedulerInstance();
    schedulerRef.current = instance;
    setScheduler(instance);

    // Prepare (clone + decorate) the data so we never mutate Redux state.
    const doctorsData = prepareDoctors(doctors);
    const clinicShiftsData = prepareShifts(clinicShifts);
    const doctorShiftsData = prepareShifts(doctorShifts);
    const lookups = createLookups({
      doctors: doctorsData,
      specializations,
      clients,
    });
    const appointmentsData = prepareAppointments(appointments, lookups);
    const findAvatar = attachAvatars(doctorsData);
    const formatFunc = instance.date.date_to_str(getTimeFormatString(settings));

    // Configure the instance.
    configureScheduler(instance, { settings, doctors: doctorsData });
    registerClientAutocomplete(instance, {
      dispatch,
      fetchClients,
      onCreateClient,
    });
    registerTemplates(instance, {
      getDoctor: lookups.getDoctor,
      formatFunc,
      findAvatar,
    });
    registerEventHandlers(instance, {
      getLookups: () => lookups,
      getFilters: () => filtersRef.current,
    });

    const ctx = {
      scheduler: instance,
      settings,
      clinicShifts: clinicShiftsData,
      doctorShifts: doctorShiftsData,
      doctors: doctorsData,
    };
    instance.attachEvent('onViewChange', (newMode, newDate) =>
      applyTimespans(ctx, newMode, newDate)
    );

    instance.init(containerRef.current, new Date(), 'week_unit');
    instance.parse(appointmentsData);
    attachDataProcessor(instance);

    return () => {
      instance.destructor();
    };
    // Intentionally excludes `filters` (handled in place below) and the other
    // closed-over values; a change to any listed dataset rebuilds the instance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, doctors, settings, clinicShifts, appointments, doctorShifts]);

  // Re-apply the filter in place when it changes, without rebuilding the
  // scheduler. The filter functions read filtersRef, so we just refresh the
  // current view. Skips the initial run (the build effect already renders).
  useEffect(() => {
    filtersRef.current = filters;
    if (isFirstFilterRun.current) {
      isFirstFilterRun.current = false;
      return;
    }
    const instance = schedulerRef.current;
    if (instance && typeof instance.setCurrentView === 'function') {
      try {
        instance.setCurrentView();
      } catch {
        /* re-filter is best-effort; ignore if the view isn't ready */
      }
    }
  }, [filters]);

  return scheduler;
}
