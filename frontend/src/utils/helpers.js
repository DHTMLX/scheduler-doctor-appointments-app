export const getTodaysAppointments = appointments => {
  const today = new Date();
  const startOfDay = new Date(today.setHours(0, 0, 0));
  const endOfDay = new Date(today.setHours(23, 59, 59));

  return appointments.filter(appointment => {
    const appointmentDate = new Date(appointment.start_datetime);
    return appointmentDate >= startOfDay && appointmentDate <= endOfDay;
  });
};

export const getCompletedAppointments = appointments => {
  return getTodaysAppointments(appointments).filter(appointment => {
    return appointment.status == 'completed';
  });
};

export const getPendingAppointments = appointments => {
  return getTodaysAppointments(appointments).filter(appointment => {
    return appointment.status == 'scheduled';
  });
};

export const formatTimeTo12Hour = date => {
  const d = new Date(date);
  let hours = d.getHours();
  const minutes = d.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;
  return `${hours}:${formattedMinutes} ${ampm}`;
};

export const g2l = v => {
  const utcDate = new Date(v);
  return new Date(
    utcDate.getUTCFullYear(),
    utcDate.getUTCMonth(),
    utcDate.getUTCDate(),
    utcDate.getUTCHours(),
    utcDate.getUTCMinutes(),
    utcDate.getUTCSeconds(),
    utcDate.getUTCMilliseconds()
  ).valueOf();
};

export const l2g = v => {
  const date = new Date(v);
  return Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds()
  );
};

export const debounce = (callback, delay) => {
  let timeoutId = null;

  return function (...args) {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      callback(...args);
    }, delay);
  };
};

export const convertDaysToNumbers = days => {
  // Mapping of day strings to their corresponding numbers
  const dayMapping = {
    MO: 1,
    TU: 2,
    WE: 3,
    TH: 4,
    FR: 5,
    SA: 6,
    SU: 0,
  };
  return days.map(day => dayMapping[day]);
};

export const formatTime = (hour, minutes, settings) => {
  // Check if the time format is 24-hour
  if (settings.time_format === 24) {
    // Format as "HH:mm"
    return `${String(hour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  } else if (settings.time_format === 12) {
    // Determine AM/PM
    const period = hour >= 12 ? 'PM' : 'AM';
    // Convert hour to 12-hour format
    const formattedHour = hour % 12 || 12; // Convert 0 to 12 for midnight
    return `${formattedHour}:${String(minutes).padStart(2, '0')} ${period}`;
  }
  // Return null or an error message if the time format is not recognized
  return null;
};

export const formatDateToStr = dateStr => {
  const date = new Date(dateStr);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};
