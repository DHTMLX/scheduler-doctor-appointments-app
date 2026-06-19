const Doctor = require("../../models/doctor");
const { createDoctorsForBooking } = require("../utils/createDoctorForBooking");

// Whitelist of mass-assignable doctor fields.
const DOCTOR_FIELDS = ["first_name", "last_name", "specialization_id"];

function pickDoctorFields(body) {
	const data = {};
	for (const key of DOCTOR_FIELDS) {
		if (body[key] !== undefined) {
			data[key] = body[key];
		}
	}
	return data;
}

// Create a new doctor
exports.createDoctor = async (req, res) => {
	try {
		const doctor = await Doctor.create(pickDoctorFields(req.body));
		res.status(201).json(doctor);
	} catch (error) {
		res.status(500).json({ message: error.message });
	}
};

// Get all doctors
exports.getAllDoctors = async (req, res) => {
	try {
		const doctors = await Doctor.findAll();
		const updatedDoctors = await createDoctorsForBooking(doctors);

		res.status(200).json(updatedDoctors);
	} catch (error) {
		res.status(500).json({ message: error.message });
	}
};
