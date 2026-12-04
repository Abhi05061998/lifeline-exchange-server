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
		const officialId = req.user;
		const official = await Official.findById(officialId).select("-password");

		if (!official) {
			return res
				.status(404)
				.json({ success: false, message: "Official not found" });
		}

		let adminData = null;
		if (official.role?.toLowerCase() === "admin") {
			adminData = await Official.find()
				.select("-password")
				.sort({ createdAt: -1 });
		}

		return res.status(200).json({
			success: true,
			official,
			adminData,
		});
	} catch (err) {
		return next(err);
	}
};

export const updateOfficialProfile = async (req, res, next) => {
	try {
		const loggedInUserId = req.user;
		const { fullName, email, phone, password } = req.body;

		const update = {};
		if (fullName !== undefined) update.fullName = String(fullName).trim();
		if (email !== undefined) update.email = String(email).trim().toLowerCase();
		if (phone !== undefined) update.phone = String(phone).trim();
		if (password) update.password = await hashPassword(password);

		const updatedProfile = await Official.findByIdAndUpdate(
			loggedInUserId,
			update,
			{ runValidators: true },
		).select("-password");

		if (!updatedProfile) {
			return res
				.status(404)
				.json({ success: false, message: "Official not found" });
		}

		return res.status(200).json({
			success: true,
			data: updatedProfile,
		});
	} catch (err) {
		if (err?.code === 11000) {
			return res.status(409).json({
				success: false,
				message: "Email or phone number is already in use",
			});
		}
		return next(err);
	}
};
