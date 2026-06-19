"use strict";

module.exports = {
	up: async (queryInterface, Sequelize) => {
		await queryInterface.bulkInsert("doctor_shifts", [
			{
				doctor_id: 1,
				duration: 60*60*12,
				deleted: null,
				rrule: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",
				recurring_event_id: null,
				original_start: null,
				shift_start: new Date("2025-01-01T08:00:00Z"),
				shift_end: new Date("9999-01-01T10:00:00Z"),
				type: "working",
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				doctor_id: 2,
				duration: 32400,
				deleted: null,
				rrule: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",
				recurring_event_id: null,
				original_start: null,
				shift_start: new Date("2025-01-01T08:00:00Z"),
				shift_end: new Date("9999-01-01T09:00:00Z"),
				type: "working",
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				doctor_id: 3,
				duration: 32400,
				deleted: null,
				rrule: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",
				recurring_event_id: null,
				original_start: null,
				shift_start: new Date("2025-01-01T08:00:00Z"),
				shift_end: new Date("9999-01-01T09:00:00Z"),
				type: "working",
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				doctor_id: 4,
				duration: 32400,
				deleted: null,
				rrule: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",
				recurring_event_id: null,
				original_start: null,
				shift_start: new Date("2025-01-01T08:00:00Z"),
				shift_end: new Date("9999-01-01T09:00:00Z"),
				type: "working",
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				doctor_id: 5,
				duration: 32400,
				deleted: null,
				rrule: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",
				recurring_event_id: null,
				original_start: null,
				shift_start: new Date("2025-01-01T08:00:00Z"),
				shift_end: new Date("9999-01-01T09:00:00Z"),
				type: "working",
				createdAt: new Date(),
				updatedAt: new Date(),
			},
		]);
	},

	down: async (queryInterface, Sequelize) => {
		await queryInterface.bulkDelete("doctor_shifts", null, {});
	},
};
