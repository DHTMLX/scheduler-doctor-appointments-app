const Appointment = require('../../models/appointment');
const { convertEventsToAppointments } = require('../utils/helpers');

// Whitelist of mass-assignable appointment fields. Prevents arbitrary columns
// from being written via the request body.
const APPOINTMENT_FIELDS = [
  'user_id',
  'doctor_id',
  'start_datetime',
  'end_datetime',
  'status',
  'notes',
  'contact_info',
  'name',
];

function pickAppointmentFields(body) {
  const data = {};
  for (const key of APPOINTMENT_FIELDS) {
    if (body[key] !== undefined) {
      data[key] = body[key];
    }
  }
  return data;
}

// Create a new appointment from Booking
exports.createAppointment = async (req, res) => {
  const { doctor_id, start_datetime } = req.body;
  try {
    const existingAppointment = await Appointment.findOne({
      where: {
        start_datetime: start_datetime,
        doctor_id: doctor_id,
      },
    });

    if (existingAppointment) {
      return res.status(400).json({
        message: 'An appointment already exists for this doctor at this time.',
      });
    }

    const appointment = await Appointment.create(pickAppointmentFields(req.body));

    res.status(200).json({
      action: 'inserted',
      tid: appointment.id,
      app: appointment,
    });
  } catch (error) {
    console.error('Error adding appointment:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.createAppointmentFromScheduler = async (req, res) => {
  const convertedApp = convertEventsToAppointments(req.body);

  const { doctor_id, start_datetime } = convertedApp;
  try {
    const existingAppointment = await Appointment.findOne({
      where: {
        start_datetime: start_datetime,
        doctor_id: doctor_id,
      },
    });

    if (existingAppointment) {
      return res.status(400).json({
        message: 'An appointment already exists for this doctor at this time.',
      });
    }

    const appointment = await Appointment.create(convertedApp);

    res.status(200).json({
      action: 'inserted',
      tid: appointment.id,
      app: appointment,
    });
  } catch (error) {
    console.error('Error adding appointment:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get all appointments
exports.getAllAppointments = async (req, res) => {
  try {
    // Managers see every appointment; clients are scoped to their own so they
    // can't read other patients' data.
    const where =
      req.user.role === 'manager' ? {} : { user_id: req.user.userId };
    const appointments = await Appointment.findAll({ where });
    res.status(200).json(appointments);
  } catch (error) {
    console.error('Error getting appointments:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get an appointment by ID
// exports.getAppointmentById = async (req, res) => {
//     try {
//         const appointment = await Appointment.findByPk(req.params.id);
//         if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
//         res.status(200).json(appointment);
//     } catch (error) {
//         res.status(500).json({ message: error.message });
//     }
// };

// Update an appointment by ID
exports.updateAppointmentFromScheduler = async (req, res) => {
  try {
    const convertedApp = convertEventsToAppointments(req.body);
    const [updated] = await Appointment.update(convertedApp, {
      where: { id: req.params.id },
    });
    if (!updated)
      return res.status(404).json({ message: 'Appointment not found' });

    res.status(200).json({ action: 'updated' });
  } catch (error) {
    console.error('Error updating appointment:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.updateAppointment = async (req, res) => {
  try {
    const [updated] = await Appointment.update(pickAppointmentFields(req.body), {
      where: { id: req.params.id },
    });
    if (!updated)
      return res.status(404).json({ message: 'Appointment not found' });

    const updatedAppointment = await Appointment.findByPk(req.params.id);
    res
      .status(200)
      .json({ action: 'updated', appointment: updatedAppointment });
  } catch (error) {
    console.error('Error updating appointment:', error);
    res.status(500).json({ message: error.message });
  }
};

// Delete an appointment by ID
exports.deleteAppointment = async (req, res) => {
  try {
    const deleted = await Appointment.destroy({
      where: { id: req.params.id },
    });
    if (!deleted)
      return res.status(404).json({ message: 'Appointment not found' });

    res.status(200).json({ action: 'deleted' });
  } catch (error) {
    console.error('Error deleting appointment:', error);
    res.status(500).json({ message: error.message });
  }
};
