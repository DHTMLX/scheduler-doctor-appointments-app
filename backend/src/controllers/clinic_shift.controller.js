const ClinicShift = require("../../models/clinic_shifts");

// Create a new clinc shift
exports.createClinicShift = async (req, res) => {
	try {
		const shift = await ClinicShift.create(req.body);
		let action = "inserted";
		if (req.body.deleted) {
			// delete a single occurrence from  recurring series
			action = "deleted";
		}
		res.status(200).json({
			action,
			tid: shift.id,
			item: shift,
		});
	} catch (error) {
		console.error("Error adding clinic shift:", error);
		res.status(500).json({ message: error.message });
	}
};

// Get all clinic shifts
exports.getAllClinicShifts = async (req, res) => {
	try {
		const shifts = await ClinicShift.findAll();
		res.status(200).json(shifts);
	} catch (error) {
		console.error("Error getting clinic shifts:", error);
		res.status(500).json({ message: error.message });
	}
};

exports.updateClinicShift = async (req, res) => {
	try {
		// all modified occurrences must be deleted when we update recurring series
		// https://docs.dhtmlx.com/scheduler/server_integration.html#savingrecurringevents
		if (req.body.rrule && !req.body.recurring_event_id) {
			await ClinicShift.destroy({
				where: {
					recurring_event_id: req.params.id,
				},
			});
		}
		
		const updatedShift = await ClinicShift.findByPk(req.params.id);
		if (!updatedShift)
			return res.status(404).json({ message: "Clinic shift not found" });

		const [updated] = await ClinicShift.update(
			{
				start_date: req.body.start_date,
				end_date: req.body.end_date,
				status: req.body.status,
				rrule: req.body.rrule,
				duration: req.body.duration,
				original_start: req.body.original_start,
				recurring_event_id: req.body.recurring_event_id,
				deleted: req.body.deleted,
			},
			{ where: { id: req.params.id } }
		);
		res.status(200).json({ action: "updated"});
	} catch (error) {
		console.error("Error updating clinc shift:", error);
		res.status(500).json({ message: error.message });
	}
};

// Delete an clnic shift by ID
exports.deleteClinicShift = async (req, res) => {
	try {
		const shift = await ClinicShift.findByPk(req.params.id);
		if (!shift)
			return res.status(404).json({ message: "Clinic shift not found" });

		const deleted = await ClinicShift.destroy({
			where: { id: req.params.id },
		});
		// Check if the shift has a recurring_event_id
		if (shift.recurring_event_id) {
			// Update the deleted property instead of deleting
			await ClinicShift.update(
				{ deleted: true },
				{ where: { id: shift.recurring_event_id } }
			);
			return res.status(200).json({
				action: "updated",
				message: "Recurring event marked as deleted",
			});
		}

		if (shift.rrule) {
			// Delete all modified occurrences of the series
			await ClinicShift.destroy({
				where: {
					recurring_event_id: shift.id,
				},
			});
		}
		if (!deleted)
			return res.status(404).json({ message: "Clinic shift not found" });

		res.status(200).json({ action: "deleted" });
	} catch (error) {
		console.error("Error deleting clinic shift:", error);
		res.status(500).json({ message: error.message });
	}
};
