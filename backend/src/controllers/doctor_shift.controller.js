const DoctorShift = require("../../models/doctor_shift");
const {
	convertEventsToDoctorShifts,
	convertDoctorShiftsToEvents,
} = require("../utils/helpers");

// Create a new doctor shift
exports.createDoctorShift = async (req, res) => {
	try {
		const convertedData = convertEventsToDoctorShifts(req.body);
		const shift = await DoctorShift.create(convertedData);
		let action = "inserted";
		if (req.body.deleted) {
			// delete a single occurrence from  recurring series
			action = "deleted";
		}
		res.status(200).json({
			action,
			tid: shift.id,
			item: convertDoctorShiftsToEvents(shift),
		});
	} catch (error) {
		console.error("Error adding doctor shift:", error);
		res.status(500).json({ message: error.message });
	}
};

// Get all doctor shifts
exports.getAllDoctorShifts = async (req, res) => {
	try {
		const shifts = await DoctorShift.findAll();
		res.status(200).json(convertDoctorShiftsToEvents(shifts));
	} catch (error) {
		console.error("Error getting doctor shifts:", error);
		res.status(500).json({ message: error.message });
	}
};

// Get an doctor shift by ID
// exports.getDoctorShiftById = async (req, res) => {
//     try {
//         const shift = await DoctorShift.findByPk(req.params.id);
//         if (!shift) return res.status(404).json({ message: 'doctor shift not found' });
//         res.status(200).json(shift);
//     } catch (error) {
//         res.status(500).json({ message: error.message });
//     }
// };

exports.updateDoctorShift = async (req, res) => {
	try {
		// all modified occurrences must be deleted when we update recurring series
		// https://docs.dhtmlx.com/scheduler/server_integration.html#savingrecurringevents
		if (req.body.rrule && !req.body.recurring_event_id) {
			await DoctorShift.destroy({
				where: {
					recurring_event_id: req.params.id,
				},
			});
		}
		const [updated] = await DoctorShift.update(
			{
				shift_start: req.body.start_date,
				shift_end: req.body.end_date,
				type: req.body.status,
				rrule: req.body.rrule,
				duration: req.body.duration,
				original_start: req.body.original_start,
				recurring_event_id: req.body.recurring_event_id,
				deleted: req.body.deleted,
			},
			{ where: { id: req.params.id } }
		);

		if (!updated)
			return res.status(404).json({ message: "Doctor shift not found" });

		const updatedShift = await DoctorShift.findByPk(req.params.id);
		res.status(200).json({ action: "updated" });
	} catch (error) {
		console.error("Error updating doctor shift:", error);
		res.status(500).json({ message: error.message });
	}
};

// Delete an doctor shift by ID
exports.deleteDoctorShift = async (req, res) => {
	try {
		const shift = await DoctorShift.findByPk(req.params.id);
		if (!shift)
			return res.status(404).json({ message: "Doctor shift not found" });

		// Check if the shift has a recurring_event_id
		if (shift.recurring_event_id) {
			// Update the deleted property instead of deleting
			await DoctorShift.update(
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
			await DoctorShift.destroy({
				where: {
					recurring_event_id: shift.id,
				},
			});
		}

		const deleted = await DoctorShift.destroy({
			where: { id: req.params.id },
		});
		if (!deleted)
			return res.status(404).json({ message: "Doctor shift not found" });

		res.status(200).json({ action: "deleted" });
	} catch (error) {
		console.error("Error deleting doctor shift:", error);
		res.status(500).json({ message: error.message });
	}
};
