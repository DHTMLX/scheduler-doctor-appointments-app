
import { forwardRef } from 'react';
import { FaPlus } from "react-icons/fa6";
import { useLocation } from "react-router-dom";
const Topbar = forwardRef((props, ref) => {
	const location = useLocation();
	const handleAddEvent = () => {
		if (ref.current) {
			ref.current.addEventNow(); // Call addEventNow method on the scheduler instance
		}
	};
	return (
			<nav className={location.pathname === '/manager/bookings' || location.pathname === '/manager/settings' ? "flex z-10 bg-bgColor text-textColor px-6 pt-4 sm:py-0" : "hidden"}>
				{location.pathname === '/manager/bookings' ?
					<div className='w-full flex items-center justify-between max-sm:justify-center'>
						<div className='flex flex-col items-start'>
							<p className='lg:text-xl font-bold sm:text-md max-sm:hidden'>Appointment Management</p>
							<p className='lg:font-sembold sm:text-sm max-sm:hidden'>Manage and schedule appointments</p>
						</div>
						<div>
							<button
								id='newAppBtn'
								className='flex items-center gap-2 bg-buttonColor text-white rounded-lg lg:font-semibold py-2 px-4 sm:font-normal sm:text-sm'
								onClick={handleAddEvent}
							>
								<FaPlus className='w-4 h-4' />New Appointment
							</button>
						</div>
					</div>
					: null}
				{location.pathname === '/manager/settings' ?
					<div className='w-full flex items-center justify-between max-sm:justify-center'>
						<div className='flex flex-col items-start'>
							<p className='lg:text-2xl font-semibold sm:text-md max-sm:hidden'>Global Settings</p>
						</div>
						<div>
						</div>
					</div>
					: null}
			</nav>
	);
})
export default Topbar;
