'use strict';
const bcrypt = require('bcryptjs'); // Import bcrypt for password hashing

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert(
      'users',
      [
        {
          first_name: 'John',
          last_name: 'Doe',
          phone_number: '+12345678901',
          email: 'client@example.com',
          date_of_birth: '1990-01-01',
          password: bcrypt.hashSync('clientpassword', 10), // hash the password
          role: 'client',
          is_deleted: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          first_name: 'Jane',
          last_name: 'Smith',
          phone_number: '+10987654321',
          email: 'manager@example.com',
          date_of_birth: '1990-03-10',
          password: bcrypt.hashSync('managerpassword', 10), // hash the password
          role: 'manager',
          is_deleted: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          first_name: 'Deleted',
          last_name: 'Client',
          phone_number: '+375245896110',
          email: null,
          date_of_birth: '1990-04-15',
          password: bcrypt.hashSync('deleted-service', 10),
          role: 'client',
          is_deleted: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      {}
    );
  },

  down: async (queryInterface, Sequelize) => {
    // Delete the users if rolling back
    await queryInterface.bulkDelete('users', null, {});
  },
};
