import express from "express";
import {
	createCamp,
	getAllCamp,
	getCampById,
	updateCampById,
} from "../controllers/campController.js";
import { protect, isOfficial } from "../middlewares/authMiddleware.js";
const router = express.Router();

router.get("/", getAllCamp);
// router.post("/create", protect, isOfficial, createCamp);
router.post("/create", createCamp);
// router.put("/update/:id", protect, isOfficial, updateCampById);
router.put("/update/:id", updateCampById);
router.get("/:id", getCampById);

export default router;
