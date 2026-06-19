import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSettings } from '../../../../features/settingsSlice';
import { fetchClinicShifts } from '../../../../features/clinicShiftSlice';
import { fetchAppointments } from '../../../../features/appointmentSlice';

const FilterComponent = ({ onFilterChange }) => {
	const dispatch = useDispatch();
	const [selectedDoctor, setSelectedDoctor] = useState('all');
	const [selectedSpecialization, setSelectedSpecialization] = useState('all');
	const { doctors } = useSelector((state) => state.doctors);
	const { specializations } = useSelector((state) => state.specializations);

	const handleDoctorChange = (e) => {
		const value = e.target.value;
		setSelectedDoctor(value);
		dispatch(fetchSettings());
		dispatch(fetchClinicShifts());
		dispatch(fetchAppointments());
		onFilterChange(value, selectedSpecialization); // Send updated filter to parent
	};

	const handleSpecializationChange = (e) => {
		const value = e.target.value;
		setSelectedSpecialization(value);
		dispatch(fetchSettings());
		dispatch(fetchClinicShifts());
		dispatch(fetchAppointments());
		onFilterChange(selectedDoctor, value); // Send updated filter to parent
	};

	return (
		<div className='flex flex-col items-start justify-center mr-4 my-4 p-4 bg-componentColor text-textColor rounded-md shadow-md max-sm:mr-0' >
			<p className='font-semibold'>Filters</p>
			<p>Doctors:</p>
			<select
				value={selectedDoctor}
				onChange={handleDoctorChange}
				className='bg-componentColor border border-gray-300 text-textColor rounded-lg focus:ring-blue-500 focus:border-blue-500 w-full py-1 px-2 mt-2'
			>
				<option value='all'>All Doctors</option>
				{doctors.map(doctor => (
					<option key={doctor.id} value={doctor.id}>{`Dr. ${doctor.first_name} ${doctor.last_name}`}</option>
				))}
			</select>
			<p className='mt-2'>Specializations:</p>
			<select
				value={selectedSpecialization}
				onChange={handleSpecializationChange}
				className='bg-componentColor border border-gray-300 text-textColor rounded-lg focus:ring-blue-500 focus:border-blue-500 w-full py-1 px-2 mt-2'
			>
				<option value='all'>All Specializations</option>
				{specializations.map(spec => (
					<option key={spec.id} value={spec.id}>{spec.name}</option>
				))}
			</select>
		</div>
	);
};

export default FilterComponent;