// Data preparation for the booking scheduler: clones the Redux data (so we
// never mutate store state), converts server (UTC) times to local, decorates
// doctors/appointments with the fields the scheduler/templates expect, and
// builds the lookup helpers used across templates, events and filters.
import { g2l } from '../../../utils/helpers';
import { AVATAR_BASE_URL } from './constants';

// Clone shifts and convert their stored UTC datetimes to local time.
export function prepareShifts(shifts) {
  const clone = structuredClone(shifts);
  clone.forEach(shift => {
    shift.start_date = g2l(shift.start_date);
    shift.end_date = g2l(shift.end_date);
  });
  return clone;
}

// Clone doctors and add the label/key/index fields the units view needs.
export function prepareDoctors(doctors) {
  const clone = structuredClone(doctors);
  clone.forEach((d, index) => {
    d.label = d.first_name + ' ' + d.last_name;
    d.key = d.id;
    d.index = index;
  });
  return clone;
}

// Build the lookup/filter helpers over the prepared collections.
export function createLookups({ doctors, specializations, clients }) {
  const getSpecialization = id => {
    if (specializations.length != 0) {
      return specializations.find(d => d.id == id);
    }
  };

  const getDoctor = id => {
    if (doctors.length != 0) {
      return doctors.find(d => d.id == id);
    }
  };

  const getClient = id => {
    if (clients.length != 0) {
      return clients.find(c => c.id == id);
    }
  };

  // for filter
  const getDoctors = filter => {
    if (filter.doctor === 'all') {
      return doctors;
    } else {
      return doctors.filter(doctor => doctor.id == filter.doctor);
    }
  };

  const getSpecializations = filter => {
    if (filter.specialization === 'all') {
      return specializations;
    } else {
      return specializations.filter(
        specialization => specialization.id == filter.specialization
      );
    }
  };

  return {
    getSpecialization,
    getDoctor,
    getClient,
    getDoctors,
    getSpecializations,
  };
}

// Clone appointments and decorate them with local start/end dates, the doctor's
// specialization as category, and the client name/id.
export function prepareAppointments(
  appointments,
  { getDoctor, getSpecialization, getClient }
) {
  const clone = structuredClone(appointments);
  clone.forEach(e => {
    e.start_date = g2l(e.start_datetime);
    e.end_date = g2l(e.end_datetime);
    e.category =
      getDoctor(e.doctor_id) &&
      getSpecialization(getDoctor(e.doctor_id).specialization_id)
        ? getSpecialization(getDoctor(e.doctor_id).specialization_id).name
        : '';

    if (e.user_id) {
      e.client_id = e.user_id;

      const client = getClient(e.user_id);
      if (client && !e.name) {
        e.name = `${client.first_name} ${client.last_name}`;
      }
    }
  });
  return clone;
}

// Attach demo avatars to the (prepared) doctors and return a finder used by the
// week_unit scale template.
export function attachAvatars(doctors) {
  const docsAvatars = doctors.map((doctor, index) => {
    doctor.avatar = `${AVATAR_BASE_URL}${index + 10}.jpg`;
    return doctor;
  });
  return ownerId => {
    const doc = docsAvatars.find(el => el.id == ownerId);
    return doc ? doc.avatar : '';
  };
}
