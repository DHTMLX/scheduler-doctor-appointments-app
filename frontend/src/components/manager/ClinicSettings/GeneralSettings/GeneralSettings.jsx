import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
	updateSetting,
	updateSettingsInDB,
	fetchSettings
} from '../../../../features/settingsSlice';
import { fetchClinicShifts } from '../../../../features/clinicShiftSlice';
import { debounce } from '../../../../utils/helpers';
import DayOffComp from './DayOffComp/DayOffComp';

const GeneralSettings = () => {
	const dispatch = useDispatch();
	const settings = useSelector((state) => state.settings.settings);
	const { clinicShifts } = useSelector((state) => state.clinicShifts);
	const [selectedId, setSelectedId] = useState(1); // default one clinic
	const [openTime, setOpenTime] = useState('');
	const [closeTime, setCloseTime] = useState('');
	const [clinicName, setClinicName] = useState('');
	const [timeFormat, setTimeFormat] = useState(null);
	const [appointmentTime, setAppointmentTime] = useState('');

	useEffect(() => {
		dispatch(fetchSettings());
		dispatch(fetchClinicShifts());
	}, [dispatch]);
	// Set the settings values when settings are fetched
	useEffect(() => {
		if (settings && settings.length > 0) {
			setClinicName(getSelectedSetting(selectedId).name);
			setOpenTime(getSelectedSetting(selectedId).open_time);
			setCloseTime(getSelectedSetting(selectedId).close_time);
			setAppointmentTime(getSelectedSetting(selectedId).appointment_time);
			getSelectedSetting(selectedId).time_format == 12 ? setTimeFormat(true) : setTimeFormat(false);
		}
	}, [settings, clinicShifts]);

	const getSelectedSetting = (selectedId) => {
		if (settings.length > 0) {
			return settings.find(setting => setting.id == selectedId);
		}
	}

	// array for hour options in select
	const timeOptions = Array.from({ length: 25 }, (_, i) => i);
	// array for minute options in select
	const minutesOptions = [];
  for (let i = 0; i <= 60; i += 5) {
    minutesOptions.push(i);
  }

	// handle updating of settings in store and db
	const handleUpdateSetting = (prop, value) =>{
		dispatch(updateSetting({ ...getSelectedSetting(selectedId), [prop]: value }));
		dispatch(updateSettingsInDB({ ...getSelectedSetting(selectedId), [prop]: value }));
		dispatch(fetchClinicShifts());
	}

	// handle input changing name logic
	const updateClinicName = useCallback((newName) => {
		handleUpdateSetting("name", newName);
	}, [dispatch, settings, selectedId]); // Memoize based on dependencies

	const debouncedUpdateClinicName = useCallback(debounce(updateClinicName, 500), [updateClinicName]);

	const handleInputChange = (e) => {
		const newName = e.target.value;
		setClinicName(newName);
		debouncedUpdateClinicName(newName);
	};
	// handle open time change
	const handleOpenTimeChange = (event) => {
		const newOpenTime = event.target.value;
		setOpenTime(newOpenTime);
		handleUpdateSetting("open_time", Number(newOpenTime));
	};

	// handle close time change
	const handleCloseTimeChange = (event) => {
		const newCloseTime = event.target.value;
		setCloseTime(newCloseTime);
		handleUpdateSetting("close_time", Number(newCloseTime));
	};

	// handle time format change
	const toggleTimeFormat = () => {
		setTimeFormat(!timeFormat);
		handleUpdateSetting("time_format", timeFormat ? 24 : 12);
	}

	// handle appointment time change
	const handleAppointmentTimeChange = (event) => {
		const newAppointmentTime = event.target.value;
		setAppointmentTime(newAppointmentTime);
		handleUpdateSetting("appointment_time", Number(newAppointmentTime));
	}

	return (
		<div className="bg-componentColor text-textColor rounded-lg p-4 w-full flex flex-col gap-4">
		  <div className="text-xl font-semibold mb-2">
			<p>General Settings</p>
		  </div>
	  
		  {/* Clinic Name */}
		  <div className="flex flex-col md:flex-row md:items-center gap-2">
			<label className="md:w-[120px] font-medium text-right pr-4">Clinic Name:</label>
			<input
			  type="text"
			  value={clinicName}
			  onChange={handleInputChange}
			  placeholder="Enter clinic name"
			  className="w-full md:w-1/3 border px-2 py-1 rounded-lg focus:outline-buttonColor bg-componentColor"
			/>
		  </div>
	  
		  {/* Clinic Hours */}
		  <div className="flex flex-col md:flex-row md:items-center gap-2">
			<label className="md:w-[120px] font-medium text-right pr-4">Clinic Hours:</label>
			<div className="flex gap-4 w-full md:w-1/3">
			  <select
				id="time-select-1"
				value={openTime}
				disabled={!selectedId}
				onChange={handleOpenTimeChange}
				className="flex-1 bg-componentColor border border-gray-300 text-textColor rounded-lg focus:outline-buttonColor py-1 px-2 hover:cursor-pointer"
			  >
				{timeOptions.map((hour, index) => (
				  <option key={index} value={hour}>{hour}:00</option>
				))}
			  </select>
			  <select
				id="time-select-2"
				value={closeTime}
				disabled={!selectedId}
				onChange={handleCloseTimeChange}
				className="flex-1 bg-componentColor border border-gray-300 text-textColor rounded-lg focus:outline-buttonColor py-1 px-2 hover:cursor-pointer"
			  >
				{timeOptions.map((hour, index) => (
				  <option key={index} value={hour}>{hour}:00</option>
				))}
			  </select>
			</div>
		  </div>
	  
		  {/* Time Format */}
		  <div className="flex flex-col md:flex-row md:items-center gap-2">
			<label className="md:w-[120px] font-medium text-right pr-4">Time Format:</label>
			<div className="flex items-center gap-3 md:w-1/3">
			  <span>12</span>
			  <button
				onClick={toggleTimeFormat}
				className="relative inline-block w-12 h-6 bg-gray-300 rounded-full transition-all"
				role="switch"
			  >
				<span
				  className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-300 ${!timeFormat ? 'translate-x-6' : ''}`}
				></span>
			  </button>
			  <span>24</span>
			</div>
		  </div>
	  
			{/* Clinic Hours */}
			<div className="flex flex-col md:flex-row md:items-center gap-2">
				<label className="md:w-[120px] font-medium text-right pr-4">Appointment Time:</label>
				<div className="flex gap-4 w-full md:w-1/3">
					<select
						value={appointmentTime}
						onChange={handleAppointmentTimeChange}
						className="md:w-[60px] bg-componentColor border border-gray-300 text-textColor rounded-lg focus:outline-buttonColor py-1 px-2 hover:cursor-pointer"
					>
						{minutesOptions.map(minute => (
							<option key={minute} value={minute}>
								{minute < 10 ? `0${minute}` : minute}
							</option>
						))}
					</select>
				<label className="font-medium pl-2">minutes</label>
				</div>
		  </div>

		  {/* Days Off Component */}
		  <DayOffComp />
		</div>
	  );
};

export default GeneralSettings;