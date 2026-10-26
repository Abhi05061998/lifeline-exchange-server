import express from "express";
import {
	getAllBloodBanks,
	getBloodBankById,
} from "../controllers/bloodBankController.js";

const router = express.Router();

router.get("/", getAllBloodBanks);
router.get("/:id", getBloodBankById);

export default router;
