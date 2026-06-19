const { DataTypes } = require("sequelize");
const sequelize = require("../config/connection");

const ClinicSettings = sequelize.define(
	"clinic_settings",
	{
		id: {
			type: DataTypes.INTEGER,
			primaryKey: true,
			autoIncrement: true,
		},
		name: {
			type: DataTypes.STRING,
			allowNull: false,
		},
		open_time: {
			type: DataTypes.INTEGER,
			allowNull: false,
		},
		close_time: {
			type: DataTypes.INTEGER,
			allowNull: false,
		},
		time_format: {
			type: DataTypes.INTEGER,
			allowNull: false,
		},
		appointment_time: {
			type: DataTypes.INTEGER,
			allowNull: false,
		},
		weekend_days: {
			type: DataTypes.JSONB, // Using JSONB for PostgreSQL
			allowNull: true,
		},
		other_options: {
			type: DataTypes.JSONB,
			allowNull: true,
		},
	},
	{
		tableName: "clinic_settings",
	}
);

module.exports = ClinicSettings;
