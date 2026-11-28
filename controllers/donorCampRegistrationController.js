import mongoose from "mongoose";
import DonorCampRegistration from "../models/DonorCampRegistration.js";
import Donor from "../models/Donor.js";
// Helper to dynamically find the latest completed donation date
import { getLatestDonationForDonor } from "./donorController.js";
export const donorCampRegister = async (req, res) => {
	try {
		const donorId = req.user._id; // from your protect middleware
		const campId = req.body.camp || req.body.campId;

		// 1. Check for active unfulfilled registrations
		const activeRegistration = await DonorCampRegistration.findOne({
			donor: donorId,
			status: "Not Donated",
		}).populate("camp");

		if (
			activeRegistration &&
			activeRegistration.camp &&
			["Upcoming", "Ongoing"].includes(activeRegistration.camp.status)
		) {
			return res.status(400).json({
				message: "You have already registered for an active camp.",
			});
		}

		// 2. Dynamically check their true last donation date using Approach 1
		const lastDonationDate = await getLatestDonationForDonor(donorId);
		if (lastDonationDate) {
			const diffTime = Date.now() - new Date(lastDonationDate).getTime();
			const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

			if (diffDays <= 90) {
				const daysRemaining = 90 - diffDays;
				return res.status(400).json({
					message: `You are in your 90-day recovery cooldown period. You can register again in ${daysRemaining} days.`,
				});
			}
		}
		// 3. If cooldown passed, create the new registration
		const newRegistration = await DonorCampRegistration.create({
			donor: donorId,
			camp: campId,
			status: "Not Donated",
		});

		return res.status(201).json({
			success: true,
			message: "Successfully registered for the camp!",
			newRegistration,
		});
	} catch (err) {
		return res.status(500).json({ message: err.message });
	}
};

export const getAllCampRegistrations = async (req, res) => {
	try {
		const registrations = await DonorCampRegistration.find()
			.populate({
				path: "donor",
				select: "fullName phone bloodGroup", // match your Donor schema field names
			})
			.populate({
				path: "camp",
				select: "campName venue date", // match your Camp schema field names
			})
			.sort({ createdAt: -1 })
			.lean();

		return res.status(200).json({
			success: true,
			registrations,
		});
	} catch (error) {
		console.error("Error fetching camp registrations:", error);
		return res.status(500).json({
			success: false,
			message: "Failed to fetch camp registrations",
		});
	}
};
export const updateDonorCampRegistration = async (req, res) => {
	try {
		const { id: registrationId } = req.params;
		const { status } = req.body;

		if (!mongoose.Types.ObjectId.isValid(registrationId)) {
			return res.status(400).json({
				success: false,
				message: "Invalid registration ID",
			});
		}

		if (!["Not Donated", "Donated", "Rejected", "Cancelled"].includes(status)) {
			return res.status(400).json({
				success: false,
				message: "Invalid registration status",
			});
		}

		const registration =
			await DonorCampRegistration.findById(registrationId).populate("camp");

		if (!registration) {
			return res.status(404).json({
				success: false,
				message: "Registration not found",
			});
		}

		registration.status = status;
		registration.donationDate =
			status === "Donated" ? registration.camp?.date || new Date() : null;

		await registration.save();

		if (registration.donor) {
			const latestDonationDate = await getLatestDonationForDonor(
				registration.donor,
			);
			await Donor.findByIdAndUpdate(registration.donor, {
				lastDonationDate: latestDonationDate,
			});
		}

		return res.status(200).json({
			success: true,
			message: `Registration status successfully updated to ${status}!`,
			registration,
		});
	} catch (err) {
		console.error("Error updating donor camp registration:", err);
		return res.status(500).json({
			success: false,
			message: err.message || "Failed to update registration status",
		});
	}
};
