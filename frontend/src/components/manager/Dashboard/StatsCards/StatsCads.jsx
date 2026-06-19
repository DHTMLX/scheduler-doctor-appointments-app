import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { GrCompliance } from "react-icons/gr";
import { GrSchedule } from "react-icons/gr";
import { CiClock2 } from "react-icons/ci";
import { FaUserFriends } from "react-icons/fa";
import Card from '../DashboardCards/DashboardAppointmentCard';
import {  
	getCompletedAppointments,
	getPendingAppointments,
	getTodaysAppointments
} from '../../../../utils/helpers';

const StatsCards = () => {
	const { appointments } = useSelector((state) => state.appointments);

	const getTotalClients = (appointments) => {
		const clients = appointments.map((appointment) => appointment.name);
		const uniqueClients = [...new Set(clients)];
		return uniqueClients.length;
	};

	const data = [
		{ title: "Today's Appointments", number: getTodaysAppointments(appointments).length, bgColor: "#bfdbfe", color: "#2563eb", icon: <GrSchedule className="w-14 h-14 p-2"/>},
		{ title: 'Completed Appointments', number: getCompletedAppointments(appointments).length, bgColor: "#a7f3d0", color: "#10b981", icon: <GrCompliance className="w-14 h-14 p-2"/> },
		{ title: 'Pending Appointments', number: getPendingAppointments(appointments).length, bgColor: "#fde68a", color: "#fbbf24", icon: <CiClock2 className="w-14 h-14 p-2"/> },
		{ title: 'Total Clients', number: getTotalClients(getTodaysAppointments(appointments)), bgColor: "#c4b5fd", color: "#8b5cf6", icon: <FaUserFriends className="w-14 h-14 p-2"/> },
	];

	return (
			<div className="flex flex-wrap justify-center">
				{data.map((item, index) => (
					<Card 
						key={index} 
						title={item.title} 
						number={item.number} 
						icon={item.icon} 
						bgColor={item.bgColor} 
						color={item.color}
					/>
				))}
			</div>
	);
};

export default StatsCards;