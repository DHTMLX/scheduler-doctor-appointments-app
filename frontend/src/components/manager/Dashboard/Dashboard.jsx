import {useEffect} from 'react';
import { useDispatch } from 'react-redux';
import { fetchDoctors } from '../../../features/doctorSlice';
import { fetchAppointments } from '../../../features/appointmentSlice';
import { fetchDoctorShifts } from '../../../features/doctorShiftSlice';
import { fetchSettings } from '../../../features/settingsSlice';
import { fetchSpecializations } from '../../../features/specializationsSlice';
import StatsCards from './StatsCards/StatsCads';
import TodaysAppointmentsTable from './TodaysAppointmentsTable/TodaysAppointmentsTable';
import StaffSchedule from './StaffSchedule/StaffSchedule';

const Dashboard = () => {
	const dispatch = useDispatch();
	useEffect(() => {
		dispatch(fetchDoctors());
		dispatch(fetchAppointments());
		dispatch(fetchDoctorShifts());
		dispatch(fetchSettings());
		dispatch(fetchSpecializations());
	}, []);
	return (
		<div className='pt-0 flex flex-col h-full bg-lightBgColor text-lightColor'>
			<StatsCards/>
			<TodaysAppointmentsTable/>
			<StaffSchedule/>
		</div>
	);
};

export default Dashboard;