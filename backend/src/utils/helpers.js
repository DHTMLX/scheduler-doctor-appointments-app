function convertEventToDoctorShift(event) {
  if (event) {
    return {
      doctor_id: Number(event.doctor_id),
      type: String(event.status),
      shift_start: new Date(event.start_date),
      shift_end: new Date(event.end_date),
      deleted: event.deleted,
      duration: event.duration,
      original_start: event.original_start,
      recurring_event_id: event.recurring_event_id,
      rrule: event.rrule,
    };
  }
}

function convertEventsToDoctorShifts(events) {
  if (Array.isArray(events)) {
    return events.map(convertEventToDoctorShift);
  } else {
    return convertEventToDoctorShift(events);
  }
}

function convertDoctorShiftsToEvent(shift) {
  if (shift) {
    return {
      id: Number(shift.id),
      doctor_id: Number(shift.doctor_id),
      status: String(shift.type),
      start_date: new Date(shift.shift_start),
      end_date: new Date(shift.shift_end),
      deleted: shift.deleted,
      duration: shift.duration,
      original_start: shift.original_start,
      recurring_event_id: shift.recurring_event_id,
      rrule: shift.rrule,
    };
  }
}

function convertDoctorShiftsToEvents(shifts) {
  if (Array.isArray(shifts)) {
    return shifts.map(convertDoctorShiftsToEvent);
  } else {
    return convertDoctorShiftsToEvent(shifts);
  }
}

function convertEventToAppointment(event) {
  if (event) {
    return {
      user_id: Number(event.user_id),
      doctor_id: Number(event.doctor_id),
      status: String(event.status),
      contact_info: event.contact_info || '',
      notes: String(event.notes) || '',
      name: String(event.name),
      start_datetime: new Date(event.start_date),
      end_datetime: new Date(event.end_date),
    };
  }
}

function convertEventsToAppointments(events) {
  if (Array.isArray(events)) {
    return events.map(convertEventToAppointment);
  } else {
    return convertEventToAppointment(events);
  }
}

function convertAppointmentsToEvent(app) {
  if (app) {
    return {
      id: Number(app.id),
      user_id: Number(app.user_id),
      doctor_id: Number(app.doctor_id),
      status: Number(app.status),
      text: String(app.notes) || '',
      start_date: new Date(app.start_date),
      end_date: new Date(app.end_date),
      contact_info: String(app.contact_info) || '',
      name: String(app.name) || '',
    };
  }
}

function convertAppointmentsToEvents(apps) {
  if (Array.isArray(apps)) {
    return apps.map(convertAppointmentsToEvent);
  } else {
    return convertAppointmentsToEvent(apps);
  }
}

module.exports = {
  convertEventsToDoctorShifts,
  convertDoctorShiftsToEvents,
  convertAppointmentsToEvents,
  convertEventsToAppointments,
};
