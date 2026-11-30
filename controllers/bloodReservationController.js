import BloodReservation from "../models/BloodReservation.js";
import BloodBank from "../models/BloodBank.js";

export const createReservation = async (req, res) => {
	try {
		const {
			patientName,
			hospitalName,
			bloodBankId,
			bloodGroupRequired,
			unitsNeeded,
			doctorPrescriptionUrl,
			contactNumber,
			contactEmail,
		} = req.body;
		if (
			!patientName ||
			!hospitalName ||
			!bloodBankId ||
			!bloodGroupRequired ||
			!unitsNeeded ||
			!doctorPrescriptionUrl ||
			!contactNumber
		) {
			return res
				.status(400)
				.json({ message: "All required fields must be provided." });
		}
		const existingReservation = await BloodReservation.findOne({
			patientName,
			hospitalName,
		});
		if (existingReservation) {
			return res
				.status(400)
				.json({ message: "A reservation for this patient already exists." });
		}
		const bloodBank = await BloodBank.findById(bloodBankId);
		if (!bloodBank) {
			return res.status(404).json({ message: "Blood Bank not found." });
		}
		const reservation = new BloodReservation({
			patientName,
			hospitalName,
			bloodBankId,
			bloodGroupRequired,
			unitsNeeded,
			doctorPrescriptionUrl,
			contactNumber,
			contactEmail,
			reservationDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000), // Set deadline to 24 hours from now
		});
		const bloodBankInventory = bloodBank.inventory[bloodGroupRequired];
		if (bloodBankInventory < unitsNeeded) {
			return res
				.status(400)
				.json({ message: "Not enough units available in the blood bank." });
		}
		bloodBank.inventory[bloodGroupRequired] -= unitsNeeded;
		await bloodBank.save();
		await reservation.save();
		return res
			.status(201)
			.json({ message: "Blood reservation created successfully", reservation });
	} catch (err) {
		return res.status(500).json({ message: err.message });
	}
};
export const getAllReservations = async (_, res) => {
	try {
		const reservations = await BloodReservation.find()
			.populate("bloodBankId", "name")
			.sort({ createdAt: -1 });
		if (!reservations || reservations.length === 0) {
			return res
				.status(404)
				.json({ message: "No Blood Reservations are Found" });
		}
		return res
			.status(200)
			.json({ success: true, count: reservations.length, data: reservations });
	} catch (err) {
		return res.status(500).json({ error: err.message });
	}
};
