const { DataTypes } = require('sequelize');
const sequelize = require('../config/connection');
const User = require('./user');
const Doctor = require('./doctor');

const Appointment = sequelize.define(
  'appointment',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      references: {
        model: User,
        key: 'id',
      },
      onDelete: 'NO ACTION',
    },
    doctor_id: {
      type: DataTypes.INTEGER,
      references: {
        model: Doctor,
        key: 'id',
      },
      onDelete: 'SET NULL',
    },
    start_datetime: {
      type: DataTypes.DATE, // Use DATE for timestamp
      allowNull: false,
    },
    end_datetime: {
      type: DataTypes.DATE, // Use DATE for timestamp
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('scheduled', 'completed', 'canceled'),
      allowNull: false,
    },
    notes: {
      type: DataTypes.TEXT,
    },
    contact_info: {
      type: DataTypes.TEXT,
    },
    name: {
      type: DataTypes.TEXT,
    },
  },
  {
    tableName: 'appointments',
  }
);

module.exports = Appointment;
