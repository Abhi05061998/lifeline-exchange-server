import express from "express";
import {
	getAllOfficials,
	registerOfficial,
	getOfficialById,
	updateOfficialById,
	loginOfficial,
	logoutOfficial,
	refreshAccessTokenForOfficial,
	updateBloodReservationStatus,
} from "../controllers/officialController.js";
import {
	getAllDonors,
	updateDonorStatus,
} from "../controllers/donorController.js";
import {
	createBloodBank,
	deleteBloodBank,
	updateBloodBankById,
} from "../controllers/bloodBankController.js";
import {
	protect,
	isOfficial,
	isOfficialAdmin,
} from "../middlewares/authMiddleware.js";
const router = express.Router();

// router.get("/allDonors", protect,isOfficial, getAllDonors);
// router.put("/updateDonorStatus", protect,isOfficial, updateDonorStatus);
router.put("/updateDonorStatus/:id", updateDonorStatus);
router.get("/allDonors", getAllDonors);
// router.get("/", protect, isOfficialAdmin, getAllOfficials);
router.get("/", getAllOfficials);
router.get("/:id", protect, getOfficialById);
// router.post("/register", protect, isOfficialAdmin, registerOfficial);
router.post("/register", registerOfficial);
router.post("/login", loginOfficial);
router.post("/logout", logoutOfficial);
// router.post("/createBloodBank", protect, isOfficial, createBloodBank);
// router.delete("/deleteBloodBank/:id", protect, isOfficialAdmin, createBloodBank);
router.post("/createBloodBank", createBloodBank);
router.delete("/deleteBloodBank/:id", deleteBloodBank);
// router.put("/update/:id", protect, isOfficial, updateOfficialById);
router.put("/update/:id", updateOfficialById);

// I have to make update routes for official who wants to update his own profile in dashboard and other one which requires isOfficialAdmin for update other official profiles

// router.put("/update/:id", protect, isOfficialAdmin, updateBloodBankById);
router.put("/updateBloodBank/:id", updateBloodBankById);
// router.put(
// 	"/update/bloodReservation/:id",
// 	protect,
// 	isOfficial,
// 	updateBloodReservationStatus,
// );
router.put("/update/bloodReservation/:id", updateBloodReservationStatus);
router.post("/refresh", refreshAccessTokenForOfficial);

export default router;
