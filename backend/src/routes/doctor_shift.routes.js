const express = require('express');
const router = express.Router();
const doctorShiftController = require('../controllers/doctor_shift.controller');
const { authMiddleware, managerOnly } = require("../middlewares/authMiddleware");

router.post('/', authMiddleware, managerOnly, doctorShiftController.createDoctorShift); // Create a new doctor shift
router.get('/', authMiddleware, doctorShiftController.getAllDoctorShifts); // Get all doctor shifts
router.put('/:id', authMiddleware, managerOnly, doctorShiftController.updateDoctorShift); // Update an doctor shift by ID
router.delete('/:id', authMiddleware, managerOnly, doctorShiftController.deleteDoctorShift); // Delete an doctor shift by ID

module.exports = router;