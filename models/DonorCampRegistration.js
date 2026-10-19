import mongoose from "mongoose";

const donorCampRegisterSchema = mongoose.Schema(
	{
		donor: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Donor",
			required: true,
		},
		camp: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Camp",
			required: true,
		},
		status: {
			type: String,
			enum: ["Not Donated", "Donated", "Rejected", "Cancelled"],
			default: "Not Donated",
		},
		donationDate: {
			type: Date,
			default: null,
		},
	},
	{
		timestamps: true,
	},
);

export default mongoose.model("DonorCampRegistration", donorCampRegisterSchema);
