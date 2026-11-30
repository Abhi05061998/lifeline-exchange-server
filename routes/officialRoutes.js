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

router.get("/", protect, isOfficialAdmin, getAllOfficials);
router.get("/:id", protect, getOfficialById);
router.post("/register", protect, isOfficialAdmin, registerOfficial);
router.post("/login", loginOfficial);
router.post("/logout", logoutOfficial);
// router.post("/createBloodBank", protect, isOfficialAdmin, createBloodBank);
// router.delete("/deleteBloodBank/:id", protect, isOfficialAdmin, createBloodBank);
router.post("/createBloodBank", createBloodBank);
router.delete("/deleteBloodBank/:id", deleteBloodBank);
router.put("/update/:id", protect, isOfficialAdmin, updateOfficialById);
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
