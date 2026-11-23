import BloodBank from "../models/BloodBank.js";

export const createBloodBank = async (req, res) => {
	try {
		const {
			name,
			licenseNumber,
			address,
			city,
			state,
			contactNumber,
			mapLocation,
			inventory,
		} = req.body;
		const existingBloodBank = await BloodBank.findOne({
			name: name,
			licenseNumber: licenseNumber,
		});
		if (existingBloodBank) {
			return res.status(400).json({ message: "Blood Bank already exists" });
		}
		const newBloodBank = new BloodBank({
			name,
			licenseNumber,
			address,
			city,
			state,
			contactNumber,
			mapLocation,
			inventory,
		});
		await newBloodBank.save();
		return res.status(201).json({
			success: true,
			message: "Blood Bank is created successfully",
			newBloodBank,
		});
	} catch (err) {
		if (err.code === 11000) {
			return res.status(400).json({
				success: false,
				message:
					"A blood bank with this license number or contact number already exists.",
			});
		}
		return res.status(500).json({ message: err.message });
	}
};
export const getAllBloodBanks = async (req, res) => {
	try {
		const bloodBanks = await BloodBank.find().sort({ name: 1 });
		if (bloodBanks.length === 0) {
			return res.status(404).json({ Message: "No Blood Banks are found" });
		}
		return res
			.status(200)
			.json({ success: true, count: bloodBanks.length, data: bloodBanks });
	} catch (err) {
		return res.status(500).json({ message: err.message });
	}
};
export const getBloodBankById = async (req, res) => {
	try {
		const id = req.params.id;
		const bloodBank = await BloodBank.findById(id);
		if (!bloodBank) {
			return res.status(404).json({ Message: "Blood Bank not found" });
		}
		return res.status(200).json({ success: true, data: bloodBank });
	} catch (err) {
		return res.status(500).json({ message: err.message });
	}
};
import mongoose from "mongoose";

export const deleteBloodBank = async (req, res) => {
	try {
		const { id } = req.params;

		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res.status(400).json({
				success: false,
				message: "Invalid Blood Bank ID format.",
			});
		}

		const deletedBloodBank = await BloodBank.findByIdAndDelete(id);

		if (!deletedBloodBank) {
			return res.status(404).json({
				success: false,
				message: "Blood Bank not found.",
			});
		}

		return res.status(200).json({
			success: true,
			message: "Blood Bank deleted successfully.",
		});
	} catch (error) {
		return res.status(500).json({
			success: false,
			message: error.message || "Failed to delete Blood Bank.",
		});
	}
};
export const updateBloodBankById = async (req, res) => {
	try {
		const { id } = req.params;

		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res.status(400).json({
				success: false,
				message: "Invalid Blood Bank ID format.",
			});
		}

		const {
			name,
			licenseNumber,
			address,
			city,
			state,
			contactNumber,
			mapLocation,
			inventory,
		} = req.body || {};

		const existingBloodBank = await BloodBank.findById(id);
		if (!existingBloodBank) {
			return res.status(404).json({
				success: false,
				message: "Blood Bank not found.",
			});
		}

		const update = {
			name,
			licenseNumber,
			address,
			city,
			state,
			contactNumber,
			mapLocation,
			inventory,
		};

		const updatedBloodBank = await BloodBank.findByIdAndUpdate(id, update, {
			runValidators: true,
		});

		if (!updatedBloodBank) {
			return res.status(400).json({
				success: false,
				message: "Couldn't update the Blood Bank.",
			});
		}

		return res.status(200).json({
			success: true,
			message: "Blood Bank updated successfully.",
			data: updatedBloodBank,
		});
	} catch (error) {
		return res.status(500).json({
			success: false,
			message: error.message || "Failed to update the Blood Bank.",
		});
	}
};
