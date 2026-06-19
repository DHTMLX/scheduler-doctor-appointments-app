const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointment.controller');
const { authMiddleware, managerOnly } = require("../middlewares/authMiddleware");

router.get('/', authMiddleware, appointmentController.getAllAppointments); // Get all appointments
router.post('/', authMiddleware, appointmentController.createAppointment); // Create a new appointment from Booking
router.put('/:id', authMiddleware, managerOnly, appointmentController.updateAppointment); // Update an appointment by ID 
router.post('/scheduler', authMiddleware, managerOnly, appointmentController.createAppointmentFromScheduler); // Create a new appointment from Scheduler
router.put('/scheduler/:id', authMiddleware, managerOnly, appointmentController.updateAppointmentFromScheduler); // Update an appointment by ID from Scheduler 
router.delete('/scheduler/:id', authMiddleware, managerOnly, appointmentController.deleteAppointment); // Delete an appointment by ID from Scheduler

module.exports = router;