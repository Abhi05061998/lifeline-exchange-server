import mongoose from "mongoose";

const donorSchema = mongoose.Schema(
	{
		camp: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Camp",
			required: true,
		},
		fullName: { type: String, required: true },
		email: { type: String, required: true, unique: true },
		phone: {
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
		password: { type: String, required: true, minlength: 6 },
		bloodGroup: { type: String, required: true },
		age: { type: Number, required: true },
		gender: { type: String, required: true },
		address: { type: String, required: true },
		city: { type: String, required: true },
		state: { type: String, required: true },
		country: { type: String, required: true },
		pinCode: { type: String, required: true },
		status: {
			type: String,
			enum: ["Pending", "Approved", "Donated", "Rejected"],
			default: "Pending", // Officials can change this from the admin dashboard
		},
		lastDonationDate: { type: Date, default: "" },
	},
	{
		timestamps: true,
	},
);

export default mongoose.model("Donor", donorSchema);
