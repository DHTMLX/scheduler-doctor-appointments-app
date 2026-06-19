const express = require('express');
const router = express.Router();
const specializationController = require('../controllers/specialization.controller');
const { authMiddleware, managerOnly } = require("../middlewares/authMiddleware");

router.post('/', authMiddleware, managerOnly, specializationController.createSpecialization); // Create a new doctor
router.get('/', authMiddleware, specializationController.getAllSpecializations); // Get all doctors

module.exports = router;