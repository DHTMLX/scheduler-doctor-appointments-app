import { useDispatch, useSelector } from 'react-redux';
import { fetchClinicShifts } from "../../../../../features/clinicShiftSlice";
import { updateSetting, updateSettingsInDB, } from '../../../../../features/settingsSlice';

const DayOffComponent = () => {
	const dispatch = useDispatch();
	const settings = useSelector((state) => state.settings.settings);
	const daysOfWeek = [
		{ label: 'SU', value: 0 },
		{ label: 'MO', value: 1 },
		{ label: 'TU', value: 2 },
		{ label: 'WE', value: 3 },
		{ label: 'TH', value: 4 },
		{ label: 'FR', value: 5 },
		{ label: 'SA', value: 6 }
	];

	// Handle updating of settings in store and db
	const handleUpdateSetting = (prop, value) => {
		dispatch(updateSetting({ ...settings[0], [prop]: value }));
		dispatch(updateSettingsInDB({ ...settings[0], [prop]: value }));
		dispatch(fetchClinicShifts());
	};

	// Handle checkbox change
	const handleCheckboxChange = (value) => {
		const newDaysOff = settings[0].weekend_days.includes(value)
			? settings[0].weekend_days.filter(day => day !== value) // Remove if already selected
			: [...settings[0].weekend_days, value]; // Add if not selected
		handleUpdateSetting("weekend_days", newDaysOff);
	};

	return (
		<div className='flex items-center gap-2 max-sm:items-start max-sm:flex-col'>
			<p className="md:w-[120px] font-medium text-right pr-4">Days Off:</p>
			<div className='flex gap-2 max-sm:gap-1'>
				{settings && settings[0] && settings[0].weekend_days ? (
					daysOfWeek.map(day => (
						<label key={day.value} className='cursor-pointer'>
							<input
								type="checkbox"
								checked={settings[0].weekend_days.includes(day.value)}
								onChange={() => handleCheckboxChange(day.value)}
								className='hidden'
							/>
							<p
								className={`${settings[0].weekend_days.includes(day.value) ? 'bg-buttonColor text-white border-buttonColor' : 'bg-componentColor text-textColor'} border transition-all duration-300 rounded-[6px] md:px-2 sm:px-1 sm:py-1 max-sm:p-1`}
							>
								{day.label}
							</p>
						</label>
					))
				)
					:
					null}
			</div>
		</div>
	);
};

export default DayOffComponent;