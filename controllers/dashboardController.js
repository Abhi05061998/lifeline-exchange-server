import Official from "../models/Officials.js";
import Reservation from "../models/BloodReservation.js";
import Donor from "../models/Donor.js"; // or your User model filtered by donor role

// 1. Get Donor Dashboard Data
export const getDonorDashboard = async (req, res, next) => {
	try {
		// req.user.id comes directly from your 'protect' middleware
		const donorId = req.user;

		// Fetch donor profile (excluding password)
		const donorProfile = await Donor.findById(donorId).select("-password");

		// Fetch reservations or donation history belonging strictly to this donor
		const myReservations = await Reservation.find({ donor: donorId });

		res.status(200).json({
			success: true,
			donorProfile,
			myReservations,
		});
	} catch (error) {
		next(error); // Passes errors to your global error handler
	}
};

// 2. Update Donor Profile (Self-Update Only)
export const updateDonorProfile = async (req, res, next) => {
	try {
		// Use req.user.id from the secure auth middleware
		const donorId = req.user;

		const updatedProfile = await Donor.findByIdAndUpdate(donorId, req.body, {
			runValidators: true,
		}).select("-password");

		if (!updatedProfile) {
			return res.status(404).json({
				success: false,
				message: "Donor profile not found",
			});
		}

		res.status(200).json({
			success: true,
			donorProfile: updatedProfile, // <--- Match what the frontend expects!
		});
	} catch (error) {
		next(error);
	}
};

// 1. Fetch Dashboard Data
export const getOfficialDashboard = async (req, res, next) => {
	try {
		// req.user comes from your 'protect' middleware
		const official = await Official.findById(req.user.id);

		// Fetch pending reservations for the operational queue
		const pendingReservations = await Reservation.find({
			status: { $in: ["pending", "Cross-matching"] },
		});

		// If the official is an admin, you can also fetch system-wide data
		let adminData = null;
		if (official.isAdmin) {
			// Fetch all other officials or facility settings here if needed (without sensitive info like passwords)
			adminData = await Official.find().select("-password");
		}

		res.status(200).json({
			success: true,
			official,
			pendingReservations,
			adminData, // Will be null if they are a standard official
		});
	} catch (err) {
		next(err); // Passes errors to your global error handler
	}
};

// 2. Single Update Profile (Handles Self-Update & Admin Update)
export const updateOfficialProfile = async (req, res, next) => {
	try {
		const loggedInUserId = req.user.id; // The user making the request
		// Perform the update
		const updatedProfile = await Official.findByIdAndUpdate(
			loggedInUserId,
			req.body,
			{ new: true, runValidators: true },
		).select("-password");

		res.status(200).json({
			success: true,
			data: updatedProfile,
		});
	} catch (err) {
		next(err);
	}
};
