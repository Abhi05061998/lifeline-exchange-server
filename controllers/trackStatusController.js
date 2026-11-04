import DonorCampRegistration from "../models/DonorCampRegistration.js";
import Donor from "../models/Donor.js";
import BloodReservation from "../models/BloodReservation.js";
import { objectToDateFunction } from "../utils/dateUtils.js";
export const trackStatus = async (req, res) => {
	try {
		const { serviceType } = req.body;
		if (!serviceType) {
			return res.status(400).json({ message: "Please provide service type" });
		}
		if (serviceType === "donationRegistration") {
			const { identifier } = req.body;
			if (!identifier) {
				return res
					.status(400)
					.json({ message: "Please provide email or phone" });
			}
			const user = await Donor.findOne({
				$or: [{ email: identifier }, { phone: identifier }],
			});
			if (!user) {
				return res.status(400).json({ message: "Donor details are not found" });
			}
			const userId = user._id;
			const donorRegistrationDetails = await DonorCampRegistration.findOne({
				donor: userId,
			})
				.populate("camp", "campName venue date organizedBy status")
				.populate("donor", "email phone bloodGroup age gender ");
			if (!donorRegistrationDetails) {
				return res.status(400).json({
					message: "Camp registration details of this donor are not found",
				});
			}
			return res.status(200).json({
				message: "Tracking details are found",
				user: {
					id: userId,
					name: user.fullName,
					camp_details: donorRegistrationDetails.camp,
					status: donorRegistrationDetails.status,
					donationDate:
						donorRegistrationDetails.donationDate ?
							objectToDateFunction(donorRegistrationDetails.donationDate)
						:	"Not donated yet",
					registered_on: objectToDateFunction(
						donorRegistrationDetails.createdAt,
					),
					donor_details: donorRegistrationDetails.donor,
				},
			});
		} else {
			const { identifier } = req.body;
			if (!identifier) {
				return res
					.status(400)
					.json({ message: "Please provide id or email or phone" });
			}

			const reservationDetails = await BloodReservation.find({
				$or: [{ contactEmail: identifier }, { contactNumber: identifier }],
			}).populate(
				"bloodBankId",
				"name address city state contactNumber mapLocation",
			);
			if (!reservationDetails || reservationDetails.length === 0) {
				return res
					.status(400)
					.json({ message: "Reservation details not found" });
			}
			return res.status(200).json({
				message: "Tracking details are found",
				reservationDetails,
			});
		}
	} catch (err) {
		return res
			.status(500)
			.json({ message: "Failed to track", error: err.message });
	}
};
