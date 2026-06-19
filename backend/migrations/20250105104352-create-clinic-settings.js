'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {

    await queryInterface.createTable('clinic_settings', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name:{
        type: Sequelize.STRING,
        allowNull: false,
      },
      open_time: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      close_time: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      time_format: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      appointment_time: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      weekend_days: {
        type: Sequelize.JSONB, // Using JSONB for PostgreSQL
        allowNull: true,
      },
      other_options: {
        type: Sequelize.JSONB,
        allowNull: true,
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
    await queryInterface.dropTable('clinic_settings');
  }
};