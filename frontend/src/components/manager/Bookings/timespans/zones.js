// Pure helpers for computing and drawing marked timespans (off-hours, day-off,
// holiday, working zones) on the booking scheduler.
//
// Everything here is framework-agnostic: `createZoneMarkedTimespan` takes the
// scheduler instance as its first argument, the rest are plain data → data
// functions that are straightforward to unit test.
import { rrulestr } from 'rrule';

export function createZoneMarkedTimespan(
  scheduler,
  day,
  zone,
  invert_zones,
  type,
  css,
  html,
  section_id
) {
  const options = {
    days: day,
    zones: zone,
    invert_zones: invert_zones,
    type: type,
    css: css,
    html: html,
  };
  if (section_id) {
    options.sections = {
      ['week_unit']: section_id,
    };
  }
  scheduler.addMarkedTimespan(options);
}

export function createTimespanZone(date) {
  return new Date(date).getHours() * 60 + new Date(date).getMinutes();
}

export function filterShifts(shifts, startDate, endDate) {
  return shifts.filter(shift => {
    if (shift.rrule) {
      const parsedRRule = rrulestr(`RRULE:${shift.rrule}`, {
        dtstart: new Date(shift.start_date),
      });
      const repeatedDates = parsedRRule.between(startDate, endDate, true);
      return repeatedDates && repeatedDates.length;
    }
    return (
      new Date(shift.start_date).valueOf() >= startDate.valueOf() &&
      new Date(shift.end_date).valueOf() <= endDate.valueOf()
    );
  });
}

export function calculateDoctorWorkZone(doctorHours, clinicHours, type) {
  if (type === 'working') {
    const doctorStart = doctorHours[0];
    const doctorEnd = doctorHours[1];
    const clinicStart = clinicHours[0];
    const clinicEnd = clinicHours[1];

    const startOverlap = Math.max(doctorStart, clinicStart);
    const endOverlap = Math.min(doctorEnd, clinicEnd);

    if (startOverlap < endOverlap) {
      return [startOverlap, endOverlap];
    } else {
      return [];
    }
  }
  if (type === 'dayOff') {
    const [startWork, endWork] = doctorHours;
    const result = [];
    clinicHours.sort((a, b) => a[0] - b[0]);
    const validOffHours = [];
    for (const [offStart, offEnd] of clinicHours) {
      if (offEnd <= startWork || offStart >= endWork) {
        continue;
      }
      validOffHours.push([
        Math.max(offStart, startWork),
        Math.min(offEnd, endWork),
      ]);
    }
    let currentStart = startWork;

    for (const [offStart, offEnd] of validOffHours) {
      if (currentStart < offStart) {
        result.push([currentStart, offStart]);
      }
      currentStart = Math.max(currentStart, offEnd);
    }
    if (currentStart < endWork) {
      result.push([currentStart, endWork]);
    }

    return result;
  }
  return []; // for vacations
}

export function invertTimePeriods(timePeriods) {
  const dayStart = 0;
  const dayEnd = 1440; // Total minutes in a day
  const result = [];
  timePeriods.sort((a, b) => a[0] - b[0]);
  let currentStart = dayStart;
  for (const [start, end] of timePeriods) {
    // If there is a gap between currentStart and the start of the period
    if (currentStart < start) {
      result.push([currentStart, start]);
    }
    // Update currentStart to be the end of the current period if it is greater
    currentStart = Math.max(currentStart, end);
  }
  if (currentStart < dayEnd) {
    result.push([currentStart, dayEnd]);
  }
  return result;
}

export function allShiftsHaveSameStatus(array) {
  const firstStatus = array[0].status;
  return array.every(item => item.status === firstStatus);
}

export function findMissingNumbers(arr, length) {
  let missingNumbers = [];
  for (let i = 1; i <= length; i++) {
    if (!arr.includes(i)) {
      missingNumbers.push(i);
    }
  }
  return missingNumbers;
}

export function groupZonesByDate(objects) {
  const resultMap = {};
  for (const obj of objects) {
    const { day, zone } = obj;
    if (!Array.isArray(zone)) {
      continue;
    }
    if (!resultMap[day]) {
      resultMap[day] = { ...obj, zones: [] };
    }
    resultMap[day].zones.push(...zone);
  }
  const result = Object.values(resultMap);
  return result;
}
