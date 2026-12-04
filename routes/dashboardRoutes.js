import express from "express";
import {
	getOfficialDashboard,
	updateOfficialProfile,
	getDonorDashboard,
	updateDonorProfile,
} from "../controllers/dashboardController.js";
import {
	protect,
	protectOfficial,
	isOfficial,
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// GET official dashboard data (Protected: must be logged in AND an official)
router.get("/official", protectOfficial, isOfficial, getOfficialDashboard);

// PUT update profile by ID (Protected: handles self-updates and admin updates securely inside controller)
router.put(
	"/official/update/:id",
	protectOfficial,
	isOfficial,
	updateOfficialProfile,
);

// also have to include donor dashboard
router.get("/donor", protect, getDonorDashboard);
router.put("/donor/update", protect, updateDonorProfile);
export default router;
