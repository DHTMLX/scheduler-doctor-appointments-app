const { DataTypes } = require("sequelize");
const sequelize = require("../config/connection");

const Specialization = sequelize.define(
	"specialization",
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
	},
	{
		tableName: "specializations",
	}
);

module.exports = Specialization;
