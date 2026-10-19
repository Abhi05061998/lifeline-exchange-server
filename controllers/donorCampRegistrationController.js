import DonorCampRegistration from "../models/DonorCampRegistration.js";
import Camp from "../models/Camp.js";

export const donorCampRegister = async (req, res) => {
	try {
		const donorId = req.user._id;
		const { camp: campId } = req.body;
		const activeRegistration = await DonorCampRegistration.findOne({
			donor: donorId,
			status: "Not Donated",
		});
		if (activeRegistration) {
			return res
				.status(400)
				.json({ message: "You have already registered for an active camp" });
		} else {
			const campName = await Camp.findOne({
				_id: campId,
			});
			const campStatus = campName.status;
			if (["Upcoming", "Ongoing"].includes(campStatus)) {
				const lastDonation = await DonorCampRegistration.findOne({
					donor: donorId,
					status: "Donated",
				}).sort({ donationDate: -1 });

				if (lastDonation === null) {
					const newRegistration = new DonorCampRegistration({
						donor: donorId,
						camp: campId,
					});
					await newRegistration.save();
					return res.status(201).json({
						success: true,
						message: "Successfully registered for the camp!",
						newRegistration,
					});
				} else {
					const lastDate = new Date(lastDonation.donationDate);
					const currentDate = new Date();
					const diffTime = currentDate - lastDate;
					const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
					if (diffDays > 90) {
						const newRegistration = new DonorCampRegistration({
							donor: donorId,
							camp: campId,
						});
						await newRegistration.save();
						return res.status(201).json({
							success: true,
							message: "Successfully registered for the camp!",
							newRegistration,
						});
					} else {
						const daysRemaining = 90 - diffDays;
						return res.status(400).json({
							message: `You are in your 90-day recovery cooldown period. You can register again in ${daysRemaining} days.`,
						});
					}
				}
			} else {
				return res
					.status(400)
					.json({ message: "The Camp is already completed" });
			}
		}
	} catch (err) {
		return res.status(500).json({ message: err.message });
	}
};
