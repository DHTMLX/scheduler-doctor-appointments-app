const express = require('express');
const router = express.Router();
const clinicSettingsController = require('../controllers/settings.controller');
const { authMiddleware, managerOnly } = require("../middlewares/authMiddleware");

router.get('/', authMiddleware, clinicSettingsController.getAllSettings);
router.put('/:id', authMiddleware, managerOnly, clinicSettingsController.updateSettings);

module.exports = router;