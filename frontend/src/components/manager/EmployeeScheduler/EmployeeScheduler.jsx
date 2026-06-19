import React, { useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { g2l, l2g } from "../../../utils/helpers";
import { rrulestr } from "rrule";
import { fetchSettings } from '../../../features/settingsSlice';
import { fetchClinicShifts } from '../../../features/clinicShiftSlice';
import { Scheduler } from '@dhx/trial-scheduler';
import '@dhx/trial-scheduler/codebase/dhtmlxscheduler.css';
import "./EmployeeScheduler.css";
import { apiURL } from '../../../env';
import { getToken, getUserId } from '../../../auth/session';

const EmployeeScheduler = () => {
	let container = useRef();
	const dispatch = useDispatch();
	const { doctors } = useSelector((state) => state.doctors);
	const { doctorShifts } = useSelector((state) => state.doctorShifts);
	const { clinicShifts } = useSelector((state) => state.clinicShifts);
	const { settings } = useSelector((state) => state.settings);

	useEffect(() => {
		dispatch(fetchSettings());
		dispatch(fetchClinicShifts());
	}, [dispatch]);

	useEffect(() => {
		let schedulerWidget = Scheduler.getSchedulerInstance();
		const cloneDoctors = structuredClone(doctors);
		const cloneDoctorsShifts = structuredClone(doctorShifts);
		const cloneClinicShifts = structuredClone(clinicShifts);
		cloneDoctors.forEach((d, index) => {
			d.label = d.first_name + " " + d.last_name;
			d.key = d.id;
			d.index = index;
		});
		cloneDoctorsShifts.forEach(e => {
			e.start_date = g2l(e.start_date);
			e.end_date = g2l(e.end_date);
			if (e.original_start) e.original_start = g2l(e.original_start);
		});
		cloneClinicShifts.forEach(e => {
			e.start_date = g2l(e.start_date);
			e.end_date = g2l(e.end_date);
			if (e.original_start) e.original_start = g2l(e.original_start);
		});
		function getDoctor(id) {
			return cloneDoctors.find(d => d.id == id);
		}

		function getRepeat(ev) {
			if (String(ev.id).includes("#")) {
				const series = schedulerWidget.getEvent(ev.id.split("#")[0]);
				const byday = series.rrule.split(";").find(part => part.startsWith("BYDAY"));
				if (byday) return byday.split("=")[1];
			}
		}
		schedulerWidget.attachEvent("onSchedulerReady", () => {
			schedulerWidget.xy.scale_height = 40;
		});
		// time format from settings
		const timeFormatDate = (settings && settings[0]) ? (settings[0].time_format == 12 ? '%g:%i %A' : '%H:%i') : '%H:%i';
		const formatFunc = schedulerWidget.date.date_to_str(timeFormatDate);
		const formatDate = schedulerWidget.date.date_to_str('%d/%m/%Y');

		function getRepeatUntil(ev) {
			const series = schedulerWidget.getEvent(ev.id.split("#")[0]);
			const untilString = series.rrule.split("UNTIL=")[1];
			if (untilString) {
				const formattedDateString = untilString.replace(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z/, '$1-$2-$3T$4:$5:$6Z');
				if (formattedDateString) return formatDate(new Date(formattedDateString));
			}
		}
		schedulerWidget.plugins({
			limit: true,
			timeline: true,
			daytimeline: true,
			recurring: true,
			tooltip: true,
			minical: true
		});

		schedulerWidget.locale.labels.timeline_tab = "Timeline";
		schedulerWidget.locale.labels.section_doctor = "Doctor";
		schedulerWidget.config.details_on_create = true;
		schedulerWidget.config.details_on_dblclick = true;
		schedulerWidget.config.undo_deleted = false;
		schedulerWidget.config.full_day = true;

		schedulerWidget.config.header = [
			"timeline",
			"month",
			"spacer",
			"prev",
			"date",
			"next",
		];

		schedulerWidget.plugins({
			timeline: true,
			daytimeline: true,
			recurring: true,
			tooltip: true,
			minical: true
		});
		const doctorSubrowHeight = 25;
		schedulerWidget.createTimelineView({
			name: "timeline",
			x_unit: "minute",
			x_date: timeFormatDate,
			x_step: 60,
			x_size: (settings && settings[0]) ? settings[0].close_time - settings[0].open_time : 20,
			x_start: (settings && settings[0]) ? settings[0].open_time : 8,
			dx: 180,
			dy: cloneDoctors.length * 25,
			event_dy: doctorSubrowHeight,
			render: "days",
			days: 7,
			scrollable: true,
			column_width: 50,
			cell_template: true,
			getEventTop: event => {
				const doctor = getDoctor(event.doctor_id);
				return doctor ? doctor.index * doctorSubrowHeight : 0;
			},
		});
		schedulerWidget.config.lightbox.sections = [
			{
				name: "doctor",
				height: 20,
				type: "select",
				options: cloneDoctors,
				map_to: "doctor_id",
			},
			{
				name: "status",
				height: 20,
				type: "select",
				options: [
					{ key: "working", label: "Working" },
					{ key: "vacation", label: "Vacation" },
					{ key: "dayOff", label: "Day Off" },
				],
				map_to: "status",
			},
			{ name: "recurring", height: 115, type: "recurring", map_to: "rrule" },
			{ name: "time", height: 72, type: "time", map_to: "auto" },
		];

		schedulerWidget.templates.timeline_cell_value = (evs, date, section) => {
			const sectionDate = new Date(section.key);
			sectionDate.setHours(date.getHours());
			const className = sectionDate.valueOf() < Date.now() ? "past-cell" : "";
			return cloneDoctors.map(d => `<div class="timeline-section-doctor-subrow ${className}" data-doctor-id="${d.id}"></div>`).join("");
		};

		// main logic for applying shifts' classes
		schedulerWidget.templates.timeline_cell_class = function (evs, date, section) {
			const sectionDate = new Date(section.key);
			const checkDate = sectionDate.setHours(date.getHours());
			let globalWeekend = false;
		
			if (settings && settings[0]) {
				const isCustomShift = checkCustomShifts(cloneClinicShifts, sectionDate, checkDate);
				if (isCustomShift) {
					return getShiftClass(isCustomShift, checkDate);
				}
		
				if (settings[0].weekend_days.includes(sectionDate.getDay())) {
					globalWeekend = true;
				}
		
				return globalWeekend ? "offHours" : "";
			}
			return "";
		};
		
		function checkCustomShifts(cloneClinicShifts, sectionDate, checkDate) {
			const filteredClinicShifts = filterShifts(cloneClinicShifts);
			const hoursArr = [];
			let holiday = null; 
			filteredClinicShifts.forEach(shift => {
				let hoursObject;
				if (shift.rrule) {
					hoursObject = handleRecShifts(shift, sectionDate, checkDate);
				} else {
					hoursObject = handleCommonShifts(shift, sectionDate, checkDate);
				}
		
				if (hoursObject && (hoursObject.workHours || hoursObject.offHours)) {
					if (isSameDate(hoursObject.date, checkDate)) {
						hoursArr.push(hoursObject);
					}
				}
				if (hoursObject && hoursObject.holiday) {
					holiday =  "holiday";
				}
			});
			if(holiday){
				return holiday;
			}
			const groupHours = groupHoursByDate(hoursArr);
			return groupHours && groupHours.length ? groupHours[0] : null;
		}
		
		function getShiftClass(shiftData, checkDate) {
			if(shiftData == "holiday"){
				return "holiday";
			}
			if (shiftData.offHours.length && !shiftData.workHours.length) {
				return shiftData.offHours.includes(new Date(checkDate).getHours()) ? "offHours" : "";
			} else {
				const offHours = invertWorkingHours(shiftData.workHours);
				return offHours.includes(new Date(checkDate).getHours()) ? "offHours" : "";
			}
		}

		function filterShifts(shifts){
			return shifts.filter(shift => {
				if(shift.rrule){
					let endDate = new Date(new Date(shift.start_date).valueOf() + shift.duration * 1000);
					if (shift.status === "working" && endDate - shift.start_date === 24 * 60 * 60 * 1000){
						return false;
					};
				}
				if (shift.status === "working" && shift.end_date - shift.start_date === 24 * 60 * 60 * 1000){
					return false;
				};
				return true;
			});
		}

		function isSameDate(date1, date2){
			return new Date(date1).getDate() == new Date(date2).getDate();
		}
		function groupHoursByDate(data) {
			const resultMap = {};
			for (const obj of data) {
				const { day} = obj;
				if (!resultMap[day]) {
					resultMap[day] = { ...obj, workHours: [], offHours: [] };
				}
				if(obj.workHours && obj.workHours.length){
					resultMap[day].workHours.push(...obj.workHours);
				}
				if(obj.offHours && obj.offHours.length){
					resultMap[day].offHours.push(...obj.offHours);
				}
				// special case for different types of working hours
				// accept only working hours in that case
				if(resultMap[day].workHours && resultMap[day].workHours.length && obj.offHours && obj.offHours.length){
					continue;
				}
			}
			const result = Object.values(resultMap);
			return result;
		}
		function getWorkingHours(date1, date2) {
			const startDate = new Date(Math.min(date1, date2));
			const endDate = new Date(Math.max(date1, date2));
			const startHour = startDate.getHours();
			const endHour = endDate.getHours();
			const workingHours = [];
			for (let hour = startHour; hour < endHour; hour++) {
				workingHours.push(hour);
			}
			return workingHours;
		}
		function invertWorkingHours(workingHours) {
			const allHours = Array.from({ length: 24 }, (_, i) => i + 1);
			const offHours = allHours.filter(hour => !workingHours.includes(hour));
			return offHours;
		}
		function handleRecShifts(shift, startDate){
			const parsedRRule = rrulestr(`RRULE:${shift.rrule}`, { dtstart: new Date(shift.start_date) });
			const start = schedulerWidget.date.date_part(new Date(startDate));
			const end = schedulerWidget.date.add(start, 1, 'day');
			const repeatedDates = parsedRRule.between(start, end, true);
			if(repeatedDates && repeatedDates.length){
				let hourObj = {};
				let repeteadStartDate = repeatedDates[0];
				let endDate = new Date(repeteadStartDate.valueOf() + shift.duration * 1000);
				hourObj.date = repeteadStartDate;
				hourObj.day = repeteadStartDate.getDate();
				if(shift.status === "dayOff" && endDate - repeteadStartDate === 24 * 60 * 60 * 1000){
					// bug for all day event, need to set the prev day to start 
					let newStartDate =  schedulerWidget.date.add(repeteadStartDate, -1, 'day');
					let newEndDate = new Date(repeteadStartDate.valueOf() + shift.duration * 1000);
					hourObj.date = newStartDate;
					hourObj.day = newStartDate.getDate();
					hourObj.offHours = getWorkingHours(newStartDate,newEndDate);
				}
				if(shift.status === "working"){
					hourObj.workHours = getWorkingHours(repeteadStartDate,endDate);
				}
				if(shift.status === "dayOff"){
					hourObj.offHours = getWorkingHours(repeteadStartDate,endDate);
				}
				if(shift.status === "holiday"){
					hourObj.holiday = "holiday";
				}
				return hourObj;
			}
		}
		function handleCommonShifts(shift, sectionDate, checkDate){
			if(isSameDate(shift.start_date, checkDate)){
				let hourObj = {};
				hourObj.date = new Date(shift.start_date);
				hourObj.day = new Date(shift.start_date).getDate();
				if(shift.status === "working"){
					hourObj.workHours = getWorkingHours(new Date(shift.start_date),new Date(shift.end_date));
				}
				if(shift.status === "dayOff"){
					hourObj.offHours = getWorkingHours(new Date(shift.start_date),new Date(shift.end_date));
				}
				if(shift.status === "holiday"){
					hourObj.holiday = "holiday";
				}
				return hourObj;
			}
			
		}
		schedulerWidget.templates.event_class = (start, end, ev) => {
			let event = schedulerWidget.getEvent(ev.id)
			let css = "";
			if (event.start_date.valueOf() < Date.now()) css += "past-event";
			if (event.doctor_id) {
				css += " doctor_" + event.doctor_id;
			}
			return css;
		}
		schedulerWidget.attachEvent("onClick", function (id, e){
			if(e.target.closest('div[data-delete-shift]')){
				schedulerWidget.confirm({
					text: "Do you want to delete this doctor's shift?",
					ok:"Yes", 
					cancel:"No",
					callback: function(result){
						if(result){
							schedulerWidget.deleteEvent(e.target.getAttribute("data-delete-shift"));
						}
					}
				});
				
			}
			return true;
	   });
	   	schedulerWidget.templates.event_bar_date = function(start,end,ev){
			return "";
   		};
		schedulerWidget.templates.event_bar_text = (start, end, ev) => {
			if (schedulerWidget.getState().mode == "month"){
				return `
						<div style="font-size: 10px">
							${formatFunc(start)} - ${formatFunc(end)}
							${getDoctor(ev.doctor_id) ? `Dr. ${getDoctor(ev.doctor_id).label}` : ''}
						</div>
					`;
			}
			const repeat = getRepeat(ev) ? "<span style='margin-left:auto;'>" + getRepeat(ev) + "</span>" : "";
			let date;
			if (end.valueOf() - start.valueOf() > 24 * 60 * 60 * 1000) {
				date = `<div>Start: ${formatDate(start)}</div>
						<div>End: ${formatDate(end)}</div>`
			}
			return `
						<div>${getDoctor(ev.doctor_id) ? `Dr. ${getDoctor(ev.doctor_id).label}` : ''}, </div>
						<div>${date ? date : `${formatFunc(start)} - ${formatFunc(end)}`}, </div>
						<div>${ev.status}</div>
						${repeat}
						<div data-delete-shift=${ev.id} style='margin-left:auto;margin-right: 10px'>X</div>
					`;
		};
		schedulerWidget.templates.tooltip_text = function (start, end, event) {
			let untilInfo;
			if (String(event.id).includes("#")) {
				untilInfo = getRepeatUntil(event);
			}
			let date;
			if (end.valueOf() - start.valueOf() > 24 * 60 * 60 * 1000) {
				date = `<div>Start: ${formatDate(start)}</div>
						<div>End: ${formatDate(end)}</div>`
			}
			const repeat = getRepeat(event) ? "<span>" + getRepeat(event) + "</span>" : "";
			return `
				<div><b>${getDoctor(event.doctor_id) ? `Dr. ${getDoctor(event.doctor_id).label}` : ''}</b></div>
				<div>Time: ${date ? date : `${formatFunc(start)} - ${formatFunc(end)}`}</div>
				<div>Date: ${formatDate(start)}</div>
				<div>Status: ${event.status || ""} </div>
				<div>${repeat ? `Recurrence: ${repeat}` : ""}</div>
				${untilInfo ? `<div>Until: ${untilInfo}</div>` : ""}
			  `;
		};
		schedulerWidget.attachEvent("onBeforeDrag", (id, mode, e) => {
			if (e.target.classList.contains("dhx_cal_event_line")) {
				const ev = schedulerWidget.getEvent(id);
				if (ev && ev.start_date.valueOf() < Date.now()) return false;
				//if (settings[0].weekend_days.includes(ev.start_date.getDay())) return false
			} else {
				const mousePosition = schedulerWidget.getActionData(e);
				if (mousePosition.date.valueOf() < Date.now()) return false;
				//if (settings[0].weekend_days.includes(mousePosition.date.getDay())) return false
			}
			return true;
		});
		schedulerWidget.attachEvent("onEventSave",function(id,ev,is_new){
			// if the common event is all day we need to set the clinic shift hours
			if(new Date(ev.end_date).valueOf() - new Date(ev.start_date).valueOf() == 24 * 60 * 60 * 1000){
				// send to the server one day event
				ev.start_date = new Date(new Date(ev.start_date).setHours(settings[0].open_time));
				ev.end_date = new Date(new Date(ev.start_date).setHours(settings[0].close_time));
			}
			// if the recurring event is all day we need to set the clinic shift hours
			if( (new Date(ev.start_date).valueOf() + ev.duration * 1000) - new Date(ev.start_date).valueOf() == 24 * 60 * 60 * 1000){
				// send to the server one day rec event
				ev.start_date = new Date(new Date(ev.start_date).setHours(settings[0].open_time));
				ev.duration = ev.duration - (settings[0].close_time * 60 * 60 - settings[0].open_time * 60 * 60);
			}
			return true;
		})
		schedulerWidget.attachEvent("onEventCreated", (id, e) => {
			const doctorCell = e.target.closest("[data-doctor-id]");
			let ev = schedulerWidget.getEvent(id);
			if (doctorCell) {
				ev.doctor_id = doctorCell.getAttribute("data-doctor-id");
				ev.status = "working";
			}
		});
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

		const weekDayToStr = schedulerWidget.date.date_to_str("%l, %M %d");
		const doctorNameToStr = d => {
			const parts = d.label.split(" ");
			return parts[1] || d.label;
		}
		schedulerWidget.templates["timeline_scale_label"] = (
			section_id,
			section_label,
			section_options
		) => {
			return `<div class="timeline-section-label">
					<div class="timeline-section-day">
							<div>${weekDayToStr(section_label)}</div>
					</div>
					<div class="timeline-section-subrows">
							${cloneDoctors.map(d => `<div class="timeline-section-doctor-subrow">${doctorNameToStr(d)}</div>`).join("")}
					</div>
			</div>`;
		};
		// Setting up holidays
		const holidays = cloneClinicShifts.filter(shift => shift.status === "holiday")
		for (let i = 0; i < holidays.length; i++) {
			const date = schedulerWidget.date.date_part(new Date(holidays[i].start_date));
			const options = {
				start_date: date,
				end_date: schedulerWidget.date.add(date, 1, "day"),
				type: "dhx_time_block", /* creating events on those dates will be disabled - dates are blocked */
				css: "holiday",
				html: "Holiday"
			};
			schedulerWidget.addMarkedTimespan(options);
		}
		schedulerWidget.init(container.current, new Date(), "timeline");
		schedulerWidget.parse(cloneDoctorsShifts);
		const dp = schedulerWidget.createDataProcessor({
			url: `${apiURL}/doctor-shifts`,
			mode: "REST-JSON",
		});
		dp.setTransactionMode({
			headers: {
			   "Authorization": `Bearer ${getToken()}`
			}
		});
		dp.attachEvent("onBeforeUpdate", (id, state, data) => {
			data.user_id = getUserId();
			return true;
		});
		return () => {
			schedulerWidget.destructor();
		};
	}, [dispatch, doctors, settings, clinicShifts, doctorShifts]);

	return (
		<div className="flex-1 h-full overflow-auto">
			<div ref={container} className="w-full h-full">
			</div>
		</div>
	);
};

export default EmployeeScheduler;