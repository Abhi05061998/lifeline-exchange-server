import mongoose from "mongoose";

const campSchema = mongoose.Schema(
	{
		campName: { type: String, required: true },
		venue: { type: String, required: true },
		date: { type: Date, required: true },
		organizedBy: { type: String, required: true },
		organizerContactNumber: {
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
		status: {
			type: String,
			enum: ["Upcoming", "Ongoing", "Completed", "Cancelled"],
			default: "Upcoming",
		},
	},
	{
		timeStamps: true,
	},
);

export default mongoose.model("Camp", campSchema);
