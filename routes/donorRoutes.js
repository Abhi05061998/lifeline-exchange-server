import express from "express";
import {
	registerDonor,
	loginDonor,
	logoutDonor,
	getDonorHistory,
} from "../controllers/donorController.js";
import { protect } from "../middlewares/authMiddleware.js";
const router = express.Router();

router.post("/register", registerDonor);
router.post("/login", loginDonor);
router.post("/logout", logoutDonor);
router.get("/donationHistory", protect, getDonorHistory);
router.get("/profileStats", protect, getDonorHistory);
export default router;
