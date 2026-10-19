import express from "express";
import { donorCampRegister } from "../controllers/donorCampRegistrationController.js";
import { protect } from "../middlewares/authMiddleware.js";
const router = express.Router();

router.post("/", protect, donorCampRegister);

export default router;
