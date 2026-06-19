import { useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { g2l } from '../../../utils/helpers';
import { fetchDoctors } from '../../../features/doctorSlice';
import { fetchAppointments } from '../../../features/appointmentSlice';
import { fetchDoctorShifts } from '../../../features/doctorShiftSlice';
import { fetchSettings } from '../../../features/settingsSlice';
import { fetchSpecializations } from '../../../features/specializationsSlice';
import { Scheduler } from '@dhx/trial-scheduler';
import '@dhx/trial-scheduler/codebase/dhtmlxscheduler.css';
import './MyAppointments.css';
import { apiURL } from '../../../env.js';
import { getToken } from '../../../auth/session';

const MyAppointments = () => {
  let container = useRef();
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(fetchDoctors());
    dispatch(fetchAppointments());
    dispatch(fetchDoctorShifts());
    dispatch(fetchSettings());
    dispatch(fetchSpecializations());
  }, [dispatch]);

  const { appointments } = useSelector(state => state.appointments);
  const { doctors } = useSelector(state => state.doctors);
  useEffect(() => {
    let schedulerWidget = Scheduler.getSchedulerInstance();

    const cloneAppointments = structuredClone(appointments);
    cloneAppointments.forEach(e => {
      e.date = g2l(e.start_datetime);
      e.start_date = new Date(e.date);
      e.end_date = new Date(e.date + 60 * 60 * 1000);
    });
    let filteredAppointments = cloneAppointments.filter(appointment => {
      if (appointment.start_date > Date.now()) {
        return appointment;
      }
    });

    function getDoctor(id) {
      if (doctors.length != 0) {
        return doctors.find(d => d.id == id);
      }
    }

    schedulerWidget.plugins({
      agenda_view: true,
      limit: true,
      readonly: true,
    });

    schedulerWidget.locale.labels.agenda_tab = 'My Appointments';
    schedulerWidget.config.details_on_create = false;
    schedulerWidget.config.details_on_dblclick = false;
    schedulerWidget.config.drag_create = false;
    schedulerWidget.config.dblclick_create = false;
    schedulerWidget.config.readonly = true;
    schedulerWidget.config.agenda_end = new Date(
      new Date().getFullYear() + 1,
      1,
      1
    );

    schedulerWidget.config.header = [
      'agenda',
      'month',
      'spacer',
      'prev',
      'date',
      'next',
    ];
    schedulerWidget.templates.agenda_text = function (start, end, ev) {
      return `<p>Dr. <strong>${getDoctor(ev.doctor_id) ? getDoctor(ev.doctor_id).first_name + ' ' + getDoctor(ev.doctor_id).last_name : 'unknown'}</strong></p><p>Notes: ${ev.notes}</p>`;
    };
    schedulerWidget.templates.event_bar_text = function (start, end, ev) {
      return `${getDoctor(ev.doctor_id) ? getDoctor(ev.doctor_id).first_name + ' ' + getDoctor(ev.doctor_id).last_name : 'unknown'}`;
    };
    schedulerWidget.init(container.current, new Date(), 'agenda');
    schedulerWidget.parse(filteredAppointments);
    const dp = schedulerWidget.createDataProcessor({
      url: `${apiURL}/appointments/scheduler`,
      mode: 'REST-JSON',
    });
    dp.setTransactionMode({
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });
    return () => {
      schedulerWidget.destructor();
    };
  }, [appointments]);

  return (
    <div
      ref={container}
      id="agendaScheduler"
      className="min-h-full flex-1 overflow-auto"
    ></div>
  );
};

export default MyAppointments;
