import express from "express";
import {
	getAllDonors,
	registerDonor,
	getDonorById,
	updateDonorById,
	loginDonor,
	refreshAccessTokenForDonor,
	logoutDonor,
} from "../controllers/donorController.js";
import { protect } from "../middlewares/authMiddleware.js";
const router = express.Router();

router.get("/", protect, getAllDonors);
router.get("/:id", protect, getDonorById);
router.post("/register", registerDonor);
router.post("/login", loginDonor);
router.post("/logout", logoutDonor);
router.put("/update/:id", protect, updateDonorById);
router.post("/refresh", refreshAccessTokenForDonor);

export default router;
