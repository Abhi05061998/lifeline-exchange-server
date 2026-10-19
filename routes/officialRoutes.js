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
import { createBloodBank } from "../controllers/bloodBankController.js";
import {
	protect,
	isOfficial,
	isOfficialAdmin,
} from "../middlewares/authMiddleware.js";
const router = express.Router();

router.get("/", protect, isOfficialAdmin, getAllOfficials);
router.get("/:id", protect, getOfficialById);
router.post("/register", protect, isOfficialAdmin, registerOfficial);
router.post("/login", loginOfficial);
router.post("/logout", logoutOfficial);
router.post("/create-blood-bank", protect, isOfficialAdmin, createBloodBank);
router.put("/update/:id", protect, isOfficialAdmin, updateOfficialById);
router.put(
	"/update/blood-reservation/:id",
	protect,
	isOfficial,
	updateBloodReservationStatus,
);
router.post("/refresh", refreshAccessTokenForOfficial);
export default router;
