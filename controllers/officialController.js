import mongoose from "mongoose";
import Official from "../models/Officials.js";
import DonorCampRegistration from "../models/DonorCampRegistration.js";
import BloodReservation from "../models/BloodReservation.js";
import BloodBank from "../models/BloodBank.js";
import { dateToObjectFunction } from "../utils/dateUtils.js";
import {
	generateLoginToken,
	generateRefreshToken,
	verifyToken,
} from "../utils/jwtUtils.js";
import { comparePassword, hashPassword } from "../utils/passwordUtils.js";

export const registerOfficial = async (req, res) => {
	try {
		const { fullName, email, phone, role, password } = req.body;

		if (!fullName || !email || !phone || !role || !password) {
			return res
				.status(400)
				.json({ success: false, message: "Please provide all credentials" });
		}

		const normalizedEmail = email.trim().toLowerCase();
		const normalizedPhone = phone.trim();

		const existingOfficial = await Official.findOne({
			$or: [{ phone: normalizedPhone }, { email: normalizedEmail }],
		});

		if (existingOfficial) {
			return res.status(400).json({
				success: false,
				message: "Official with this phone number or email already exists.",
			});
		}

		const newOfficial = new Official({
			fullName: fullName.trim(),
			email: normalizedEmail,
			phone: normalizedPhone,
			role,
			password: await hashPassword(password),
		});

		await newOfficial.save();

		const loginToken = generateLoginToken(newOfficial._id);
		const refreshToken = generateRefreshToken(newOfficial._id);

		if (!loginToken || !refreshToken) {
			return res
				.status(400)
				.json({ success: false, message: "Token generation failed" });
		}

		res.cookie("officialRefreshToken", refreshToken, {
			httpOnly: true,
			maxAge: 30 * 24 * 60 * 60 * 1000,
			sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
			secure: process.env.NODE_ENV === "production",
		});

		const safeOfficial = newOfficial.toObject();
		delete safeOfficial.password;

		return res.status(201).json({
			success: true,
			message: "Official registered successfully.",
			loginToken,
			official: safeOfficial,
		});
	} catch (err) {
		return res.status(400).json({ success: false, message: err.message });
	}
};

export const getAllOfficials = async (_, res) => {
	try {
		const officials = await Official.find()
			.select("-password")
			.sort({ createdAt: -1 });

		return res.status(200).json({
			success: true,
			count: officials.length,
			data: officials,
		});
	} catch (err) {
		return res.status(400).json({ success: false, message: err.message });
	}
};

export const getOfficialById = async (req, res) => {
	try {
		const { id } = req.params;

		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res
				.status(400)
				.json({ success: false, message: "Invalid official ID" });
		}

		const official = await Official.findById(id).select("-password");

		if (!official) {
			return res
				.status(404)
				.json({ success: false, message: "Official Not Found" });
		}

		return res.status(200).json({ success: true, official });
	} catch (err) {
		return res.status(500).json({ success: false, message: err.message });
	}
};

export const updateOfficialById = async (req, res) => {
	try {
		const { id } = req.params;
		const { fullName, email, phone, role, password } = req.body;

		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res
				.status(400)
				.json({ success: false, message: "Invalid official ID" });
		}

		const existingOfficial = await Official.findById(id);
		if (!existingOfficial) {
			return res
				.status(404)
				.json({ success: false, message: "Official not found" });
		}

		const update = {};
		if (fullName !== undefined) update.fullName = fullName.trim();
		if (email !== undefined) update.email = email.trim().toLowerCase();
		if (phone !== undefined) update.phone = phone.trim();
		if (role !== undefined) update.role = role;
		if (password) update.password = await hashPassword(password);

		const updatedOfficial = await Official.findOneAndUpdate(
			{ _id: id },
			update,
			{ returnDocument: "after", runValidators: true },
		).select("-password");

		if (!updatedOfficial) {
			return res
				.status(400)
				.json({ success: false, message: "Couldn't Update the official" });
		}

		return res.status(200).json({
			success: true,
			message: "Official Updated Successfully",
			official: updatedOfficial,
		});
	} catch (err) {
		return res.status(400).json({ success: false, message: err.message });
	}
};

export const loginOfficial = async (req, res) => {
	try {
		const { identifier, password } = req.body;
		if (!identifier || !password) {
			return res
				.status(400)
				.json({ message: "Please provide email/phone and password" });
		}
		const user = await Official.findOne({
			$or: [{ email: identifier }, { phone: identifier }],
		});
		if (!user) {
			return res.status(400).json({ message: "Invalid Credentials" });
		}
		const isPasswordCorrect = await comparePassword(password, user.password);
		if (!isPasswordCorrect) {
			return res.status(400).json({ message: "Invalid Password" });
		}
		const loginToken = generateLoginToken(user._id);
		const refreshToken = generateRefreshToken(user._id);
		if (!loginToken || !refreshToken) {
			return res.status(400).json({ message: "Token generation failed" });
		}
		res.cookie("officialRefreshToken", refreshToken, {
			httpOnly: true,
			maxAge: 30 * 24 * 60 * 60 * 1000,
			sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
			secure: process.env.NODE_ENV === "production",
		});
		return res.status(200).json({
			message: "Login Successful",
			loginToken,
			user: {
				id: user._id,
				fullName: user.fullName,
				email: user.email,
				phone: user.phone,
			},
		});
	} catch (err) {
		res.status(400).json({ message: err.message });
	}
};
export const refreshAccessTokenForOfficial = async (req, res) => {
	try {
		const { officialRefreshToken } = req.cookies;
		if (!officialRefreshToken) {
			return res
				.status(401)
				.json({ message: "No refresh token, please login again" });
		}
		const decoded = verifyToken(officialRefreshToken);
		if (!decoded) {
			return res
				.status(403)
				.json({ message: "Invalid or expired refresh token" });
		}
		const newLoginToken = generateLoginToken(decoded.id);
		return res.status(200).json({ loginToken: newLoginToken });
	} catch (err) {
		return res
			.status(403)
			.json({ message: "Token Refresh Failed", error: err.message });
	}
};
export const logoutOfficial = async (_, res) => {
	try {
		res.clearCookie("officialRefreshToken", {
			httpOnly: true,
			sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
			secure: process.env.NODE_ENV === "production",
		});
		return res.status(200).json({ message: "Logged out successfully" });
	} catch (err) {
		return res.status(400).json({ message: err.message });
	}
};
export const updateDonorRegistrationStatus = async (req, res) => {
	try {
		const { id } = req.params;
		const { status, donationDate } = req.body;
		const allowedStatuses = ["Donated", "Rejected", "Cancelled"];
		if (!allowedStatuses.includes(status)) {
			return res.status(400).json({
				message:
					"Invalid status. Allowed values are: Donated, Rejected, Cancelled.",
			});
		}
		const existingRegistration = await DonorCampRegistration.findById(id);
		if (!existingRegistration) {
			return res
				.status(404)
				.json({ message: "Camp registration record not found." });
		}
		const finalStatus = status;
		let finalDonationDate;
		if (donationDate && finalStatus === "Donated") {
			finalDonationDate = dateToObjectFunction(donationDate);
		} else {
			finalDonationDate = null;
		}
		const update = {
			status: finalStatus,
			donationDate: finalDonationDate,
		};
		const updatedRegistration = await DonorCampRegistration.findOneAndUpdate(
			{ _id: id },
			update,
			{
				new: true,
			},
		);
		if (!updatedRegistration) {
			return res.status(400).json({ message: "Couldn't update" });
		}
		return res.status(200).json({
			success: true,
			message: "Update successfully",
			updatedRegistration,
		});
	} catch (err) {
		return res.status(500).json({ message: err.message });
	}
};

export const updateBloodReservationStatus = async (req, res) => {
	try {
		const ALLOWED_CURRENT_STATUSES = ["Pending", "Cross matching", "Reserved"];
		const ALLOWED_TARGET_STATUSES = [
			"Cross matching",
			"Reserved",
			"Fulfilled",
			"Rejected",
		];
		const { id } = req.params;
		const { status } = req.body;

		if (!ALLOWED_TARGET_STATUSES.includes(status)) {
			return res.status(400).json({
				success: false,
				message: `Invalid target status: ${status}`,
			});
		}

		const existingReservation = await BloodReservation.findById(id);
		if (!existingReservation) {
			return res.status(404).json({
				success: false,
				message: "Blood reservation record not found.",
			});
		}

		const existingReservationStatus = existingReservation.status;

		if (!ALLOWED_CURRENT_STATUSES.includes(existingReservationStatus)) {
			return res.status(400).json({
				success: false,
				message: `Cannot update status from ${existingReservationStatus} to ${status}.`,
			});
		}

		const updatedReservation = await BloodReservation.findOneAndUpdate(
			{ _id: id },
			{ status },
			{ runValidators: true },
		);

		if (!updatedReservation) {
			return res.status(400).json({
				success: false,
				message: "Couldn't update",
			});
		}

		if (status === "Rejected" && existingReservationStatus !== "Rejected") {
			await BloodBank.findByIdAndUpdate(existingReservation.bloodBankId, {
				$inc: {
					[`inventory.${existingReservation.bloodGroupRequired}`]:
						existingReservation.unitsNeeded,
				},
			});
		}

		return res.status(200).json({
			success: true,
			message: "Update successfully",
			updatedReservation,
		});
	} catch (err) {
		return res.status(500).json({
			success: false,
			message: err.message,
		});
	}
};
