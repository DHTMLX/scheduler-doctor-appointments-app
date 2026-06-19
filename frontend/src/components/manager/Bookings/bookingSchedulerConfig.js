// Static scheduler configuration: plugins, locale, config flags, the units
// view, and the lightbox sections. Everything here depends only on settings +
// the (prepared) doctors list.
import { APPOINTMENT_STATUSES } from './constants';

// The scheduler time format string derived from clinic settings. Used for both
// config.hour_date and the templates' time formatter.
export function getTimeFormatString(settings) {
  return settings && settings[0]
    ? settings[0].time_format == 12
      ? '%g:%i %A'
      : '%H:%i'
    : '%H:%i';
}

export function configureScheduler(scheduler, { settings, doctors }) {
  scheduler.plugins({
    units: true,
    readonly: true,
    minical: true,
    recurring: true,
    quick_info: true,
    tooltip: true,
    limit: true,
    collision: true,
  });

  scheduler.locale.labels.week_unit_tab = 'Day';
  scheduler.locale.labels.section_doctor = 'Doctor';
  scheduler.locale.labels.section_client = 'Client';
  scheduler.locale.labels.section_details = 'Details';
  scheduler.config.separate_short_events = true;
  scheduler.config.hour_size_px = 88;
  scheduler.xy.scale_height = 120;
  scheduler.config.icons_select = [];
  scheduler.config.default_date = '%M %j %Y';
  scheduler.config.time_step = 5;
  scheduler.config.limit_time_select = true;
  scheduler.config.wide_form = true;
  scheduler.config.mark_now = false;
  scheduler.config.undo_deleted = false;
  scheduler.config.first_hour =
    settings && settings[0] ? settings[0].open_time : 8;
  scheduler.config.last_hour =
    settings && settings[0] ? settings[0].close_time : 20;
  scheduler.attachEvent('onSchedulerReady', () => {
    scheduler.xy.scale_height = 50;
  });
  scheduler.config.header = [
    'week_unit',
    'week',
    'month',
    'spacer',
    'prev',
    'date',
    'next',
  ];

  scheduler.createUnitsView({
    name: 'week_unit',
    property: 'doctor_id',
    list: doctors,
    days: 1,
  });

  scheduler.config.lightbox.sections = [
    {
      name: 'Client',
      height: 50,
      type: 'client_autocomplete',
      map_to: 'name',
    },
    {
      name: 'Contacts',
      height: 50,
      type: 'textarea',
      map_to: 'contact_info',
    },
    {
      name: 'Subject',
      height: 23,
      type: 'textarea',
      map_to: 'notes',
    },
    {
      name: 'Status',
      height: 20,
      type: 'select',
      options: APPOINTMENT_STATUSES,
      map_to: 'status',
    },
    {
      name: 'doctor',
      height: 23,
      type: 'select',
      options: doctors,
      map_to: 'doctor_id',
    },
    {
      name: `Start time<div class="end-time">End time</div>`,
      height: 72,
      type: 'calendar_time',
      map_to: 'auto',
      time_format: ['%M', '%Y'],
    },
  ];

  scheduler.config.hour_date = getTimeFormatString(settings);
}
