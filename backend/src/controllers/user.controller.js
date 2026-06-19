const User = require('../../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sequelize = require('../../config/connection');
const Appointment = require('../../models/appointment');
const { Op } = require('sequelize');

exports.create = async (req, res) => {
  try {
    const { password, date_of_birth, ...rest } = req.body;

    if (date_of_birth && new Date(date_of_birth) >= new Date()) {
      return res
        .status(400)
        .json({ message: 'Date of birth must be in the past' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      ...rest,
      password: hashedPassword,
      date_of_birth,
    });
    const { password: userPassword, ...data } = user.dataValues;
    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.findAll = async (req, res) => {
  try {
    const users = await User.findAll();
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.findUserByEmailAndPassword = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.scope('defaultScope', 'withPassword').findOne({
      where: { email },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    // Compare the provided password with the stored hash
    const isMatch = await bcrypt.compare(
      String(password),
      user.dataValues.password
    );
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid password' });
    }
    // Generate a JWT token for the user if password is correct
    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET || 'devSecret',
      {
        expiresIn: process.env.JWT_EXPIRES_IN || '1h',
      }
    );
    // Never return the password hash to the client.
    const { password: _hashedPassword, ...safeUser } = user.dataValues;
    res
      .status(200)
      .json({ message: 'Login successful', user: safeUser, token });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.findUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteUserById = async (req, res) => {
  const userId = req.params.id;
  const demoUserPassword = 'clientpassword';
  const demoUserEmail = 'client@example.com';
  const t = await sequelize.transaction();

  try {
    const user = await User.scope('defaultScope', 'withPassword').findByPk(
      userId,
      {
        transaction: t,
      }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Prevent deleting a demo user
    const isDemoUserPassword = await bcrypt.compare(
      String(demoUserPassword),
      user.dataValues.password
    );
    if (user.email === demoUserEmail && isDemoUserPassword) {
      await t.rollback();
      return res.status(403).json({ message: 'Demo user cannot be deleted.' });
    } else {
      let deletedClient = await User.findOne({
        where: { is_deleted: true },
        transaction: t,
      });
      if (!deletedClient) {
        deletedClient = await User.create(
          {
            first_name: 'Deleted',
            last_name: 'Client',
            phone_number: '+375245896110',
            email: null,
            password: bcrypt.hashSync('deleted-service', 10),
            role: 'client',
            is_deleted: true,
          },
          { transaction: t }
        );
      }

      const now = new Date();

      await Appointment.update(
        { user_id: deletedClient.id },
        {
          where: {
            user_id: userId,
            start_datetime: { [Op.lt]: now },
          },
          transaction: t,
        }
      );

      await Appointment.destroy({
        where: {
          user_id: userId,
          start_datetime: { [Op.gte]: now },
        },
        transaction: t,
      });

      await User.destroy({ where: { id: userId }, transaction: t });
      await t.commit();

      res.status(200).json({ action: 'deleted' });
    }
  } catch (error) {
    console.error('Error deleting a user:', error);
    await t.rollback();
    res.status(500).json({ message: error.message });
  }
};
