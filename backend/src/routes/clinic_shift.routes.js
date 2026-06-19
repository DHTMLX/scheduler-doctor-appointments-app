const express = require('express');
const router = express.Router();
const cliinicShiftController = require('../controllers/clinic_shift.controller');
const { authMiddleware, managerOnly } = require("../middlewares/authMiddleware");

router.post('/', authMiddleware, managerOnly, cliinicShiftController.createClinicShift); // Create a new clinic shift
router.get('/',  authMiddleware, cliinicShiftController.getAllClinicShifts); // Get all clinic shifts
router.put('/:id',  authMiddleware, managerOnly, cliinicShiftController.updateClinicShift); // Update an clinic shift by ID
router.delete('/:id',  authMiddleware, managerOnly, cliinicShiftController.deleteClinicShift); // Delete an clinic shift by ID

module.exports = router;