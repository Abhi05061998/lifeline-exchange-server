import express from "express";
import { getAllBloodBanks } from "../controllers/bloodBankController.js";

const router = express.Router();

router.get("/", getAllBloodBanks);

export default router;
