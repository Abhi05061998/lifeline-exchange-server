import express from "express";
import {
	getAllOfficials,
	registerOfficial,
	getOfficialById,
	updateOfficialById,
	loginOfficial,
	logoutOfficial,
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
	protectOfficial,
	isOfficial,
	isOfficialAdmin,
} from "../middlewares/authMiddleware.js";
const router = express.Router();

router.get("/allDonors", protectOfficial, isOfficial, getAllDonors);
router.put(
	"/updateDonorStatus",
	protectOfficial,
	isOfficial,
	updateDonorStatus,
);
router.get("/", protectOfficial, isOfficialAdmin, getAllOfficials);
router.get("/:id", protectOfficial, isOfficial, getOfficialById);
router.post("/register", protectOfficial, isOfficialAdmin, registerOfficial);
router.post("/login", loginOfficial);
router.post("/logout", logoutOfficial);
router.post("/createBloodBank", protectOfficial, isOfficial, createBloodBank);
router.delete(
	"/deleteBloodBank/:id",
	protectOfficial,
	isOfficialAdmin,
	deleteBloodBank,
);
router.put("/update/:id", protectOfficial, isOfficial, updateOfficialById);
router.put(
	"/updateBloodBank/:id",
	protectOfficial,
	isOfficial,
	updateBloodBankById,
);
router.put(
	"/update/bloodReservation/:id",
	protectOfficial,
	isOfficial,
	updateBloodReservationStatus,
);

export default router;
