const { rrulestr } = require("rrule");
const Appointment = require("../../models/appointment");
const DoctorShift = require("../../models/doctor_shift");
const Specialization = require("../../models/specialization");
const ClinicSettings = require("../../models/clinic_settings");
const ClinicShift = require("../../models/clinic_shifts");

async function createDoctorsForBooking(doctorsRes) {
	const shiftsRes = await DoctorShift.findAll();
	const appointmentRes = await Appointment.findAll();
	const specializationRes = await Specialization.findAll();
	const settingsRes = await ClinicSettings.findAll();
	const clinicShiftRes = await ClinicShift.findAll();

	const doctors = doctorsRes.map((d) => d.dataValues);
	const shifts = shiftsRes.map((s) => s.dataValues);
	const appointments = appointmentRes.map((d) => d.dataValues);
	const specializations = specializationRes.map((d) => d.dataValues);
	const settings = settingsRes.map((d) => d.dataValues);
	const clinicShifts = clinicShiftRes.map((d) => d.dataValues);
	
	const doctorsWithSpecizlizations = addSpecializationToDoctors(doctors, specializations);
	const doctorsWithSlots = addSlotsToDoctors(doctorsWithSpecizlizations, shifts, settings, clinicShifts);
	const updDoctors = addUsedSlotsToDoctors(doctorsWithSlots, appointments, shifts, settings, clinicShifts);

	return updDoctors;
}

function addSpecializationToDoctors(doctors, specializations) {
	return doctors.map((doctor) => {
		//const category = []; if doctor would have some specializations
		specializations.forEach((specialization) => {
			if (specialization.id === doctor.specialization_id) {
				doctor.category = specialization.name;
			}
		});
		return doctor;
	});
}

function addUsedSlotsToDoctors(doctors, appointments, shifts, settings, clinicShifts) {
	return doctors.map((doctor) => {
		const usedSlots = [];
		appointments.forEach((appointment) => {
			if (appointment.doctor_id === doctor.id) {
				// check for overlapping slots
				const slotsArr = getOverlappedTimeSlots(new Date(appointment.start_datetime),new Date(appointment.end_datetime),settings[0].appointment_time);
				usedSlots.push(...slotsArr);
			}
		});
		//if shift has deleted exception need to add this time to used slot
		shifts.forEach((shift) => {
			if (shift.doctor_id === doctor.id && shift.deleted) {
				usedSlots.push(...getMatchingTimestamps(shift.shift_start, shift.shift_end));
			}
		});
		// if clinic shift has status dayOff with off hours(not all day) need to add these hours to used slot
		const offHoursShifts = clinicShifts.filter(shift => shift.status === "dayOff" && shift.end_date - shift.start_date != 24 * 60 * 60 * 1000);
		shifts.forEach((shift) => {
			if (shift.doctor_id === doctor.id && offHoursShifts && offHoursShifts.length > 0) {
				for (let key in offHoursShifts) {
					const offHoursShift = offHoursShifts[key];
					let tempStartShift = new Date(offHoursShift.start_date); // start date of custom off hours
					let tempEndShift = new Date(offHoursShift.end_date); // end date of custom off hours
					let startShift = tempStartShift.setMinutes(shift.shift_start.getMinutes()); // set minutes to get into a required time period
					let endShift = tempEndShift.setMinutes(shift.shift_start.getMinutes());
					if (shift.rrule && isInInterval(shift, offHoursShift)) {
						usedSlots.push(...getMatchingTimestamps(startShift, endShift)); // creates the required timestamp 
					} else if(!shift.rrule && isInInterval(shift, offHoursShift)) {
						usedSlots.push(...getMatchingTimestamps(startShift, endShift));
					}
				}
			}
		});
		return {
			...doctor,
			usedSlots: usedSlots,
		};
	});
}

function addSlotsToDoctors(doctors, shifts, settings, clinicShifts) {
	const shiftsMap = shifts.reduce((acc, shift) => {
		const { doctor_id } = shift;

		let slot = createSlot(shift, settings);
		//logic for custom clinic shifts

		// we always create slot, then if it is recurring event -> create extra slots if the dates of recurrings are get into interval of custom clinic shifts
		// if it is common event we need to check if it gets into interval of custom shifts, if it is got into interval need to modify slot
		let customClinicShiftSlots = [];
		if (clinicShifts && clinicShifts.length > 0) {
			for (let key in clinicShifts) {
				const clinicShift = clinicShifts[key];
				if (shift.rrule && isInInterval(shift, clinicShift)) {
					customClinicShiftSlots.push(createClinicShiftSlot(shift, clinicShift, settings));
				} else if(!shift.rrule && isInInterval(shift, clinicShift)) {
					modifySlot(shift, slot, clinicShift, settings);
				}
			}
		}
		
		if (!acc[doctor_id]) {
			acc[doctor_id] = [];
		}
		if (customClinicShiftSlots && customClinicShiftSlots.length > 0) {
			for (let key in customClinicShiftSlots) {
				acc[doctor_id].push(customClinicShiftSlots[key]);
			}
		}
		if(slot) acc[doctor_id].push(slot);
		return acc;
	}, {});

	doctors.forEach((doctor) => {
		const { id } = doctor;
		if (shiftsMap[id]) {
			doctor.slots = shiftsMap[id];
		} else {
			doctor.slots = [];
		}
	});

	return doctors;
}

function createSlot(shift, settings) {
	const slot = {};
	if (shift.rrule) {
		slot.from = getFormattedTime(new Date(shift.shift_start));
		const endDate = shift.shift_start.valueOf() + shift.duration * 1000;
		slot.to = getFormattedTime(new Date(endDate));
		let weekDaysString = shift.rrule.split("BYDAY=")[1];
		if (weekDaysString) {
			slot.days = convertDaysToNumbers(weekDaysString.split(","));
		} else {
			slot.days = [new Date(shift.shift_start).getDay()];
		}
		if (shift.rrule.includes("UNTIL=")) {
			let untilDateString = shift.rrule.split("UNTIL=")[1];
			let untilDate = convertStringToDate(untilDateString);
			slot.dates = getMatchingTimestamps(shift.shift_start, untilDate, slot.days);
		}
	} else {
		slot.from = getFormattedTime(new Date(shift.shift_start));
		slot.to = getFormattedTime(new Date(shift.shift_end));
		if (new Date(shift.shift_end).valueOf() - new Date(shift.shift_start).valueOf() < 24 * 60 * 60 * 1000) {
			slot.dates = [new Date(shift.shift_start).valueOf()];
		}
	}
	// the appointment duration in minutes
	slot.size = settings[0].appointment_time;
	return slot;
}

function modifySlot(shift, slot, clinicShift, settings) {
    const isWorking = clinicShift.status === "working";
    const isHoliday = clinicShift.status === "holiday";
    const isDayOff = clinicShift.status === "dayOff";
    const isFullDay = clinicShift.end_date - clinicShift.start_date === 24 * 60 * 60 * 1000;

    // Handle working shift
    if (isWorking) {
        let clinicHours = isFullDay ? [settings[0].open_time, settings[0].close_time] : [new Date(clinicShift.start_date).getHours(), new Date(clinicShift.end_date).getHours()];
		let shiftHours;
		if(!shift.rrule){
			shiftHours = [new Date(shift.shift_start).getHours(), new Date(shift.shift_end).getHours()];
		}else {
			shiftHours = [new Date(shift.shift_start).getHours(), new Date(shift.shift_start.valueOf() + shift.duration * 1000).getHours()];
		}
        slot.from = getFormattedTime(new Date(shift.shift_start).setHours(Math.max(clinicHours[0], shiftHours[0])));
        slot.to = getFormattedTime(new Date(shift.shift_start).setHours(Math.min(clinicHours[1], shiftHours[1])));
        slot.dates = [new Date(clinicShift.start_date).setHours(0, 0, 0, 0)];
		
    }

    // Handle holidays and day off shifts
    if (isHoliday || (isDayOff && isFullDay)) {
        slot.from = 0;
        slot.to = 0;
        slot.dates = [new Date(clinicShift.start_date).setHours(0, 0, 0, 0)];
    }
	// if not validable return {}
    return slot;
}

function createClinicShiftSlot(shift, clinicShift, settings) {
	return modifySlot(shift, {}, clinicShift, settings)
}

function isInInterval(shift, clinicShift) {
	// case for common events
	if (!shift.rrule) {
		return shift.shift_start.valueOf() >= clinicShift.start_date.valueOf() && shift.shift_start.valueOf() <= clinicShift.end_date.valueOf();
	}
	// case for recurring events
	// assuming lasts all day to find between dates
	let tempOffStart = new Date(clinicShift.start_date);
	let offStartDate = new Date(tempOffStart.setHours(0, 0, 0, 0));
	let offEndDate = new Date(tempOffStart.setDate(tempOffStart.getDate() + 1));
	parsedRRule = rrulestr(`RRULE:${shift.rrule}`, {dtstart: shift.shift_start});
	const repeatedDates = parsedRRule.between(offStartDate, offEndDate, true);
	return repeatedDates.length > 0;
}

function getFormattedTime(date) {
	date = new Date(date)
	if (!(date instanceof Date) || isNaN(date)) {
		throw new Error("Invalid date provided");
	}

	const hours = date.getHours();
	const minutes = date.getMinutes();
	return `${hours}:${String(minutes).padStart(2, "0")}`;
}

function convertDaysToNumbers(days) {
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
	return days.map((day) => dayMapping[day]);
}

function convertStringToDate(dateString) {
	const regex = /^(\d{8})T(\d{6})Z$/;
	const match = dateString.match(regex);

	if (!match) {
		throw new Error("Invalid date format");
	}
	const [, datePart, timePart] = match;

	const year = parseInt(datePart.substring(0, 4), 10);
	const month = parseInt(datePart.substring(4, 6), 10) - 1;
	const day = parseInt(datePart.substring(6, 8), 10);
	const hour = parseInt(timePart.substring(0, 2), 10);
	const minute = parseInt(timePart.substring(2, 4), 10);
	const second = parseInt(timePart.substring(4, 6), 10);

	const date = new Date(Date.UTC(year, month, day, hour, minute, second));

	return date;
}

function getMatchingTimestamps(startDate, endDate, daysArray) {
	const start = new Date(startDate);
	const end = new Date(endDate);

	if (end < start) {
		throw new Error("End date must be after start date");
	}

	const matchingTimestamps = [];
	if (daysArray) {
		for (
			let current = start;
			current <= end;
			current.setDate(current.getDate() + 1)
		) {
			const dayOfWeek = current.getDay();
			if (daysArray && daysArray.includes(dayOfWeek)) {
				matchingTimestamps.push(current.getTime());
			}
		}
	} else {
		for (
			let current = start;
			current < end;
			current.setHours(current.getHours() + 1)
		) {
			matchingTimestamps.push(current.getTime());
		}
	}

	return matchingTimestamps;
}

function getOverlappedTimeSlots(eventStart, eventEnd, durationMinutes) {
  if (!(eventStart instanceof Date) || !(eventEnd instanceof Date)) {
    throw new Error('eventStart and eventEnd must be Date objects');
  }
  if (eventEnd <= eventStart) return [];

  const firstSlot = new Date(eventStart);
  firstSlot.setMinutes(Math.floor(eventStart.getMinutes() / durationMinutes) * durationMinutes,0,0);
  const lastSlot = new Date(eventEnd);
  lastSlot.setMinutes(Math.floor(eventEnd.getMinutes() / durationMinutes) * durationMinutes,0,0);
  if (lastSlot < firstSlot) return [];

  const slots = [];
  let slot = new Date(firstSlot);
  while (slot <= lastSlot) {
    const slotEnd = new Date(slot.getTime() + durationMinutes * 60 * 1000);
    if (slotEnd > eventStart && slot < eventEnd) {
      slots.push(new Date(slot));
    }
    slot = new Date(slot.getTime() + durationMinutes * 60 * 1000);
  }
  return slots;
}

module.exports = { createDoctorsForBooking };
