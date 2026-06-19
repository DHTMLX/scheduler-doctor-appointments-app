import React, { useRef, useEffect, useState } from 'react';
import "./Minicalendar.css";

const Minicalendar = ({ scheduler }) => {
	function initializeCalendar(scheduler) {
		if (document.querySelector(".dhx_mini_calendar")) {
			document.querySelector(".dhx_mini_calendar").remove();
		}
		scheduler.renderCalendar({
			container: "miniCalendar",
			date: scheduler.getState().date,
			navigation: true,
			handler: function (date, calendar) {
				scheduler.setCurrentView(date, "week_unit");
			}
		});
	}
	useEffect(() => {
		initializeCalendar(scheduler);
	}, [scheduler])

	return (
		<div
			id='miniCalendar'
			className='w-[250px] mr-4 max-sm:mr-0'
		>
		</div>
	);
};

export default Minicalendar;