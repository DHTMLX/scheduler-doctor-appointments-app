import React from 'react';

const AppointmentCard = ({ title, number, icon, bgColor, color }) => {
  return (
    <div
      className="flex items-center justify-start shadow-md rounded-lg p-4 m-4 w-64 gap-[20px] max-sm:p-2 max-sm:m-2 max-sm:gap-[10px] bg-componentColor text-textColor"
    >
      <div
        className={`flex-shrink-0 w-14 h-14 rounded-lg`}
        style={{ backgroundColor: `${bgColor}`, color: `${color}` }}
      >
        {icon}
      </div>
      <div className="ml-4 max-sm:flex max-sm:items-center max-sm:gap-[5px] max-sm:ml-0 text-textColor" >
        <h2 className="md:text-md max-sm:text-sm lg:text-lg font-semibold bg-componentColor">{title}</h2>
        <p className="md:text-lg lg:text-3xl font-bold">{number}</p>
      </div>
    </div>
  );
};

export default AppointmentCard;