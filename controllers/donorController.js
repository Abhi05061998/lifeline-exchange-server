import Donor from "../models/Donor.js";
import { hashPassword, comparePassword } from "../utils/passwordUtils.js";
import { dateToObjectFunction } from "../utils/dateUtils.js";
import {
	generateLoginToken,
	generateRefreshToken,
	verifyToken,
} from "../utils/jwtUtils.js";
export const registerDonor = async (req, res) => {
	try {
		const {
			fullName,
			email,
			phone,
			password,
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
			!pinCode ||
			!camp
		) {
			return res
				.status(400)
				.json({ message: "Please provide all credentials" });
		}
		const existingDonor = await Donor.findOne({ phone: phone, email: email });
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
			camp,
			lastDonationDate: lastDonationDate,
		});
		await newDonor.save();
		const loginToken = generateLoginToken(newDonor._id);
		const refreshToken = generateRefreshToken(newDonor._id);
		if (!loginToken || !refreshToken) {
			return res.status(400).json({ message: "Token generation failed" });
		}
		res.cookie("donorRefreshToken", refreshToken, {
			httpOnly: true,
			maxAge: 30 * 24 * 60 * 60 * 1000,
			sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
			secure: process.env.NODE_ENV === "production",
		});
		return res
			.status(201)
			.json({ message: "Donor registered successfully.", newDonor });
	} catch (err) {
		return res.status(400).json({ error: err.message });
	}
};
export const getAllDonors = async (req, res) => {
	try {
		const donors = await Donor.find()
			.populate("camp", "campName venue date")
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
	const updatedDonor = await Donor.findOneAndUpdate({ _id: id }, update, {
		new: true,
	});
	if (!updatedDonor) {
		return res.status(400).json({ message: "Couldn't Update the donor" });
	}
	return res
		.status(200)
		.json({ message: "Donor Updated Successfully", updatedDonor });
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
		res.cookie("donorRefreshToken", refreshToken, {
			httpOnly: true,
			maxAge: 30 * 24 * 60 * 60 * 1000,
			sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
			secure: process.env.NODE_ENV === "production",
		});
		return res.status(200).json({
			message: "Login Successful",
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
export const refreshAccessTokenForDonor = async (req, res) => {
	try {
		const { donorRefreshToken } = req.cookies;
		if (!donorRefreshToken) {
			return res
				.status(401)
				.json({ message: "No refresh token, please login again" });
		}
		const decoded = verifyToken(donorRefreshToken);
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
export const logoutDonor = async (req, res) => {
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
