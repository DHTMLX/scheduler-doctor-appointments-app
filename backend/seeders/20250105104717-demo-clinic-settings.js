"use strict";

module.exports = {
	up: async (queryInterface, Sequelize) => {
		await queryInterface.bulkInsert("clinic_settings", [
			{
				open_time: 8,
				close_time: 20,
				name: "DHX Clinic",
				time_format: 12,
				appointment_time: 60,
				weekend_days: JSON.stringify([6, 0]),
				other_options: null,
				createdAt: new Date(),
				updatedAt: new Date(),
			}
		]);
	},

	down: async (queryInterface, Sequelize) => {
		await queryInterface.bulkDelete("clinic_settings", null, {});
	},
};
