import mongoose from "mongoose";

const campSchema = mongoose.Schema({
	campName: { type: String, required: true },
	venue: { type: String, required: true },
	date: { type: Date, required: true },
	organizedBy: { type: String, required: true },
	status: {
		type: String,
		enum: ["Upcoming", "Ongoing", "Completed", "Cancelled"],
		default: "Upcoming",
	},
});

export default mongoose.model("Camp", campSchema);
