import mongoose from "mongoose";
import DonorCampRegistration from "../models/DonorCampRegistration.js";
import Donor from "../models/Donor.js";
import Camp from "../models/Camp.js";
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
export const markRegistrationAsDonated = async (req, res) => {
	try {
		const { registrationId, status } = req.body; // Grabs "Donated" from the URL
		console.log(registrationId);
		const registration =
			await DonorCampRegistration.findById(registrationId).populate("camp");

		if (!registration) {
			return res.status(404).json({ message: "Registration not found" });
		}

		// Apply status (e.g., "Donated")
		registration.status = status;

		const donationDate = registration.camp?.date || new Date();

		if (status === "Donated") {
			registration.donationDate = donationDate;
			await registration.save();

			// Sync donor profile lastDonationDate
			await Donor.findByIdAndUpdate(registration.donor, {
				lastDonationDate: donationDate,
			});
		} else {
			registration.donationDate = null;
			await registration.save();
		}

		return res.status(200).json({
			success: true,
			message: `Registration status successfully updated to ${status}!`,
			registration,
		});
	} catch (err) {
		return res.status(500).json({ message: err.message });
	}
};
export const getTotalDonorsCount = async (req, res) => {
	try {
		const { id } = req.params;

		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res.status(400).json({ message: "Invalid camp ID" });
		}

		const registeredCamp = await Camp.findById(id);
		if (!registeredCamp) {
			return res.status(404).json({ message: "Camp not found" });
		}

		const donorCounts = await DonorCampRegistration.aggregate([
			{
				$match: {
					camp: new mongoose.Types.ObjectId(id),
				},
			},
			{
				$group: {
					_id: null,
					totalDonors: { $sum: 1 },
				},
			},
		]);

		const totalDonors = donorCounts[0]?.totalDonors ?? 0;

		return res.status(200).json({
			message: "Total donor count fetched successfully",
			campId: id,
			totalDonors,
		});
	} catch (error) {
		console.error("Error fetching total donors count:", error);
		return res.status(500).json({
			message: "Failed to fetch total donors count",
		});
	}
};
