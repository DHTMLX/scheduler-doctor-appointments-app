import { useEffect, forwardRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDoctors } from '../../features/doctorSlice';
import { fetchAppointments } from '../../features/appointmentSlice';
import { fetchDoctorShifts } from '../../features/doctorShiftSlice';
import { fetchSettings } from '../../features/settingsSlice';
import { fetchSpecializations } from '../../features/specializationsSlice';
import { fetchClinicShifts } from '../../features/clinicShiftSlice';
import Sidebar from '../../components/Sidebar/Sidebar';
import MainContent from '../../components/MainContentComp/MainContentComp';
import { RiCalendarScheduleFill } from 'react-icons/ri';
import * as FaIcons from 'react-icons/fa';

const ClientDashboard = forwardRef((props, ref) => {
  const dispatch = useDispatch();
  const isOpen = useSelector(state => state.sidebar.isOpen);

  useEffect(() => {
    dispatch(fetchDoctors());
    dispatch(fetchAppointments());
    dispatch(fetchDoctorShifts());
    dispatch(fetchSettings());
    dispatch(fetchSpecializations());
    dispatch(fetchClinicShifts());
  }, [dispatch]);

  const ClientSidebarData = [
    {
      id: 1,
      title: 'New Appointment',
      path: '/client/new-appointment',
      icon: (
        <FaIcons.FaClipboardList className="h-5 w-5 group-hover:fill-white" />
      ),
    },
    {
      id: 2,
      title: 'My Appointments',
      path: '/client/my-appointments',
      icon: (
        <RiCalendarScheduleFill className="h-5 w-5 group-hover:fill-white" />
      ),
    },
    {
      id: 3,
      title: 'Past Appointments',
      path: '/client/past-appointments',
      icon: <FaIcons.FaUserTie className="h-5 w-5 group-hover:fill-white" />,
    },
    {
      id: 4,
      title: 'My Profile',
      path: '/client/my-profile',
      icon: (
        <FaIcons.FaRegUserCircle className="h-5 w-5 group-hover:fill-white" />
      ),
    },
  ];

  return (
    <div
      className={`${
        isOpen
          ? 'grid-cols-[250px,_1fr] max-sm:grid-cols-1'
          : 'grid-cols-[64px,_1fr]'
      } grid h-full items-start transition-all duration-300`}
    >
      <Sidebar sidebarData={ClientSidebarData} />
      <MainContent ref={ref} />
    </div>
  );
});

export default ClientDashboard;
