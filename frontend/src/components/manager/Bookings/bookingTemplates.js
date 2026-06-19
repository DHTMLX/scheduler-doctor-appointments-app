// Registers all scheduler.templates.* for the bookings view. Client-entered
// values are escaped via escapeHtml before being injected as HTML.
import { escapeHtml } from '../../../utils/escapeHtml';

export function registerTemplates(scheduler, { getDoctor, formatFunc, findAvatar }) {
  scheduler.templates.calendar_time = scheduler.date.date_to_str('%d.%m.%Y');

  scheduler.templates.day_scale_date = function () {
    return '';
  };
  scheduler.templates.event_header = function (start, end, ev) {
    return `<div>${getDoctor(ev.doctor_id) ? `Dr. ${getDoctor(ev.doctor_id).label}` : ''}</div><div> ${formatFunc(start)} - ${formatFunc(end)}</div>`;
  };
  scheduler.templates.event_bar_text = function (start, end, event) {
    return `${getDoctor(event.doctor_id) ? `Dr. ${getDoctor(event.doctor_id).label}` : ''}`;
  };
  scheduler.templates.event_bar_date = function (start, end, ev) {
    return `<b>${scheduler.templates.event_date(start)}</b>`;
  };
  scheduler.templates.event_text = function (start, end, event) {
    if (event.contact_info) {
      let contacts = event.contact_info.slice(0, 15);
      return `${escapeHtml(event.name || '')} | ${escapeHtml(contacts || '')}`;
    }
    return `${escapeHtml(event.name || '')}`;
  };
  scheduler.templates.lightbox_header = function (start, end, ev) {
    return 'Appointment';
  };
  scheduler.templates.event_class = function (start, end, ev) {
    switch (ev.status) {
      case 'scheduled':
        return 'scheduled';
      case 'completed':
        return 'completed';
      case 'canceled':
        return 'canceled';
      default:
        break;
    }
  };

  scheduler.templates.quick_info_title = (_start, _end, ev) =>
    `Dr. ${getDoctor(ev.doctor_id) ? getDoctor(ev.doctor_id).label : ''}`;
  scheduler.templates.quick_info_content = (start, end, ev) => {
    let contactInfo;
    if (ev.contact_info) {
      let contacts = ev.contact_info.slice(0, 15);
      contactInfo = `${escapeHtml(ev.name || '')} | ${escapeHtml(contacts || '')}`;
    }
    return `
				<div>Time: ${formatFunc(start)} - ${formatFunc(end)} </div>
				<div>Contact info: ${contactInfo || ''}</div>
				<div>Subject: ${escapeHtml(ev.notes || '')}</div>
				<div>Status: ${escapeHtml(ev.status || '')} </div>
			  `;
  };

  scheduler.templates.quick_info_date = (_start, _end, _ev) => {
    return ``;
  };

  scheduler.templates.week_unit_scale_text = function (key, label) {
    return ` <div class="unit-scale-content">
						<img class="rounded-img" src="${findAvatar(key)}"/>
						<div class="unit-scale-text"> ${label} </div>
					</div>`;
  };
  scheduler.templates.tooltip_text = function (start, end, event) {
    let contactInfo;
    if (event.contact_info) {
      let contacts = event.contact_info.slice(0, 15);
      contactInfo = `${escapeHtml(event.name || '')} | ${escapeHtml(contacts || '')}`;
    }
    return `
				<div><b>${getDoctor(event.doctor_id) ? `Dr. ${escapeHtml(getDoctor(event.doctor_id).label)}` : ''}</b></div>
				<div>${formatFunc(start)} - ${formatFunc(end)} </div>
				<div>${contactInfo || ''}</div>
				<div>${escapeHtml(event.notes || '')}</div>
				<div>${escapeHtml(event.status || '')} </div>
			  `;
  };
}
