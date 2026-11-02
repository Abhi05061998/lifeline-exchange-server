import mongoose from "mongoose";

const bloodReservationSchema = mongoose.Schema(
	{
		patientName: {
			type: String,
			required: true,
			trim: true,
		},
		hospitalName: {
			type: String,
			required: true,
			trim: true,
		},
		bloodBankId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "BloodBank",
			required: true,
		},
		bloodGroupRequired: {
			type: String,
			required: true,
			enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
		},
		unitsNeeded: {
			type: Number,
			required: true,
			min: [1, "At least 1 unit must be requested"], // Optional custom error message
		},
		doctorPrescriptionUrl: { type: String, required: true },
		contactNumber: {
			type: String,
			required: true,
			validate: {
				validator: function (v) {
					// Checks if the string contains exactly 10 digits
					return /^\d{10}$/.test(v);
				},
			},
		},
		contactEmail: {
			type: String,
			default: null,
		},
		reservationDeadline: { type: Date, default: null, required: true },
		status: {
			type: String,
			required: true,
			enum: [
				"Pending",
				"Cross matching",
				"Reserved",
				"Rejected",
				"Fulfilled",
				"Deadline Expired",
			],
			default: "Pending",
		},
	},
	{ timestamps: true },
);

export default mongoose.model("BloodReservation", bloodReservationSchema);
