const express = require("express");
const cors = require("cors");
require("dotenv").config();
const bodyParser = require("body-parser");
const port = process.env.BACKEND_PORT || 3001;
const frontendOrigin = process.env.CLIENT_ORIGIN || "https://dhtmlx.com";
const app = express();
app.use(
  cors({
    origin: frontendOrigin, // Allow requests only from this origin
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"], // Allowed methods
    credentials: true, // Allow credentials (cookies, authorization headers, etc.)
  })
);
const { body, validationResult } = require("express-validator");
const bcrypt = require("bcryptjs");
const helmet = require("helmet");

const sequelize = require('../config/connection');
const userRoutes = require('./routes/user.routes');
const appointmentRoutes = require('./routes/appointment.routes');
const doctorRoutes = require('./routes/doctor.routes');
const specializationRoutes = require('./routes/specialization.routes');
const clinicSettingsRoutes = require('./routes/settings.routes');
const doctorShiftRoutes = require('./routes/doctor_shift.routes');
const clinicShiftRoutes = require('./routes/clinic_shift.routes');

app.use(bodyParser.json());
app.use(express.json());
app.use(helmet());


app.use('/', userRoutes);
app.use('/doctors', doctorRoutes);
app.use('/specializations', specializationRoutes);
app.use('/appointments', appointmentRoutes);
app.use('/settings', clinicSettingsRoutes);
app.use('/doctor-shifts', doctorShiftRoutes);
app.use('/clinic-shifts', clinicShiftRoutes);

async function startServer() {
  try {
    await sequelize.sync({ force: false }); // Use `force: true` for a fresh setup (removes tables)
    console.log('Database synced successfully!');
    app.listen(port, () => {
      console.log(`Backend is running on http://localhost:${port}`);
      console.log(`Frontend is running on ${frontendOrigin}`);
    });
  } catch (error) {
    console.error('Error syncing database:', error);
  }
}

startServer();



