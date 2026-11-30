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
				// 2. Update reservation status to Deadline Expired
				reservation.status = "Deadline Expired";
				await reservation.save();
				// 3. Refund the units back to the Blood Bank using bracket notation
				const { bloodBankId, bloodGroupRequired, unitsNeeded } = reservation;
				await BloodBank.findByIdAndUpdate(bloodBankId, {
					$inc: { [`inventory.${bloodGroupRequired}`]: unitsNeeded }, // $inc is used to increment the value of a field in MongoDB. Here, it increments the inventory of the specific blood group by the number of units needed.
				});
			}
		} catch (err) {
			throw new Error(err.message);
		}
	});
};
export default startExpirationCron;
