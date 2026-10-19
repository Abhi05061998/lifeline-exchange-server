import mongoose from "mongoose";
const officialSchema = mongoose.Schema(
	{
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
		password: {
			type: String,
			required: true,
			minlength: 6, // Stored as a bcrypt hash later
		},
		role: {
			type: String,
			enum: ["admin", "volunteer", "doctor"],
			default: "admin",
		},
	},
	{
		timestamps: true,
	},
);

export default mongoose.model("Official", officialSchema);
