import Donor from "../models/Donor.js";
import Reservation from "../models/BloodReservation.js";
import { hashPassword, comparePassword } from "../utils/passwordUtils.js";
import { generateRefreshToken } from "../utils/jwtUtils.js";
import DonorCampRegistration from "../models/DonorCampRegistration.js";

export const getLatestDonationForDonor = async (donorId) => {
	const latestRegistration = await DonorCampRegistration.findOne({
		donor: donorId,
		status: "Donated",
	})
		.populate("camp")
		.sort({ donationDate: -1 });

	if (!latestRegistration) return null;
	return latestRegistration.camp?.date || latestRegistration.donationDate;
};
// Helper function to set the cookie cleanly
const sendTokenCookie = (res, refreshToken) => {
	res.cookie("donorRefreshToken", refreshToken, {
		httpOnly: true,
		maxAge: 30 * 24 * 60 * 60 * 1000, // 30 Days
		sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
		secure: process.env.NODE_ENV === "production",
	});
};

export const registerDonor = async (req, res) => {
	try {
		const {
			fullName,
			email,
			phone,
			password,
			bloodGroup,
			age,
			gender,
			address,
			city,
			state,
			country,
			pinCode,
			lastDonationDate,
		} = req.body;

		if (
			!fullName ||
			!email ||
			!phone ||
			!password ||
			!bloodGroup ||
			!age ||
			!city ||
			!gender ||
			!address ||
			!state ||
			!country ||
			!pinCode
		) {
			return res
				.status(400)
				.json({ message: "Please provide all credentials" });
		}

		const existingDonor = await Donor.findOne({ phone, email });
		if (existingDonor) {
			return res.status(400).json({
				message: "Donor with this phone number or email already exists.",
			});
		}

		const newDonor = new Donor({
			fullName,
			email,
			phone,
			password: await hashPassword(password),
			bloodGroup,
			age,
			city,
			gender,
			address,
			state,
			country,
			pinCode,
			lastDonationDate: lastDonationDate || null,
		});

		await newDonor.save();
		// Generate 30-day session cookie
		const refreshToken = generateRefreshToken(newDonor._id);
		sendTokenCookie(res, refreshToken);
		const myReservations = await Reservation.find({ donor: newDonor._id });

		return res.status(201).json({
			message: "Donor registered successfully.",
			user: {
				id: newDonor._id,
				fullName: newDonor.fullName,
				email: newDonor.email,
				bloodGroup: newDonor.bloodGroup,
				age: newDonor.age,
				city: newDonor.city,
				gender: newDonor.gender,
				address: newDonor.address,
				state: newDonor.state,
				country: newDonor.country,
				pinCode: newDonor.pinCode,
				lastDonationDate: newDonor.lastDonationDate || null,
				myReservations,
			},
		});
	} catch (err) {
		return res.status(400).json({ error: err.message });
	}
};
export const getAllDonors = async (_, res) => {
	try {
		const donors = await Donor.find()
			.select("-password")
			.sort({ createdAt: -1 });
		if (!donors || donors.length === 0) {
			return res.status(404).json({ message: "No donor is found" });
		}
		return res
			.status(200)
			.json({ success: true, count: donors.length, data: donors });
	} catch (err) {
		return res.status(500).json({ error: err.message });
	}
};
export const getDonorById = async (req, res) => {
	try {
		const id = req.params.id;
		const donor = await Donor.findOne({ _id: id }).populate(
			"camp",
			"campName venue date",
		);
		if (!donor) {
			return res.status(404).json({ message: "Donor Not Found" });
		}
		return res.status(200).json({ success: true, donor });
	} catch (err) {
		return res.status(500).json({ error: err.message });
	}
};
export const updateDonorById = async (req, res) => {
	try {
		const id = req.params.id;
		const {
			fullName,
			email,
			phone,
			bloodGroup,
			age,
			city,
			gender,
			address,
			state,
			country,
			pinCode,
			camp,
			lastDonationDate,
		} = req.body;
		const existingDonor = await Donor.findOne({ _id: id });
		if (!existingDonor) {
			return res.status(404).json({ message: "Donor not found" });
		}
		const update = {
			fullName: fullName,
			email: email,
			phone: phone,
			bloodGroup,
			age: age,
			city: city,
			gender: gender,
			address: address,
			state: state,
			country: country,
			pinCode: pinCode,
			camp: camp,
			lastDonationDate: dateToObjectFunction(lastDonationDate),
		};
		const updatedDonor = await Donor.findOneAndUpdate({ _id: id }, update);
		if (!updatedDonor) {
			return res.status(400).json({ message: "Couldn't Update the donor" });
		}
		return res
			.status(200)
			.json({ message: "Donor Updated Successfully", updatedDonor });
	} catch (error) {
		return res.status(500).json({
			success: false,
			message: error.message || "Failed to Update the donor.",
		});
	}
};
export const updateDonorStatus = async (req, res) => {
	try {
		const ALLOWED_CURRENT_STATUSES = ["Pending"];
		const ALLOWED_TARGET_STATUSES = ["Approved", "Rejected"];
		const { id } = req.params;
		const { status } = req.body;

		if (!ALLOWED_TARGET_STATUSES.includes(status)) {
			return res.status(400).json({
				success: false,
				message: `Invalid target status: ${status}`,
			});
		}

		const existingDonor = await Donor.findById(id);
		if (!existingDonor) {
			return res.status(404).json({
				success: false,
				message: "Donor record not found.",
			});
		}

		const existingDonorStatus = existingDonor.status;

		if (!ALLOWED_CURRENT_STATUSES.includes(existingDonorStatus)) {
			return res.status(400).json({
				success: false,
				message: `Cannot update status from ${existingDonorStatus} to ${status}.`,
			});
		}

		const updatedStatus = await Donor.findOneAndUpdate(
			{ _id: id },
			{ status },
			{ returnDocument: "after", runValidators: true },
		);

		if (!updatedStatus) {
			return res.status(400).json({
				success: false,
				message: "Couldn't update",
			});
		}

		return res.status(200).json({
			success: true,
			message: "Update successfully",
			updatedStatus,
		});
	} catch (err) {
		return res.status(500).json({
			success: false,
			message: err.message,
		});
	}
};

export const loginDonor = async (req, res) => {
	try {
		const { identifier, password } = req.body;
		if (!identifier || !password) {
			return res
				.status(400)
				.json({ message: "Please provide email/phone and password" });
		}

		const user = await Donor.findOne({
			$or: [{ email: identifier }, { phone: identifier }],
		});
		if (!user || !(await comparePassword(password, user.password))) {
			return res.status(400).json({ message: "Invalid credentials" });
		}
		const myReservations = await Reservation.find({ donor: user._id });

		// Generate 30-day session cookie
		const refreshToken = generateRefreshToken(user._id);
		sendTokenCookie(res, refreshToken);

		return res.status(200).json({
			message: "Login Successful",
			user: {
				id: user._id,
				fullName: user.fullName,
				email: user.email,
				bloodGroup: user.bloodGroup,
				age: user.age,
				city: user.city,
				gender: user.gender,
				address: user.address,
				state: user.state,
				country: user.country,
				pinCode: user.pinCode,
				lastDonationDate: user.lastDonationDate || null,
				myReservations,
			},
		});
	} catch (err) {
		res.status(500).json({ message: err.message });
	}
};

export const logoutDonor = async (_, res) => {
	try {
		res.clearCookie("donorRefreshToken", {
			httpOnly: true,
			sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
			secure: process.env.NODE_ENV === "production",
		});
		return res.status(200).json({ message: "Logged out successfully" });
	} catch (err) {
		return res.status(400).json({ message: err.message });
	}
};
export const getDonorHistory = async (req, res) => {
	try {
		const donorId = req.user._id; // Matching your protect middleware format

		// Use .find() to get ALL past camp registrations for the history table
		const history = await DonorCampRegistration.find({
			donor: donorId,
		})
			.populate({
				path: "camp",
				select: "campName Venue date organizerContactNumber status venue", // 👈 Make sure organizerPhone is included
			}) // Pulls campName, venue, date, etc.
			.sort({ createdAt: -1 });

		return res.status(200).json({
			success: true,
			history: history || [],
		});
	} catch (err) {
		return res.status(500).json({ message: err.message });
	}
};
