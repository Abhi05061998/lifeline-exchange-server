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

donorCampRegisterSchema.index({ donor: 1, status: 1, donationDate: -1 });
const DonorCampRegistration = mongoose.model(
	"DonorCampRegistration",
	donorCampRegisterSchema,
);
export default DonorCampRegistration;
