import express from "express";
import { chatWithLifeLineAI } from "../controllers/aiController.js";

const router = express.Router();

router.post("/chat", chatWithLifeLineAI);

export default router;
