import express from "express";
import {
	donorCampRegister,
	markRegistrationAsDonated,
} from "../controllers/donorCampRegistrationController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/", protect, donorCampRegister);
router.patch("/markRegistrations", markRegistrationAsDonated);

export default router;
