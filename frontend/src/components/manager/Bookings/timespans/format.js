// Pure formatting helpers for working-hours labels rendered inside timespans.

export function formatTimeRanges(minutes, timeFormat) {
  let hours = Math.floor(minutes / 60);
  let mins = minutes % 60;
  let ampm = '';

  if (timeFormat === 12) {
    ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
  }

  mins = mins < 10 ? '0' + mins : mins;
  let strTime = hours + ':' + mins;
  if (timeFormat === 12) {
    strTime += ampm;
  }
  return strTime;
}

export function createCustomHoursHTML(zonesArr, settings) {
  const timeFormat = settings.time_format;
  let formattedRanges = [];
  let sortedArr = zonesArr.sort((a, b) => a - b);

  let uniqArr = [...new Set(sortedArr)];
  for (let i = 0; i < uniqArr.length; i += 2) {
    const startTime = uniqArr[i];
    const endTime = uniqArr[i + 1];

    if (startTime !== undefined && endTime !== undefined) {
      const formattedStartTime = formatTimeRanges(startTime, timeFormat);
      const formattedEndTime = formatTimeRanges(endTime, timeFormat);
      formattedRanges.push(
        `<div>${formattedStartTime}-${formattedEndTime}</div>`
      );
    }
  }

  return formattedRanges.join('');
}
