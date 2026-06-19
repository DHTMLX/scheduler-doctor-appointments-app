const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctor.controller');
const { authMiddleware } = require("../middlewares/authMiddleware");

router.post('/', authMiddleware, doctorController.createDoctor); // Create a new doctor
router.get('/', authMiddleware, doctorController.getAllDoctors); // Get all doctors

module.exports = router;