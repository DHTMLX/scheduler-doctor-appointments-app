const { DataTypes } = require('sequelize');
const sequelize = require('../config/connection');

const User = sequelize.define(
  'user',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    first_name: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    last_name: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    phone_number: {
      type: DataTypes.TEXT,
      allowNull: false,
      unique: true,
      set(value) {
        const { parsePhoneNumberFromString } = require('libphonenumber-js');
        const phoneNumber = parsePhoneNumberFromString(value);
        if (!phoneNumber || !phoneNumber.isValid()) {
          throw new Error(
            'Invalid phone number. A phone number should be in E.164 format.'
          );
        }
        this.setDataValue('phone_number', phoneNumber.number); // E.164
      },
    },
    date_of_birth: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    address: {
      type: DataTypes.TEXT,
    },
    is_deleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    email: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: true,
      set(value) {
        this.setDataValue('email', value === '' ? null : value);
      },
    },
    password: {
      type: DataTypes.STRING,
    },
    role: {
      type: DataTypes.ENUM('client', 'manager'),
      allowNull: false,
    },
  },
  {
    tableName: 'users',
    defaultScope: {
      attributes: { exclude: ['password'] },
      where: {
        is_deleted: false,
      },
    },
    scopes: {
      deleted: {
        where: { is_deleted: true },
      },
      notDeleted: {
        where: {
          is_deleted: false,
        },
      },
      withPassword: {
        attributes: {
          include: ['password'],
        },
      },
      onlyClients: {
        where: { role: 'client' },
      },
      onlyManagers: {
        where: { role: 'manager' },
      },
      clientSafe: {
        attributes: [
          'id',
          'first_name',
          'last_name',
          'email',
          'phone_number',
          'address',
          'date_of_birth',
        ],
        where: { role: 'client', is_deleted: false },
      },
    },
  }
);

module.exports = User;
