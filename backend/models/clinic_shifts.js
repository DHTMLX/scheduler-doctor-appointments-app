const { DataTypes } = require("sequelize");
const sequelize = require("../config/connection");
const ClinicSettings = require("./clinic_settings");

const ClinicShift = sequelize.define(
	"doctor_shifts",
	{
		id: {
			type: DataTypes.INTEGER,
			primaryKey: true,
			autoIncrement: true,
		},
		clinic_id: {
			type: DataTypes.INTEGER,
			references: {
				model: ClinicSettings,
				key: "id",
			},
			onDelete: "SET NULL",
		},
		duration: {
			type: DataTypes.INTEGER,
			allowNull: true,
		},
		start_date: {
			type: DataTypes.DATE,
			allowNull: false,
		},
		end_date: {
			type: DataTypes.DATE,
			allowNull: false,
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
		status: {
      type: DataTypes.ENUM('working', 'holiday', 'dayOff'),
      allowNull: false,
    },
	},
	{
		tableName: "clinic_shifts",
	}
);

module.exports = ClinicShift;