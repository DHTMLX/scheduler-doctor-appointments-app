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
import { BsFillPeopleFill } from 'react-icons/bs';
import { FaUserTie } from 'react-icons/fa';
import { MdOutlineSettings } from 'react-icons/md';
import * as FaIcons from 'react-icons/fa';

const ManagerDashboard = forwardRef((props, ref) => {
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

  const ManagerSidebarData = [
    {
      id: 4,
      title: 'Dashboard',
      path: '/manager/dashboard',
      icon: (
        <FaIcons.FaClipboardList className="h-5 w-5 group-hover:fill-white" />
      ),
    },
    {
      id: 5,
      title: 'Bookings',
      path: '/manager/bookings',
      icon: (
        <RiCalendarScheduleFill className="h-5 w-5 group-hover:fill-white" />
      ),
    },
    {
      id: 6,
      title: 'Employee Scheduler',
      path: '/manager/employee-scheduler',
      icon: <FaUserTie className="h-5 w-5 group-hover:fill-white" />,
    },
    {
      id: 7,
      title: 'Clinic Settings',
      path: '/manager/settings',
      icon: <MdOutlineSettings className="h-5 w-5 group-hover:fill-white" />,
    },
    {
      id: 8,
      title: 'Clients',
      path: '/manager/clients',
      icon: <BsFillPeopleFill className="h-5 w-5 group-hover:fill-white" />,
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
      <Sidebar sidebarData={ManagerSidebarData} />
      <MainContent ref={ref} />
    </div>
  );
});

export default ManagerDashboard;
