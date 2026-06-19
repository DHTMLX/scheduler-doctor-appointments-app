// Scheduler event handlers (create/save guards, event filtering) and the REST
// DataProcessor wiring for the bookings view.
//
// Lookups and the active filter are read through getter functions so the
// handlers always see the latest data even when registered once.
import { apiURL } from '../../../env.js';
import { getToken, getUserId } from '../../../auth/session';
import { DEFAULT_DOCTOR_ID } from './constants';

export function registerEventHandlers(scheduler, { getLookups, getFilters }) {
  // Make new created events non-assigned
  scheduler.attachEvent('onBeforeEventChanged', function (ev, _e, is_new) {
    if (is_new && scheduler.getState().mode != 'week_unit') {
      ev.doctor_id = DEFAULT_DOCTOR_ID;
      ev.category = 'Cardiology';
    }
    scheduler.updateView();
    return true;
  });
  scheduler.attachEvent('onEventCreated', function (id, e) {
    let ev = scheduler.getEvent(id);
    const { getDoctor, getSpecialization } = getLookups();
    // Resolve the category from the doctor's specialization (matches how
    // existing appointments are decorated). The previous code passed doctor_id
    // straight to getSpecialization, which looked up the wrong entity.
    const doctor = getDoctor(ev.doctor_id);
    ev.category =
      doctor && getSpecialization(doctor.specialization_id)
        ? getSpecialization(doctor.specialization_id).name
        : '';
    ev._new = true;
  });

  scheduler.attachEvent('onEventSave', function (id, ev, _is_new) {
    if (!ev.client_id && !ev.name) {
      alert('Please select a client or enter client name');
      return false;
    }
    if (!ev.contact_info) {
      alert("Client's contacts must not be empty");
      return false;
    }
    if (ev.name && ev.name.length < 2) {
      alert('Client name is too small');
      return false;
    }
    return true;
  });
  // Event filtering functionality
  scheduler.filter_week =
    scheduler.filter_week_unit =
    scheduler.filter_month =
      function (id, event) {
        if (event['!nativeeditor_status'] == '') {
          return true; // for new created events temporary solution
        }
        if (!event.doctor_id && scheduler.getState().mode != 'week_unit') {
          return true; // for new created events
        }
        if (event._new) {
          return true; // for week_unit view
        }
        const { getDoctors, getSpecializations } = getLookups();
        const filters = getFilters();
        const filteredDoctorsEvent = getDoctors(filters).find(
          el => parseInt(el.id) == parseInt(event.doctor_id)
        );
        const filteredSpecEvent = getSpecializations(filters).find(
          el => el.name == event.category
        );
        if (filteredDoctorsEvent != undefined && filteredSpecEvent != undefined) {
          return true;
        }
        return false;
      };
}

export function attachDataProcessor(scheduler) {
  const dp = scheduler.createDataProcessor({
    url: `${apiURL}/appointments/scheduler`,
    mode: 'REST-JSON',
  });
  dp.setTransactionMode({
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
  dp.attachEvent('onBeforeUpdate', (id, state, data) => {
    data.user_id = getUserId();
    if (!data.client_id) {
      data.client_id = null;
    }
    return true;
  });
  return dp;
}
