import mongoose from "mongoose";

const bloodBankSchema = mongoose.Schema(
	{
		name: { type: String, required: true },
		licenseNumber: { type: String, required: true, unique: true, trim: true },
		address: { type: String, required: true },
		city: { type: String, required: true },
		state: { type: String, required: true },
		contactNumber: {
			type: String,
			required: true,
			unique: true,
			validate: {
				validator: function (v) {
					// Checks if the string contains exactly 10 digits
					return /^\d{10}$/.test(v);
				},
			},
		},
		coordinates: {
			latitude: { type: Number, required: true },
			longitude: { type: Number, required: true },
		},
		inventory: {
			"A+": { type: Number, default: 0, required: true },
			"A-": { type: Number, default: 0, required: true },
			"B+": { type: Number, default: 0, required: true },
			"B-": { type: Number, default: 0, required: true },
			"AB+": { type: Number, default: 0, required: true },
			"AB-": { type: Number, default: 0, required: true },
			"O+": { type: Number, default: 0, required: true },
			"O-": { type: Number, default: 0, required: true },
		},
	},
	{
		timestamps: true,
	},
);

export default mongoose.model("BloodBank", bloodBankSchema);
