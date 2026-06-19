// Orchestrator for the scheduler's onViewChange: clears existing marked
// timespans and rebuilds them for the active view (week_unit / week) from the
// clinic + doctor shift data carried in `ctx`.
import { createZoneMarkedTimespan, filterShifts, findMissingNumbers } from './zones';
import {
  handleCommonClinicShifts,
  handleRecClinicShifts,
  handleWeekShifts,
} from './clinicShifts';
import {
  handleCommonDoctorShifts,
  handleRecDoctorShifts,
} from './doctorShifts';

export function applyTimespans(ctx, newMode, newDate) {
  const { scheduler, settings, clinicShifts, doctorShifts, doctors } = ctx;

  scheduler.deleteMarkedTimespan(); // delete all timespans to rerender
  // setting up doctors shifts with timespans
  if (newMode == 'week_unit') {
    const startDate = new Date(scheduler.date.date_part(newDate)); // start date of the view
    const endDate = new Date(scheduler.date.add(startDate, 1, 'day')); // end date of the view
    //main logic for creating timespans

    // firstly check if there are clinic weekends
    // then check if there are custom clinic shifts
    // then check for doctor shifts

    // apply clinic weekends
    if (settings && settings.length) {
      settings[0].weekend_days.forEach(weekday => {
        createZoneMarkedTimespan(
          scheduler,
          weekday,
          'fullday',
          false,
          'dhx_time_block',
          'offHours',
          'Day Off'
        );
      });
      if (clinicShifts && clinicShifts.length) {
        const filteredClinicShifts = filterShifts(
          clinicShifts,
          startDate,
          endDate
        );
        if (filteredClinicShifts && filteredClinicShifts.length) {
          scheduler.deleteMarkedTimespan({
            days: startDate.getDay(),
          }); // delete clinic weekends if they exist
          filteredClinicShifts.forEach(clinicShift => {
            if (clinicShift.rrule) {
              const currentRepeatStartDate = new Date(clinicShift.start_date);
              const currentRepeatEndDate = new Date(
                currentRepeatStartDate.valueOf() + clinicShift.duration * 1000
              );
              handleRecClinicShifts(
                ctx,
                clinicShift,
                currentRepeatStartDate,
                currentRepeatEndDate,
                startDate
              );
            } else {
              handleCommonClinicShifts(ctx, clinicShift, startDate);
            }
          });
        }
      }
      // apply doctor shifts
      if (doctorShifts && doctorShifts.length) {
        // filter shifts that in bounds
        const filteredDoctorShifts = filterShifts(
          doctorShifts,
          startDate,
          endDate
        );
        if (filteredDoctorShifts && filteredDoctorShifts.length) {
          scheduler.deleteMarkedTimespan({
            days: startDate.getDay(),
          }); // delete clinic weekends and custom shifts if they exist
          filteredDoctorShifts.forEach(doctorShift => {
            if (doctorShift.rrule) {
              const currentRepeatStartDate = new Date(doctorShift.start_date);
              const currentRepeatEndDate = new Date(
                currentRepeatStartDate.valueOf() + doctorShift.duration * 1000
              );
              handleRecDoctorShifts(
                ctx,
                doctorShift,
                currentRepeatStartDate,
                currentRepeatEndDate,
                startDate,
                endDate
              );
            } else {
              handleCommonDoctorShifts(ctx, doctorShift, startDate, endDate);
            }
          });
          const doctorSectionsArr = filteredDoctorShifts.map(shift => {
            return shift.doctor_id;
          });
          const uniqSections = [...new Set(doctorSectionsArr)];
          const missedSections = findMissingNumbers(
            uniqSections,
            doctors.length
          );
          if (missedSections && missedSections.length) {
            createZoneMarkedTimespan(
              scheduler,
              startDate,
              'fullday',
              false,
              'dhx_time_block',
              'offHours',
              'Day Off',
              missedSections
            );
          }
        }
      }
    }
  }
  if (newMode == 'week') {
    const startDate = new Date(
      scheduler.date.date_part(scheduler.getState().min_date)
    ); // start date of the view
    const endDate = new Date(scheduler.date.add(startDate, 7, 'day')); // end date of the view
    //main logic for creating timespans
    if (settings && settings.length) {
      settings[0].weekend_days.forEach(weekday => {
        createZoneMarkedTimespan(
          scheduler,
          weekday,
          'fullday',
          false,
          'dhx_time_block',
          'offHours',
          'Day Off'
        );
      });
      if (clinicShifts && clinicShifts.length) {
        scheduler.deleteMarkedTimespan({ days: startDate.getDay() }); // delete clinic weekends if they exist
        handleWeekShifts(ctx, clinicShifts, startDate, endDate);
      }
    }
  }
  scheduler.updateView();
}
