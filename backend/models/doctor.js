const { DataTypes } = require("sequelize");
const sequelize = require("../config/connection");
const Specialization = require("./specialization");

const Doctor = sequelize.define(
	"doctor",
	{
		id: {
			type: DataTypes.INTEGER,
			primaryKey: true,
			autoIncrement: true,
		},
		first_name: {
			type: DataTypes.STRING,
			allowNull: false,
		},
		last_name: {
			type: DataTypes.STRING,
			allowNull: false,
		},
		specialization_id: {
			type: DataTypes.INTEGER,
			references: {
				model: Specialization,
				key: "id",
			},
		},
	},
	{
		tableName: "doctors",
	}
);

module.exports = Doctor;
