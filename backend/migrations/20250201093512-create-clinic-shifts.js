'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('clinic_shifts', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      clinic_id: {
        type: Sequelize.INTEGER
      },
      duration: {
        type: Sequelize.INTEGER
      },
      start_date: {
        type: Sequelize.DATE
      },
      end_date: {
        type: Sequelize.DATE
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
      status: {
        type: Sequelize.ENUM('working', 'holiday', 'dayOff'),
        allowNull: false,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('clinic_shifts');
  }
};