const { DataTypes } = require("sequelize");
const sequelize = require("../config/connection");
const Doctor = require("./doctor");

const DoctorShift = sequelize.define(
	"doctor_shifts",
	{
		id: {
			type: DataTypes.INTEGER,
			primaryKey: true,
			autoIncrement: true,
		},
		doctor_id: {
			type: DataTypes.INTEGER,
			references: {
				model: Doctor,
				key: "id",
			},
			onDelete: "SET NULL",
		},
		duration: {
			type: DataTypes.INTEGER,
			allowNull: true,
		},
		deleted: {
			type: DataTypes.BOOLEAN,
			allowNull: true,
			defaultValue: null,
		},
		rrule: {
			type: DataTypes.STRING,
			allowNull: true,
		},
		recurring_event_id: {
			type: DataTypes.INTEGER,
			allowNull: true,
			defaultValue: null,
		},
		original_start: {
			type: DataTypes.DATE,
			allowNull: true,
		},
		shift_start: {
			type: DataTypes.DATE,
			allowNull: false,
		},
		shift_end: {
			type: DataTypes.DATE,
			allowNull: false,
		},
		type: {
			type: DataTypes.ENUM("working", "vacation", "dayOff"),
			allowNull: false,
		},
	},
	{
		tableName: "doctor_shifts",
	}
);

module.exports = DoctorShift;
