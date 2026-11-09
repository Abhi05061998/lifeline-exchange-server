import express from "express";
import {
	registerDonor,
	loginDonor,
	logoutDonor,
} from "../controllers/donorController.js";
import { protect } from "../middlewares/authMiddleware.js";
const router = express.Router();

router.post("/register", registerDonor);
router.post("/login", loginDonor);
router.post("/logout", logoutDonor);

export default router;
