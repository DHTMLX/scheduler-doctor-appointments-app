import React, { useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { g2l } from '../../../../utils/helpers';
import { Scheduler } from '@dhx/trial-scheduler';
import '@dhx/trial-scheduler/codebase/dhtmlxscheduler.css';
import './SettingsScheduler.css';
import { apiURL } from '../../../../env';
import { getToken, getUserId } from '../../../../auth/session';

const BookingScheduler = ({ setSchedulerDate, schedulerDate }) => {
  let container = useRef();
  const { settings } = useSelector(state => state.settings);
  const { clinicShifts } = useSelector(state => state.clinicShifts);

  useEffect(() => {
    let schedulerWidget = Scheduler.getSchedulerInstance();
    const cloneClinicsShifts = structuredClone(clinicShifts);
    cloneClinicsShifts.forEach(e => {
      e.start_date = g2l(e.start_date);
      e.end_date = g2l(e.end_date);
      if (e.original_start) e.original_start = g2l(e.original_start);
    });

    schedulerWidget.locale.labels.timeline_tab = 'Timeline';
    schedulerWidget.config.multi_day = true;
    schedulerWidget.config.full_day = true;
    schedulerWidget.config.undo_deleted = false;
    schedulerWidget.config.time_step = 60;
    schedulerWidget.attachEvent('onSchedulerReady', () => {
      schedulerWidget.xy.scale_height = 40;
    });
    schedulerWidget.config.header = [
      'timeline',
      'month',
      'spacer',
      'prev',
      'date',
      'next',
    ];

    schedulerWidget.plugins({
      limit: true,
      timeline: true,
      dayTimeline: true,
      tooltip: true,
      minical: true,
      collision: true,
      recurring: true,
    });

    // time format from settings
    const timeFormatDate =
      settings && settings[0]
        ? settings[0].time_format == 12
          ? '%g:%i %A'
          : '%H:%i'
        : '%H:%i';
    const formatFunc = schedulerWidget.date.date_to_str(timeFormatDate);
    const formatDate = schedulerWidget.date.date_to_str('%d/%m/%Y');

    schedulerWidget.createTimelineView({
      name: 'timeline',
      x_unit: 'minute',
      x_date: timeFormatDate,
      x_step: 60,
      x_size:
        settings && settings[0]
          ? settings[0].close_time - settings[0].open_time
          : 20,
      x_start: settings && settings[0] ? settings[0].open_time : 8,
      dx: 140,
      dy: 60,
      render: 'days',
      days: 7,
      column_width: 50,
      event_dy: 60,
      fit_events_offset: false,
      section_autoheight: false,
    });
    schedulerWidget.config.lightbox.sections = [
      {
        name: 'status',
        height: 20,
        type: 'select',
        options: [
          { key: 'working', label: 'working' },
          { key: 'holiday', label: 'holiday' },
          { key: 'dayOff', label: 'off hours' },
        ],
        map_to: 'status',
      },
      { name: 'recurring', height: 115, type: 'recurring', map_to: 'rrule' },
      { name: 'time', height: 72, type: 'time', map_to: 'auto' },
    ];
    const weekDayToStr = schedulerWidget.date.date_to_str('%l, %M %d');
    schedulerWidget.templates['timeline_scale_label'] = (
      section_id,
      section_label,
      section_options
    ) => {
      return `<div>${weekDayToStr(section_label)}</div>`;
    };
    // custom form for recurring events
    schedulerWidget.form_blocks.recurring.render = () => {
      const loc = schedulerWidget.locale.labels;

      return `<div class="dhx_form_rrule">
				<div class="dhx_form_repeat_pattern">
					<select>
						<option value="NEVER">${loc.repeat_never}</option>
						<option value="WEEKLY">${loc.repeat_weekly}</option>
						<option value="CUSTOM">${loc.repeat_custom}</option>
					</select>
				</div>
				<div class="dhx_form_repeat_custom dhx_hidden">
					<div class="dhx_form_repeat_custom_interval dhx_hidden">
						<input name="repeat_interval_value" type="number" readonly min="1" max="1">
						<select name="repeat_interval_unit">
							<option value="WEEKLY">${loc.repeat_freq_week}</option>
						</select>
					</div>

					<label>${loc.repeat_weekly}</label>
					<div class="dhx_form_repeat_custom_additional">
						<div class="dhx_form_repeat_custom_week">
							<label><input class="dhx_repeat_checkbox" type="checkbox" name="week_day" value="MO" />${loc.day_for_recurring[1]}</label>
							<label><input class="dhx_repeat_checkbox" type="checkbox" name="week_day" value="TU" />${loc.day_for_recurring[2]}</label>
							<label><input class="dhx_repeat_checkbox" type="checkbox" name="week_day" value="WE" />${loc.day_for_recurring[3]}</label>
							<label><input class="dhx_repeat_checkbox" type="checkbox" name="week_day" value="TH" />${loc.day_for_recurring[4]}</label>
							<label><input class="dhx_repeat_checkbox" type="checkbox" name="week_day" value="FR" />${loc.day_for_recurring[5]}</label>
							<label><input class="dhx_repeat_checkbox" type="checkbox" name="week_day" value="SA" />${loc.day_for_recurring[6]}</label>
							<label><input class="dhx_repeat_checkbox" type="checkbox" name="week_day" value="SU" />${loc.day_for_recurring[0]}</label>
						</div>

						<div class="dhx_form_repeat_custom_month dhx_hidden">
							<select name="dhx_custom_month_option">
								<option value="month_date"></option>
								<option value="month_nth_weekday"></option>
							</select>
						</div>

						<div class="dhx_form_repeat_custom_year dhx_hidden">
							<select name="dhx_custom_year_option">
								<option value="month_date"></option>
								<option value="month_nth_weekday"></option>
							</select>
						</div>
					</div>

					<div class="dhx_form_repeat_ends dhx_hidden">
						<div>${loc.repeat_ends}</div>
						<div class="dhx_form_repeat_ends_options">
							<select name="dhx_custom_repeat_ends">
								<option value="NEVER">${loc.repeat_never}</option>
								<option value="AFTER">${loc.repeat_radio_end2}</option>
								<option value="ON">${loc.repeat_on_date}</option>
							</select>
							<div class="dhx_form_repeat_ends_extra">
								<div class="dhx_form_repeat_ends_after dhx_hidden">
									<label><input type="number" min="1" name="dhx_form_repeat_ends_after">${loc.repeat_text_occurences_count}</label>
								</div>
								<div class="dhx_form_repeat_ends_on dhx_hidden">
									<input type="date" name="dhx_form_repeat_ends_ondate">
								</div>
							</div>
						</div>
					</div>

				</div>
			</div>`;
    };
    schedulerWidget.templates.event_bar_text = function (start, end, event) {
      switch (event.status) {
        case 'working':
          return 'Working';
        case 'holiday':
          return 'Holiday';
        case 'dayOff':
          if (end - start == 24 * 60 * 60 * 1000) {
            return 'Day Off';
          }
          return 'Off hours';
        default:
          return 'Working';
      }
    };
    schedulerWidget.templates.event_class = function (start, end, ev) {
      switch (ev.status) {
        case 'working':
          return 'working';
        case 'dayOff':
          return 'dayOff';
        case 'holiday':
          return 'holiday';
        default:
          break;
      }
    };
    schedulerWidget.templates.timeline_cell_class = function (
      evs,
      date,
      section
    ) {
      const sectionDate = new Date(section.key);
      const checkDate = sectionDate.setHours(date.getHours());
      if (settings && settings[0]) {
        if (evs && evs[0]) {
          if (evs[0].status == 'dayOff') {
            return '';
          }
          if (
            new Date(evs[0].start_date).getHours() <=
              new Date(checkDate).getHours() &&
            new Date(evs[0].end_date).getHours() >
              new Date(checkDate).getHours()
          ) {
            return '';
          } else if (
            evs[0].end_date.valueOf() - evs[0].start_date.valueOf() ===
              24 * 60 * 60 * 1000 &&
            evs[0].status !== 'holiday'
          ) {
            return '';
          } else {
            return 'weekends';
          }
        }
        if (settings[0].weekend_days.includes(sectionDate.getDay())) {
          return 'weekends';
        }
      }
      return sectionDate.valueOf() < Date.now() ? 'past-cell' : '';
    };
    schedulerWidget.templates.tooltip_text = function (start, end, event) {
      let date;
      if (end.valueOf() - start.valueOf() > 24 * 60 * 60 * 1000) {
        date = `<div>Start: ${formatDate(start)}</div>
								<div>End: ${formatDate(end)}</div>`;
      }
      return `
				<div>Status: ${event.status || ''} </div>
				<div>Time: ${formatFunc(start)} - ${formatFunc(end)} </div>
				${date ? date : `<div>Date: ${formatDate(start)}</div>`}
			  `;
    };

    //set the current date view
    schedulerWidget.attachEvent('onViewChange', function (new_mode, new_date) {
      setSchedulerDate(new Date(new_date));
    });

    // Setting up holidays
    const holidays = cloneClinicsShifts.filter(shift => {
      if (shift.status == 'holiday') {
        return shift;
      }
    });
    for (let i = 0; i < holidays.length; i++) {
      const date = schedulerWidget.date.date_part(
        new Date(holidays[i].start_date)
      );
      const options = {
        start_date: date,
        end_date: schedulerWidget.date.add(date, 1, 'day'),
        //type: "dhx_time_block", /* creating events on those dates will be disabled - dates are blocked */
        css: 'holiday',
        html: 'Holiday',
      };
      schedulerWidget.addMarkedTimespan(options);
    }
    schedulerWidget.init(container.current, schedulerDate, 'timeline');
    schedulerWidget.parse(cloneClinicsShifts);
    const dp = schedulerWidget.createDataProcessor({
      url: `${apiURL}/clinic-shifts`,
      mode: 'REST-JSON',
    });
    dp.setTransactionMode({
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });
    dp.attachEvent('onBeforeUpdate', (id, state, data) => {
      data.user_id = getUserId();
      data.clinic_id = settings[0].id;
      return true;
    });
    return () => {
      schedulerWidget.destructor();
    };
  }, [settings, clinicShifts]);

  return (
    <div className="bg-componentColor text-textColor flex h-full w-full flex-shrink-0 flex-col items-start justify-start gap-2 rounded-lg p-4">
      <div className="bg-componentColor text-textColor flex items-start px-4 pt-4 text-xl font-semibold">
        Clinic Hours
      </div>
      <div
        ref={container}
        id="settingsScheduler"
        className="h-[530px] w-full"
      ></div>
    </div>
  );
};

export default BookingScheduler;
