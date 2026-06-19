import React from 'react';

const DoctorCard = ({ avatar, name, specialization, availableTime, clients }) => {
	return (
		<div className="flex-0 min-w-[240px] max-w-[280px] border rounded-lg p-4 flex flex-col items-start justify-start md:text-md max-sm:text-sm bg-componentColor text-textColor">
			<div className="flex items-center gap-[10px]">
				<img src={avatar} alt={`${name}'s avatar`} className="w-14 h-14 rounded-full" />
				<div className="flex flex-col items-start text-textColor">
					<p className="text-l font-semibold">{name}</p>
					<p className="text-sm">{specialization}</p>
				</div>
			</div>
				<div className="flex items-center w-full gap-1 text-sm">
					<p className="mt-2">Available: </p>
					<p className="mt-2 font-semibold">{availableTime}</p>
				</div>
				<div className="flex items-center w-full gap-1 text-sm">
					<p>Appointments Today: </p>
					<p className="font-semibold">{clients}</p>
				</div>
		</div>
	);
};

export default DoctorCard;