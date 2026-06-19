const { Op } = require('sequelize');
const User = require('../../models/user');
const bcrypt = require('bcryptjs');
const sequelize = require('../../config/connection');
const Appointment = require('../../models/appointment');

const demoClientEmail = 'client@example.com';
const demoClientPassword = 'clientpassword';

exports.findAll = async (req, res) => {
  try {
    const { query, page = 1, page_size = 10 } = req.query;
    const where = {};

    if (query) {
      const terms = query
        .split(' ')
        .map(t => t.trim())
        .filter(Boolean);
      where[Op.and] = terms.map(term => ({
        [Op.or]: [
          { first_name: { [Op.iLike]: `%${term}%` } },
          { last_name: { [Op.iLike]: `%${term}%` } },
          { phone_number: { [Op.iLike]: `%${term}%` } },
        ],
      }));
    }

    const offset = (page - 1) * page_size;

    const { rows, count } = await User.scope('clientSafe').findAndCountAll({
      where,
      offset,
      limit: +page_size,
    });

    res.status(200).json({
      clients: rows,
      total: count,
      page: +page,
      page_size,
    });
  } catch (error) {
    res.status(500).json({ message: error });
  }
};

exports.findClientById = async (req, res) => {
  try {
    const client = await User.scope('defaultScope', 'onlyClients').findByPk(
      req.params.id
    );
    if (!client) return res.status(404).json({ message: 'Client not found' });
    res.status(200).json({ client });
  } catch (error) {
    res.status(500).json({ message: error });
  }
};

exports.create = async (req, res) => {
  try {
    const { date_of_birth, password, ...rest } = req.body;

    if (date_of_birth && new Date(date_of_birth) >= new Date()) {
      return res
        .status(400)
        .json({ message: 'Date of birth must be in the past' });
    }

    // Spread the request body first so the forced fields below always win
    // (a body `role` must never override the intended 'client' role).
    const client = await User.create({
      ...rest,
      date_of_birth,
      password: bcrypt.hashSync(password, 10),
      role: 'client',
    });
    const { password: clientPassword, ...data } = client.dataValues;
    res.status(201).json({ client: data });
  } catch (error) {
    res.status(500).json({ message: error });
  }
};

exports.update = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { id } = req.params;
    const whitelist = [
      'first_name',
      'last_name',
      'phone_number',
      'email',
      'date_of_birth',
      'address',
    ];

    const client = await User.scope(
      'onlyClients',
      'withPassword',
      'notDeleted'
    ).findByPk(id, {
      transaction: t,
    });
    if (!client) {
      await t.rollback();
      return res.status(404).json({ message: 'Client not found' });
    }

    const isDemoClient = await checkIsDemoClient(client);

    if (isDemoClient && req.body.email) {
      await t.rollback();
      return res
        .status(403)
        .json({ message: 'Demo client email cannot be changed.' });
    }

    if (req.user.role !== 'manager' && req.body.role) {
      return res.status(403).json({
        message: 'The client is not allowed to change the system/role fields.',
      });
    }
    const updates = {};
    whitelist.forEach(field => {
      if (req.body[field] || req.body[field] === '')
        updates[field] = req.body[field];
    });

    const [updated] = await User.scope('defaultScope', 'onlyClients').update(
      updates,
      {
        where: {
          id,
        },
        transaction: t,
      }
    );

    if (!updated) {
      await t.rollback();
      return res.status(404).json({ message: 'Client not found' });
    }

    const updatedClient = await User.findByPk(id, { transaction: t });
    await t.commit();
    res.status(200).json({ action: 'updated', client: updatedClient });
  } catch (error) {
    await t.rollback();
    res.status(500).json({ message: error });
  }
};

exports.delete = async (req, res) => {
  const { id } = req.params;
  const t = await sequelize.transaction();

  try {
    const client = await User.scope(
      'onlyClients',
      'withPassword',
      'notDeleted'
    ).findByPk(id, {
      transaction: t,
    });
    if (!client) {
      await t.rollback();
      return res.status(404).json({ message: 'Client not found' });
    }

    const isDemoClient = await checkIsDemoClient(client);

    if (isDemoClient) {
      await t.rollback();
      return res
        .status(403)
        .json({ message: 'Demo client cannot be deleted.' });
    }

    let deletedClient = await User.scope('deleted').findOne({ transaction: t });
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
      {
        user_id: deletedClient.id,
      },
      {
        where: {
          user_id: id,
          start_datetime: {
            [Op.lt]: now,
          },
        },
        transaction: t,
      }
    );

    await Appointment.destroy({
      where: {
        user_id: id,
        start_datetime: {
          [Op.gte]: now,
        },
      },
      transaction: t,
    });

    await User.destroy({ where: { id }, transaction: t });
    await t.commit();
    res.status(200).json({ action: 'deleted' });
  } catch (error) {
    console.error('Error deleting a client:', error);
    await t.rollback();
    res.status(500).json({ message: error });
  }
};

async function checkIsDemoClient(client) {
  const isDemoClientPassword = await bcrypt.compare(
    String(demoClientPassword),
    client.dataValues.password
  );

  return client.dataValues.email === demoClientEmail && isDemoClientPassword;
}
