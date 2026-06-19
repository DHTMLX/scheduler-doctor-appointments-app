"use strict";

module.exports = {
	up: async (queryInterface, Sequelize) => {
		await queryInterface.createTable("doctor_shifts", {
			id: {
				type: Sequelize.INTEGER,
				primaryKey: true,
				autoIncrement: true,
			},
			doctor_id: {
				type: Sequelize.INTEGER,
				references: {
					model: "doctors",
					key: "id",
				},
				onDelete: "SET NULL",
			},
			duration: {
				type: Sequelize.INTEGER,
				allowNull: true,
			},
			deleted: {
				type: Sequelize.BOOLEAN,
				allowNull: true,
				defaultValue: null,
			},
			rrule: {
				type: Sequelize.STRING,
				allowNull: true,
			},
			recurring_event_id: {
				type: Sequelize.INTEGER,
				allowNull: true,
				defaultValue: null,
			},
			original_start: {
				type: Sequelize.DATE,
				allowNull: true,
			},
			shift_start: {
				type: Sequelize.DATE,
				allowNull: false,
			},
			shift_end: {
				type: Sequelize.DATE,
				allowNull: false,
			},
			type: {
				type: Sequelize.ENUM("working", "vacation", "dayOff"),
				allowNull: false,
			},
			createdAt: {
				type: Sequelize.DATE,
				defaultValue: Sequelize.NOW,
			},
			updatedAt: {
				type: Sequelize.DATE,
				defaultValue: Sequelize.NOW,
			},
		});
	},

	down: async (queryInterface, Sequelize) => {
		await queryInterface.dropTable("doctor_shifts");
	},
};
