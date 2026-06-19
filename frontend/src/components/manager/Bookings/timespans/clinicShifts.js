// Clinic-level timespan builders (week_unit per-day clinic shifts and the
// week-view aggregation). Each builder receives the shared `ctx`
// ({ scheduler, settings, clinicShifts, doctorShifts, doctors }) and mutates
// the scheduler via createZoneMarkedTimespan.
import { rrulestr } from 'rrule';
import { formatTime } from '../../../../utils/helpers';
import {
  createZoneMarkedTimespan,
  createTimespanZone,
  filterShifts,
  groupZonesByDate,
} from './zones';

export function handleCommonClinicShifts(ctx, shift, startDate, missedSections) {
  const { scheduler, settings } = ctx;
  //handle common clinic shifts
  const startHour = new Date(shift.start_date).getHours();
  const startMin = new Date(shift.start_date).getMinutes();
  const endHour = new Date(shift.end_date).getHours();
  const endMin = new Date(shift.end_date).getMinutes();
  const formattedStartTime = formatTime(startHour, startMin, settings[0]); // function that convert AM -> 24
  const formattedEndTime = formatTime(endHour, endMin, settings[0]);
  const day = startDate.getDay();
  let html = `<div>${formattedStartTime}-${formattedEndTime}</div>`;
  // if working shift status dayOff and lasts all day doctors doesn't work on this day
  if (
    shift.status === 'dayOff' &&
    shift.end_date - shift.start_date == 24 * 60 * 60 * 1000
  ) {
    createZoneMarkedTimespan(
      scheduler,
      day,
      'fullday',
      false,
      'dhx_time_block',
      'offHours',
      'Day Off'
    );
  }
  // if (shift.status === "dayOff" && shift.end_date - shift.start_date < 24 * 60 * 60 * 1000) {
  // 	let zone = [startHour * 60 + startMin, endHour * 60 + endMin];
  // 	createZoneMarkedTimespan(day, zone, false, "dhx_time_block", "offHours", "Off Hours", missedSections);
  // }
  // for vacations
  if (shift.status === 'holiday') {
    createZoneMarkedTimespan(
      scheduler,
      day,
      'fullday',
      false,
      'dhx_time_block',
      'holiday',
      'Holiday'
    );
  }
  // working hours time span
  // if (shift.status === "working") {
  // 	let zone = [startHour * 60 + startMin, endHour * 60 + endMin];
  // 	createZoneMarkedTimespan(day, zone, false, "", "working", html, missedSections);
  // }
  if (missedSections) {
    createZoneMarkedTimespan(
      scheduler,
      day,
      'fullday',
      false,
      'dhx_time_block',
      'offHours',
      'Day Off',
      missedSections
    );
  }
}

export function handleRecClinicShifts(
  ctx,
  shift,
  currentRepeatStartDate,
  currentRepeatEndDate,
  startDate,
  missedSections
) {
  const { scheduler, settings } = ctx;
  //handle common clinic shifts
  const startHour = new Date(currentRepeatStartDate).getHours();
  const startMin = new Date(currentRepeatStartDate).getMinutes();
  const endHour = new Date(currentRepeatEndDate).getHours();
  const endMin = new Date(currentRepeatEndDate).getMinutes();
  const formattedStartTime = formatTime(startHour, startMin, settings[0]); // function that convert AM -> 24
  const formattedEndTime = formatTime(endHour, endMin, settings[0]);
  const day = startDate.getDay();
  let html = `<div>${formattedStartTime}-${formattedEndTime}</div>`;
  // if working shift status dayOff and lasts all day doctors doesn't work on this day
  if (
    shift.status === 'dayOff' &&
    currentRepeatEndDate - currentRepeatStartDate == 24 * 60 * 60 * 1000
  ) {
    createZoneMarkedTimespan(
      scheduler,
      day,
      'fullday',
      false,
      'dhx_time_block',
      'offHours',
      'Day Off'
    );
  }
  if (
    shift.status === 'dayOff' &&
    currentRepeatEndDate - currentRepeatStartDate < 24 * 60 * 60 * 1000
  ) {
    let zone = [startHour * 60 + startMin, endHour * 60 + endMin];
    createZoneMarkedTimespan(
      scheduler,
      day,
      zone,
      false,
      'dhx_time_block',
      'offHours',
      'Off Hours',
      missedSections
    );
  }
  // for vacations
  if (shift.status === 'holiday') {
    createZoneMarkedTimespan(
      scheduler,
      day,
      'fullday',
      false,
      'dhx_time_block',
      'holiday',
      'Holiday'
    );
  }
  // working hours time span
  if (shift.status === 'working') {
    let zone = [startHour * 60 + startMin, endHour * 60 + endMin];
    createZoneMarkedTimespan(
      scheduler,
      day,
      zone,
      false,
      '',
      'working',
      html,
      missedSections
    );
  }
}

export function handleWeekShifts(ctx, clinicShifts, startDate, endDate) {
  const { scheduler } = ctx;
  let dayOff = null;
  let holiday = null;
  const offZones = [];
  const offHoursZones = [];
  const createZoneObject = shift => ({
    day: new Date(shift.start_date).getDate(),
    date: new Date(shift.start_date),
    zone: [
      createTimespanZone(shift.start_date),
      createTimespanZone(shift._end_date || shift.end_date),
    ],
    rrule: shift.rrule || null,
  });
  const filteredShifts = filterShifts(clinicShifts, startDate, endDate);
  filteredShifts.forEach(shift => {
    if (shift.rrule) {
      shift.end_date = shift.start_date.valueOf() + shift.duration * 1000;
    }
    if (shift.status === 'working') {
      offZones.push(createZoneObject(shift));
    }
    if (
      shift.status === 'dayOff' &&
      shift.end_date - shift.start_date < 24 * 60 * 60 * 1000
    ) {
      offHoursZones.push(createZoneObject(shift));
    }
    if (
      shift.status === 'dayOff' &&
      shift.end_date - shift.start_date == 24 * 60 * 60 * 1000
    ) {
      dayOff = new Date(shift.start_date);
    }
    if (shift.status === 'holiday') {
      holiday = new Date(shift.start_date);
    }
  });
  let groupZones = groupZonesByDate(offZones); // zones from working shifts
  groupZones.forEach(obj => {
    if (
      startDate.valueOf() <= new Date(obj.date).valueOf() &&
      endDate.valueOf() >= new Date(obj.date).valueOf()
    ) {
      createZoneMarkedTimespan(
        scheduler,
        obj.date,
        obj.zones,
        true,
        'dhx_time_block',
        'offHours',
        'Off Hours'
      );
    }
    if (obj.rrule) {
      const parsedRRule = rrulestr(`RRULE:${obj.rrule}`, {
        dtstart: new Date(obj.date),
      });
      const repeatedDates = parsedRRule.between(startDate, endDate, true);
      if (repeatedDates && repeatedDates.length) {
        createZoneMarkedTimespan(
          scheduler,
          new Date(repeatedDates),
          obj.zones,
          true,
          'dhx_time_block',
          'offHours',
          'Off Hours'
        );
      }
    }
  });
  let groupOffHoursZones = groupZonesByDate(offHoursZones); // zones from off hours shifts
  groupOffHoursZones.forEach(obj => {
    if (
      startDate.valueOf() <= new Date(obj.date).valueOf() &&
      endDate.valueOf() >= new Date(obj.date).valueOf()
    ) {
      createZoneMarkedTimespan(
        scheduler,
        obj.date,
        obj.zones,
        false,
        'dhx_time_block',
        'offHours',
        'Off Hours'
      );
    }
    if (obj.rrule) {
      const parsedRRule = rrulestr(`RRULE:${obj.rrule}`, {
        dtstart: new Date(obj.date),
      });
      const repeatedDates = parsedRRule.between(startDate, endDate, true);
      if (repeatedDates && repeatedDates.length) {
        createZoneMarkedTimespan(
          scheduler,
          new Date(repeatedDates),
          obj.zones,
          false,
          'dhx_time_block',
          'offHours',
          'Off Hours'
        );
      }
    }
  });
  if (dayOff) {
    createZoneMarkedTimespan(
      scheduler,
      dayOff,
      'fullday',
      false,
      'dhx_time_block',
      'offHours',
      'Day Off'
    );
  }
  if (holiday) {
    createZoneMarkedTimespan(
      scheduler,
      holiday,
      'fullday',
      false,
      'dhx_time_block',
      'holiday',
      'Holiday'
    );
  }
}
