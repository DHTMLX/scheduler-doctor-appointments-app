module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('appointments', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      user_id: {
        type: Sequelize.INTEGER,
        references: {
          model: 'users', // references Users table
          key: 'id',
        },
        onDelete: 'NO ACTION',
      },
      doctor_id: {
        type: Sequelize.INTEGER,
        references: {
          model: 'doctors', // references Doctors table
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      start_datetime: {
        type: Sequelize.DATE, // Use DATE for timestamp
        allowNull: false,
      },
      end_datetime: {
        type: Sequelize.DATE, // Use DATE for timestamp
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM('scheduled', 'completed', 'canceled'),
        allowNull: false,
      },
      notes: {
        type: Sequelize.TEXT,
      },
      contact_info: {
        type: Sequelize.TEXT,
      },
      name: {
        type: Sequelize.TEXT,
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

  down: async queryInterface => {
    await queryInterface.dropTable('appointments');
  },
};
