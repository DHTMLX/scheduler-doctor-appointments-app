const ClinicSettings = require("../../models/clinic_settings");

// Controller function to get all clinic settings
exports.getAllSettings = async (req, res) => {
	try {
		const settings = await ClinicSettings.findAll();
		res.status(200).json(settings);
	} catch (error) {
		res.status(500).json({
			error: "An error occurred while fetching settings.",
		});
	}
};

// Controller function to update clinic settings
exports.updateSettings = async (req, res) => {
	const { id } = req.params;
	const updatedData = { ...req.body };
	delete updatedData.id; // id comes from the URL, never the body
	try {
		const setting = await ClinicSettings.findByPk(id);

		if (!setting) {
			return res.status(404).json({ error: "Setting not found." });
		}

		await setting.update(updatedData);

		res.status(200).json({
			message: "Setting updated successfully.",
			setting: [setting],
		});
	} catch (error) {
		console.error(error);
		res.status(500).json({
			error: "An error occurred while updating settings.",
		});
	}
};
