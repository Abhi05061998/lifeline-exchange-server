import express from "express";
import {
	donorCampRegister,
	getAllCampRegistrations,
	updateDonorCampRegistration,
} from "../controllers/donorCampRegistrationController.js";
import { protect, isOfficial } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/getAllCampRegistrations", getAllCampRegistrations);
// router.get("/getAllCampRegistrations",isOfficial,getAllCampRegistrations)
router.post("/", protect, donorCampRegister);
// router.put("/updateRegistration/:id",isOfficial, updateDonorCampRegistration);
router.put("/updateDonorCampRegistration/:id", updateDonorCampRegistration);

export default router;
