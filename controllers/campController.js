import mongoose from "mongoose";
import Camp from "../models/Camp.js";
import DonorCampRegistration from "../models/DonorCampRegistration.js";

export const createCamp = async (req, res) => {
	try {
		const {
			campName,
			venue,
			date,
			organizedBy,
			organizerContactNumber,
			status,
		} = req.body;
		if (
			!campName ||
			!venue ||
			!date ||
			!organizedBy ||
			!organizerContactNumber
		) {
			return res.status(400).json({ message: "Please provide all details" });
		}
		const existingCamp = await Camp.findOne({
			campName: campName,
			venue: venue,
			date: date,
			organizedBy: organizedBy,
			organizerContactNumber: organizerContactNumber,
		});
		if (existingCamp) {
			return res.status(400).json({ message: "Camp already exists" });
		}
		const newCamp = new Camp({
			campName: campName,
			venue: venue,
			date: date,
			organizedBy: organizedBy,
			organizerContactNumber,
			organizerContactNumber,
			status: status,
		});
		await newCamp.save();
		return res
			.status(201)
			.json({ message: "Camp is registered successfully." });
	} catch (err) {
		return res.status(400).json({ message: err.message });
	}
};
export const getAllCamps = async (req, res) => {
	try {
		const camps = await Camp.find().sort({ date: -1 }).lean(); // .lean() returns plain JavaScript objects instead of heavy Mongoose documents, making it easy to add new properties like totalDonors.

		// Single aggregation across all registrations grouped by camp reference
		const donorCounts = await DonorCampRegistration.aggregate([
			{
				$group: {
					_id: "$camp", // replace "camp" with your actual ObjectId field name
					totalDonors: { $sum: 1 },
				},
			},
		]);

		// Map camp ID -> total donor count
		const countMap = new Map(
			donorCounts.map((item) => [String(item._id), item.totalDonors]),
		);

		const campsWithDonorCount = camps.map((camp) => ({
			...camp,
			totalDonors: countMap.get(String(camp._id)) ?? 0,
		}));

		return res.status(200).json({
			success: true,
			camps: campsWithDonorCount,
		});
	} catch (error) {
		console.error("Error fetching camps:", error);
		return res.status(500).json({
			success: false,
			message: "Failed to fetch camps",
		});
	}
};
export const getCampById = async (req, res) => {
	try {
		const id = req.params.id;
		const camp = await Camp.findById(id);
		if (!camp) {
			return res.status(404).json({ message: "Camp not found" });
		}
		return res.status(200).json({
			success: true,
			id: camp._id,
			campName: camp.campName,
			venue: camp.venue,
			date: camp.date,
			organizedBy: camp.organizedBy,
			status: camp.status,
		});
	} catch (err) {
		return res.status(400).json({ message: err.message });
	}
};
export const updateCampById = async (req, res) => {
	try {
		const id = req.params.id;
		const {
			campName,
			venue,
			date,
			organizedBy,
			organizerContactNumber,
			status,
		} = req.body;
		const existingCamp = await Camp.findById(id);
		if (!existingCamp) {
			return res.status(404).json({ message: "Camp not found" });
		}
		const update = {
			campName: campName,
			venue: venue,
			date: date,
			organizedBy: organizedBy,
			organizerContactNumber: organizerContactNumber,
			status: status,
		};
		const updatedCamp = await Camp.findOneAndUpdate({ _id: id }, update);
		if (!updatedCamp) {
			return res.status(400).json({ message: "Couldn't Update the camp" });
		}
		return res.status(200).json({ message: "Camp Updated Successfully" });
	} catch (err) {
		return res.status(400).json({ message: err.message });
	}
};
export const deleteCampById = async (req, res) => {
	try {
		const { id } = req.params;

		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res.status(400).json({
				success: false,
				message: "Invalid Camp ID format.",
			});
		}

		const deletedCamp = await Camp.findByIdAndDelete(id);

		if (!deletedCamp) {
			return res.status(404).json({
				success: false,
				message: "Camp not found.",
			});
		}

		return res.status(200).json({
			success: true,
			message: "Camp deleted successfully.",
		});
	} catch (error) {
		return res.status(500).json({
			success: false,
			message: error.message || "Failed to delete Camp.",
		});
	}
};
