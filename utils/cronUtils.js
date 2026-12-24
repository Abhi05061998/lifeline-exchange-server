import cron from "node-cron";
import BloodReservation from "../models/BloodReservation.js";
import BloodBank from "../models/BloodBank.js";

// Run this job every 5 minutes: "*/5 * * * *"
const startExpirationCron = () => {
	cron.schedule("*/5 * * * *", async () => {
		try {
			const now = new Date();
			// 1. Find all pending reservations whose deadline has passed
			const expiredReservations = await BloodReservation.find({
				status: { $in: ["Pending", "Cross matching", "Reserved"] },
				reservationDeadline: { $lte: now }, // $lte means "less than or equal to"
			});
			if (expiredReservations.length === 0) return;
			for (let reservation of expiredReservations) {
				const claimed = await BloodReservation.findOneAndUpdate(
					{
						_id: reservation._id,
						status: { $in: ["Pending", "Cross matching", "Reserved"] },
					},
					{ $set: { status: "Deadline Expired" } },
				);
				if (!claimed) continue;

				const { bloodBankId, bloodGroupRequired, unitsNeeded } = claimed;
				await BloodBank.findByIdAndUpdate(bloodBankId, {
					$inc: { [`inventory.${bloodGroupRequired}`]: unitsNeeded },
				});
			}
		} catch (err) {
			throw new Error(err.message);
		}
	});
};
export default startExpirationCron;
