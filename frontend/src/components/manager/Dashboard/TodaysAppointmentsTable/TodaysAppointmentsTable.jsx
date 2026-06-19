import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
	getTodaysAppointments,
	formatTimeTo12Hour
} from '../../../../utils/helpers';
import { updateAppointmentInDB, updateAppointment } from '../../../../features/appointmentSlice';

const TodaysAppointmentsTable = () => {
	const dispatch = useDispatch();
	const { appointments } = useSelector((state) => state.appointments);
	const { doctors } = useSelector((state) => state.doctors);
	const todaysAppointments = getTodaysAppointments(appointments);

	const handleCancelClick = (appointment) => {
		const updatedAppointment = {
			...appointment,
			status: "canceled",
		};
		dispatch(updateAppointment(updatedAppointment));
		dispatch(updateAppointmentInDB(updatedAppointment));
	};

	const handleRescheduleClick = (appointment) => {
		const updatedAppointment = {
			...appointment,
			status: "scheduled",
		};
		dispatch(updateAppointment(updatedAppointment));
		dispatch(updateAppointmentInDB(updatedAppointment));
	};

	const handleRepeatClick = (appointment) => {
		const updatedAppointment = {
			...appointment,
			status: "scheduled",
		};
		dispatch(updateAppointment(updatedAppointment));
		dispatch(updateAppointmentInDB(updatedAppointment));
	};

	function getDoctor(id) {
		if (doctors.length != 0 && appointments.length != 0) {
			return doctors.find(d => d.id == id);
		}
	}
	function setBackground(appointment) {
		switch (appointment.status) {
			case "scheduled":
				return "var(--appointment-scheduled-bg-color)"
			case "completed":
				return "var(--appointment-completed-bg-color)"
			case "canceled":
				return "var(--appointment-canceled-bg-color)"
			default:
				break;
		}
	}
	function setColor(appointment) {
		switch (appointment.status) {
			case "scheduled":
				return "var(--appointment-scheduled-text-color)"
			case "completed":
				return "var(--appointment-completed-text-color)"
			case "canceled":
				return "var(--appointment-canceled-text-color)"
			default:
				break;
		}
	}

	return (
		(appointments.length == 0 ?
			<div className="flex-0 flex-col justify-start items-start p-6 rounded-lg">
				<Link to={"/manager/bookings"}>
					<h1 className="justify-start font-bold mb-4 lg:text-lg md:text-md">Today&apos;s Appointments</h1>
				</Link>
				<h2 className="justify-start text-xl font-bold mb-4">No Appointments Today</h2>
			</div>
			:
			<div className="flex-0 flex flex-col justify-start items-start p-6 rounded-lg mb-4 max-sm:px-2 bg-componentColor text-textColor">
				<Link to={"/manager/bookings"}>
					<h1 className="justify-start font-bold mb-4 lg:text-lg md:text-md">Today&apos;s Appointments</h1>
				</Link>
				<div className="w-full max-h-[240px] overflow-y-auto">
					<table className="min-w-full sm:text-sm md:text-sm max-sm:text-sm">
						<thead>
							<tr
								style={{ backgroundColor: 'var(--color-base-card)', color: 'var(--color-base-900)' }}
							>
								<th className="py-2 px-4 border-b md:text-sm md:px-2 sm:px-0 max-sm:px-0">Client Name</th>
								<th className="py-2 px-4 border-b md:text-sm md:px-2 sm:px-0 max-sm:px-0">Time</th>
								<th className="py-2 px-4 border-b md:text-sm md:px-2 sm:px-0 max-sm:px-0">Doctor</th>
								<th className="py-2 px-4 border-b md:text-sm md:px-2 sm:px-0 max-sm:px-0">Status</th>
								<th className="py-2 px-4 border-b md:text-sm md:px-2 sm:px-0 max-sm:px-0">Actions</th>
							</tr>
						</thead>
						<tbody>
							{todaysAppointments.map((appointment) => (
								<tr
									key={appointment.id}
									style={{ backgroundColor: 'var(--color-base-card)', color: 'var(--color-base-900)' }}
								>
									<td className="py-2 px-4 border-b md:text-sm md:px-2 sm:px-0 max-sm:px-0">{appointment.name}</td>
									<td className="py-2 px-4 border-b md:text-sm md:px-2 sm:px-0 max-sm:px-0">{formatTimeTo12Hour(appointment.start_datetime)}</td>
									<td className="py-2 px-4 border-b md:text-sm md:px-2 sm:px-0 max-sm:px-0">{getDoctor(appointment.doctor_id) ? getDoctor(appointment.doctor_id).last_name : ""}</td>
									<td className="py-2 px-4 border-b md:text-sm md:px-2 sm:px-0 max-sm:px-0">
										<div 
											style={{ backgroundColor: setBackground(appointment), color: setColor(appointment), borderRadius: 20, padding: 2 }}
										>
											{appointment.status}
										</div>
									</td>
									<td className="py-2 px-4 border-b md:text-sm md:px-2 max-sm:px-0">
										{appointment.status === "scheduled" && (
											<button
												className="ml-2 text-[var(--color-error-500)] hover:text-[var(--color-error-hover)]"
												onClick={() => handleCancelClick(appointment)}
											>
												Cancel
											</button>
										)}
										{appointment.status === "canceled" && (
											<button
												className="ml-2 text-[var(--color-info-500)] hover:text-[var(--color-info-hover)]"
												onClick={() => handleRescheduleClick(appointment)}
											>
												Reschedule
											</button>
										)}
										{appointment.status === "completed" && (
											<button
												className="ml-2 text-green-500 hover:text-green-700"
												onClick={() => handleRepeatClick(appointment)}
											>
												Repeat
											</button>
										)}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>
		));
};

export default TodaysAppointmentsTable;