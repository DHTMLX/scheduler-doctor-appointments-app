const Specialization = require("../../models/specialization");

// Create a new doctor
exports.createSpecialization = async (req, res) => {
	try {
		const specialization = await Specialization.create(req.body);
		res.status(201).json(specialization);
	} catch (error) {
		res.status(500).json({ message: error.message });
	}
};

// Get all doctors
exports.getAllSpecializations = async (req, res) => {
	try {
		const specializations = await Specialization.findAll();
		res.status(200).json(specializations);
	} catch (error) {
		res.status(500).json({ message: error.message });
	}
};
