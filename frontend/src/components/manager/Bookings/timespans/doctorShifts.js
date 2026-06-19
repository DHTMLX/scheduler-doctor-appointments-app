// Doctor-level timespan builders for the week_unit view. Each receives the
// shared `ctx` ({ scheduler, settings, clinicShifts, ... }) and draws the
// doctor's working / off-hours / day-off / vacation zones, taking custom
// clinic shifts into account.
import { formatTime } from '../../../../utils/helpers';
import {
  createZoneMarkedTimespan,
  createTimespanZone,
  filterShifts,
  calculateDoctorWorkZone,
  invertTimePeriods,
  allShiftsHaveSameStatus,
} from './zones';
import { createCustomHoursHTML } from './format';

export function handleDoctorWithClinicShifts(
  ctx,
  doctorShift,
  currentRepeatStartDate,
  currentRepeatEndDate,
  startDate,
  endDate,
  type
) {
  const { scheduler, settings, clinicShifts } = ctx;
  let customClinicShifts = [];
  const day = startDate.getDay();
  // need only those clinic shifts that in bounds
  const filteredClinicShifts = filterShifts(clinicShifts, startDate, endDate);
  customClinicShifts = filteredClinicShifts.map(customClinicShift => {
    if (customClinicShift.rrule) {
      return {
        ...customClinicShift,
        start_date: new Date(customClinicShift.start_date),
        end_date:
          customClinicShift.start_date.valueOf() +
          customClinicShift.duration * 1000,
      };
    }
    return customClinicShift;
  });

  if (doctorShift.status === 'working') {
    const startHour = new Date(currentRepeatStartDate).getHours();
    const startMin = new Date(currentRepeatStartDate).getMinutes();
    const endHour = new Date(currentRepeatEndDate).getHours();
    const endMin = new Date(currentRepeatEndDate).getMinutes();
    const formattedStartTime = formatTime(startHour, startMin, settings[0]); // function that convert AM -> 24
    const formattedEndTime = formatTime(endHour, endMin, settings[0]);
    let doctorZone = [startHour * 60 + startMin, endHour * 60 + endMin];
    let html = `<div>${formattedStartTime}-${formattedEndTime}</div>`;
    // take into account custom clinic shifts
    let resultZone = [];
    //special logic for calculating timespans with doctor shifts and custom clinic shifts
    if (customClinicShifts.length) {
      let workingZone = [];
      let offHoursZone = [];
      let dayOff = null;
      let holiday = null;
      customClinicShifts.forEach(customClinicShift => {
        if (customClinicShift.status === 'working') {
          let customZone = [];
          customZone.push(createTimespanZone(customClinicShift.start_date));
          customZone.push(createTimespanZone(customClinicShift.end_date));
          workingZone.push(
            calculateDoctorWorkZone(doctorZone, customZone, 'working')
          );
        }
        if (
          customClinicShift.status === 'dayOff' &&
          customClinicShift.end_date - customClinicShift.start_date <
            24 * 60 * 60 * 1000
        ) {
          let customZone = [];
          customZone.push(createTimespanZone(customClinicShift.start_date));
          customZone.push(createTimespanZone(customClinicShift.end_date));
          offHoursZone.push(customZone);
        }
        if (
          customClinicShift.status === 'dayOff' &&
          customClinicShift.end_date - customClinicShift.start_date ==
            24 * 60 * 60 * 1000
        ) {
          dayOff = 'fullday';
        }
        if (customClinicShift.status === 'holiday') {
          holiday = 'fullday';
        }
      });
      if (dayOff) {
        createZoneMarkedTimespan(
          scheduler,
          day,
          'fullday',
          false,
          'dhx_time_block',
          'offHours',
          'Day Off',
          doctorShift.doctor_id
        );
        return; // don't take into account other shifts if there day off or holiday
      }
      if (holiday) {
        createZoneMarkedTimespan(
          scheduler,
          day,
          'fullday',
          false,
          'dhx_time_block',
          'holiday',
          'Holiday',
          doctorShift.doctor_id
        );
        return; // don't take into account other shifts if there day off or holiday
      }
      // merge logic for different status shifts
      if (allShiftsHaveSameStatus(customClinicShifts)) {
        if (customClinicShifts[0].status === 'working') {
          // for all custom work shifts
          const mergedZone = [].concat(...workingZone);
          html = createCustomHoursHTML(mergedZone, settings[0]);
          // here off hours timespans for working shifts
          createZoneMarkedTimespan(
            scheduler,
            day,
            mergedZone,
            true,
            'dhx_time_block',
            'offHours',
            'Off Hours',
            doctorShift.doctor_id
          );
          // here working hours timespan
          createZoneMarkedTimespan(
            scheduler,
            day,
            mergedZone,
            false,
            '',
            'working',
            html,
            doctorShift.doctor_id
          );
        } else {
          // for all custom off hours shifts
          let sortedZones = offHoursZone.sort((a, b) => a - b);
          let workingZones = calculateDoctorWorkZone(
            doctorZone,
            sortedZones,
            'dayOff'
          );
          let offZones = invertTimePeriods(workingZones);
          offZones.forEach(zone => {
            createZoneMarkedTimespan(
              scheduler,
              day,
              zone,
              false,
              'dhx_time_block',
              'offHours',
              'Off Hours',
              doctorShift.doctor_id
            );
          });
          workingZones.forEach(zone => {
            html = createCustomHoursHTML(zone, settings[0]);
            createZoneMarkedTimespan(
              scheduler,
              day,
              zone,
              false,
              '',
              'working',
              html,
              doctorShift.doctor_id
            );
          });
        }
      } else {
        let workingZone = [];
        customClinicShifts.forEach(customClinicShift => {
          if (customClinicShift.status === 'working') {
            let customZone = [];
            customZone.push(createTimespanZone(customClinicShift.start_date));
            customZone.push(createTimespanZone(customClinicShift.end_date));
            workingZone.push(
              calculateDoctorWorkZone(doctorZone, customZone, 'working')
            );
          }
        });
        // for all custom work shifts
        const mergedZone = [].concat(...workingZone);
        html = createCustomHoursHTML(mergedZone, settings[0]);
        // here off hours timespans for working shifts
        createZoneMarkedTimespan(
          scheduler,
          day,
          mergedZone,
          true,
          'dhx_time_block',
          'offHours',
          'Off Hours',
          doctorShift.doctor_id
        );
        // here working hours timespan
        createZoneMarkedTimespan(
          scheduler,
          day,
          mergedZone,
          false,
          '',
          'working',
          html,
          doctorShift.doctor_id
        );
      }
    } else {
      // common doctor shifts
      resultZone = doctorZone;
      createZoneMarkedTimespan(
        scheduler,
        day,
        resultZone,
        true,
        'dhx_time_block',
        'offHours',
        'Off Hours',
        doctorShift.doctor_id
      );
      // here working hours timespan
      createZoneMarkedTimespan(
        scheduler,
        day,
        resultZone,
        false,
        '',
        'working',
        html,
        doctorShift.doctor_id
      );
    }
  }
  // if shift status dayOff -> doctor doesn't work on this day
  if (doctorShift.status === 'dayOff') {
    createZoneMarkedTimespan(
      scheduler,
      day,
      'fullday',
      false,
      'dhx_time_block',
      'offHours',
      'Day Off',
      doctorShift.doctor_id
    );
  }
  // for vacations
  if (doctorShift.status === 'vacation') {
    createZoneMarkedTimespan(
      scheduler,
      day,
      'fullday',
      false,
      'dhx_time_block',
      'vacation',
      'Vacation',
      doctorShift.doctor_id
    );
  }
}

export function handleRecDoctorShifts(
  ctx,
  doctorShift,
  currentRepeatStartDate,
  currentRepeatEndDate,
  startDate,
  endDate
) {
  const { scheduler, settings, clinicShifts } = ctx;
  // case for custom clinic shifts
  if (clinicShifts && clinicShifts.length) {
    handleDoctorWithClinicShifts(
      ctx,
      doctorShift,
      currentRepeatStartDate,
      currentRepeatEndDate,
      startDate,
      endDate
    );
  } else {
    // case for doctors' shifts
    const startHour = new Date(currentRepeatStartDate).getHours();
    const startMin = new Date(currentRepeatStartDate).getMinutes();
    const endHour = new Date(currentRepeatEndDate).getHours();
    const endMin = new Date(currentRepeatEndDate).getMinutes();
    const formattedStartTime = formatTime(startHour, startMin, settings[0]); // function that convert AM -> 24
    const formattedEndTime = formatTime(endHour, endMin, settings[0]);
    const day = startDate.getDay();
    // if shift status dayOff -> doctor doesn't work on this day
    if (doctorShift.status === 'dayOff') {
      createZoneMarkedTimespan(
        scheduler,
        day,
        'fullday',
        false,
        'dhx_time_block',
        'offHours',
        'Day Off',
        doctorShift.doctor_id
      );
    }
    // for vacations
    if (doctorShift.status === 'vacation') {
      createZoneMarkedTimespan(
        scheduler,
        day,
        'fullday',
        false,
        'dhx_time_block',
        'vacation',
        'Vacation',
        doctorShift.doctor_id
      );
    }
    // working hours time span
    if (doctorShift.status === 'working') {
      let html = `<div>${formattedStartTime}</div>-<div>${formattedEndTime}</div>`;
      let zone = [startHour * 60 + startMin, endHour * 60 + endMin];
      // here off hours timespans for working shifts
      createZoneMarkedTimespan(
        scheduler,
        day,
        zone,
        true,
        'dhx_time_block',
        'offHours',
        'Off Hours',
        doctorShift.doctor_id
      );
      // here working hours timespan
      createZoneMarkedTimespan(
        scheduler,
        day,
        zone,
        false,
        '',
        'working',
        html,
        doctorShift.doctor_id
      );
    }
  }
}

export function handleCommonDoctorShifts(ctx, doctorShift, startDate, endDate) {
  const { scheduler, clinicShifts } = ctx;
  //additional check if it is in view bounds
  if (
    startDate.valueOf() <= new Date(doctorShift.start_date).valueOf() &&
    endDate.valueOf() >= new Date(doctorShift.end_date).valueOf()
  ) {
    // special logic for custom clinic shifts
    if (clinicShifts && clinicShifts.length) {
      const filteredClinicShifts = filterShifts(
        clinicShifts,
        startDate,
        endDate
      );
      if (filteredClinicShifts && filteredClinicShifts.length) {
        handleDoctorWithClinicShifts(
          ctx,
          doctorShift,
          new Date(doctorShift.start_date),
          new Date(doctorShift.end_date),
          startDate,
          endDate
        );
      } else {
        handleCommonShiftTimespan(ctx, doctorShift, startDate);
      }
    } else {
      handleCommonShiftTimespan(ctx, doctorShift, startDate);
    }
    // case for deleted occurrences of recurring events
    if (doctorShift.deleted) {
      scheduler.deleteMarkedTimespan({
        days: startDate.getDay(),
        sections: {
          ['week_unit']: doctorShift.doctor_id,
        },
      });
    }
  }
}

export function handleCommonShiftTimespan(ctx, shift, startDate) {
  const { scheduler, settings } = ctx;
  //handle common shifts
  const startHour = new Date(shift.start_date).getHours();
  const startMin = new Date(shift.start_date).getMinutes();
  const endHour = new Date(shift.end_date).getHours();
  const endMin = new Date(shift.end_date).getMinutes();
  const formattedStartTime = formatTime(startHour, startMin, settings[0]);
  const formattedEndTime = formatTime(endHour, endMin, settings[0]);
  const day = startDate.getDay();
  // if working shift status dayOff -> doctor doesn't work on this day
  if (shift.status === 'dayOff') {
    createZoneMarkedTimespan(
      scheduler,
      day,
      'fullday',
      false,
      'dhx_time_block',
      'offHours',
      'Day Off',
      shift.doctor_id
    );
  }
  // working hours time span
  if (shift.status === 'working') {
    // here off hours timespans for working shifts and vacations if they last not all day
    let zone = [startHour * 60 + startMin, endHour * 60 + endMin];
    let html = `<div>${formattedStartTime}</div>-<div>${formattedEndTime}</div>`;
    createZoneMarkedTimespan(
      scheduler,
      day,
      zone,
      true,
      'dhx_time_block',
      'offHours',
      'Off Hours',
      shift.doctor_id
    );
    createZoneMarkedTimespan(
      scheduler,
      day,
      zone,
      false,
      '',
      'working',
      html,
      shift.doctor_id
    );
  }
  // for vacations
  if (shift.status === 'vacation') {
    createZoneMarkedTimespan(
      scheduler,
      day,
      'fullday',
      false,
      'dhx_time_block',
      'vacation',
      'Vacation',
      shift.doctor_id
    );
  }
}
