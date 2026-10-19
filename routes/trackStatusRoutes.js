import express from "express";
import { trackStatus } from "../controllers/trackStatusController.js";
const router = express.Router();

router.post("/", trackStatus);

export default router;
