import express from "express";
import {
	getOfficialDashboard,
	updateOfficialProfile,
} from "../controllers/dashboardController.js";
import { protect, isOfficial } from "../middlewares/authMiddleware.js";

const router = express.Router();

// GET official dashboard data (Protected: must be logged in AND an official)
router.get("/official", protect, isOfficial, getOfficialDashboard);

// PUT update profile by ID (Protected: handles self-updates and admin updates securely inside controller)
router.put("/official/update/:id", protect, isOfficial, updateOfficialProfile);

// also have to include donor dashboard
export default router;
