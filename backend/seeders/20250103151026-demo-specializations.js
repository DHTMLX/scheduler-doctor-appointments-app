"use strict";

module.exports = {
	up: async (queryInterface, Sequelize) => {
		await queryInterface.bulkInsert(
			"specializations",
			[
				{ name: "Cardiology" },
				{ name: "Dermatology" },
				{ name: "Pediatrics" },
				{ name: "Orthopedics" },
			],
			{}
		);

		const specializations = await queryInterface.sequelize.query(
			"SELECT id FROM specializations;",
			{ type: queryInterface.sequelize.QueryTypes.SELECT }
		);

		await queryInterface.bulkInsert(
			"doctors",
			[
				{
					first_name: "Jane",
					last_name: "Kelly",
					specialization_id: specializations[0].id,
					createdAt: new Date(),
					updatedAt: new Date(),
				},
				{
					first_name: "Jeff",
					last_name: "Herbert",
					specialization_id: specializations[3].id,
					createdAt: new Date(),
					updatedAt: new Date(),
				},
				{
					first_name: "Emily",
					last_name: "Thompson",
					specialization_id: specializations[0].id,
					createdAt: new Date(),
					updatedAt: new Date(),
				},
				{
					first_name: "Jack",
					last_name: "Brad",
					specialization_id: specializations[2].id,
					createdAt: new Date(),
					updatedAt: new Date(),
				},
				{
					first_name: "Michael",
					last_name: "White",
					specialization_id: specializations[1].id,
					createdAt: new Date(),
					updatedAt: new Date(),
				},
			],
			{}
		);
	},

	down: async (queryInterface, Sequelize) => {
		await queryInterface.bulkDelete("doctors", null, {});
		await queryInterface.bulkDelete("specializations", null, {});
	},
};
