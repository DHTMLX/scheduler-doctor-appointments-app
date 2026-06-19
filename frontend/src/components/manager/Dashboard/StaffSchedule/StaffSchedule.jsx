import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { g2l } from "../../../../utils/helpers";
import DoctorCard from '../DashboardCards/DashboardDoctorCard';

const StaffSchedule = () => {
	const { doctors, loadingDoctors, errorDoctors } = useSelector((state) => state.doctors);
	const { appointments, loadingAppointments, errorAppointments} = useSelector((state) => state.appointments);
	const { specializations, loadingSpecializations, errorSpecializations } = useSelector((state) => state.specializations);
	const { doctorShifts, loadingDoctorShifts, errorDoctorShifts } = useSelector((state) => state.doctorShifts);

	const cloneDoctors = structuredClone(doctors)

	function getDoctorAppointments(doctor, appointments) {
		return appointments.filter(appointment => {
			if (doctor.id == appointment.doctor_id) {
				return appointment;
			}
		});
	}
	function setStaffData(cloneDoctors, specializations) {
		let staffData = [];
		if (doctors.length != 0 && specializations.length != 0 && doctorShifts.length != 0) {
			staffData = cloneDoctors.map((doctor, index) => {
				doctor.avatar = `https://snippet.dhtmlx.com/codebase/data/booking/01/img/${index + 10}.jpg`;
				doctor.name = `Dr. ${doctor.first_name} ${doctor.last_name}`;
				doctor.availableTime = getAvailableTime(doctor, doctorShifts);
				doctor.clients = getDoctorAppointments(doctor, appointments).length;
				return doctor;
			})
		}
		return staffData;
	}
	function getAvailableTime(doctor, doctorShifts) {
		if (doctorShifts.length == 0) return null;
		const currentDate = new Date();
		let availableTimeStrings = [];
		const daysOfWeek = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
		
		for (const doctorShift of doctorShifts) {
			if (doctor.id == doctorShift.doctor_id) {
				const shiftStart = new Date(g2l(new Date(doctorShift.start_date))); // need to consider that date comes from server 
				let shiftEnd;
				if(doctorShift.rrule){
					shiftEnd = new Date(g2l(new Date(new Date(doctorShift.start_date).getTime() + doctorShift.duration * 1000)));
				} else {
					shiftEnd = new Date(g2l(new Date(doctorShift.end_date)));
				}

				const isToday = (
					currentDate.getFullYear() === shiftStart.getFullYear() &&
					currentDate.getMonth() === shiftStart.getMonth() &&
					currentDate.getDate() === shiftStart.getDate()
				);
				const rrule = doctorShift.rrule;
				let isRecurringToday = false;

				if (rrule) {
					const shiftDays = rrule.match(/BYDAY=([^;]+)/);
					if (shiftDays) {
						const recurringDays = shiftDays[1].split(',');
						const currentDayIndex = currentDate.getDay();
						isRecurringToday = recurringDays.includes(daysOfWeek[currentDayIndex]);
					}
				}

				// If it's today or it matches the recurring rule, calculate available time
				if (isToday || isRecurringToday) {
					// Calculate available time in minutes
					const startTimeFormatted = shiftStart.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
					const endTimeFormatted = shiftEnd.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
					availableTimeStrings.push(`${startTimeFormatted} - ${endTimeFormatted}`);
				}
			}
		}
		const resultString = availableTimeStrings.length > 0 ? availableTimeStrings.join(', ') : "No time";
		return resultString;
	}

	if(loadingDoctors || loadingAppointments || loadingSpecializations || loadingDoctorShifts) {
		return <div>Loading...</div>
	}
	
	if(errorDoctors || errorAppointments || errorSpecializations || errorDoctorShifts) {
		return <div>Error while fetching data</div>
	}

	const data = setStaffData(cloneDoctors, specializations);
	const onDutyArr = data.filter((doctor) =>doctor.availableTime != "No time");
	const offDutyArr = data.filter((doctor) =>doctor.availableTime == "No time");
	return (
		<div className="flex flex-col justify-start items-start p-6 rounded-lg mt-auto max-sm:p-2 bg-componentColor text-textColor">
			<Link to={"/manager/employee-scheduler"}>
				<h1 className="justify-start font-bold md:text-md max-sm:text-md lg:text-lg ">Staff Schedule</h1>
			</Link>

			<div className="flex flex-col w-full">
				<p className="flex justify-start font-bold my-2 mt-5 md:text-md max-sm:text-sm lg:text-md ">On Duty Today:</p>
				<div className="flex flex-wrap justify-center gap-2 lg:justify-start">
					{onDutyArr.map((doctor, index) => (
						<DoctorCard
							key={index}
							avatar={doctor.avatar}
							name={doctor.name}
							specialization={doctor.category}
							availableTime={doctor.availableTime}
							clients={doctor.clients}
						/>
					))}
				</div>
				<p className="flex justify-start font-bold my-2 mt-5 md:text-md max-sm:text-sm lg:text-md ">Off Duty Today:</p>
				<div className="flex flex-wrap justify-center gap-2 lg:justify-start">
					{offDutyArr.map((doctor, index) => (
						<DoctorCard
							key={index}
							avatar={doctor.avatar}
							name={doctor.name}
							specialization={doctor.category}
							availableTime={doctor.availableTime}
							clients={doctor.clients}
						/>
					))}
				</div>
			</div>
		</div>
	);
};

export default StaffSchedule;