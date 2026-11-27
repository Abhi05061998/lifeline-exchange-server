import express from "express";
import {
	createCamp,
	getAllCamps,
	getCampById,
	updateCampById,
	deleteCampById,
} from "../controllers/campController.js";
import { protect, isOfficial } from "../middlewares/authMiddleware.js";
const router = express.Router();

router.get("/", getAllCamps);
// router.post("/create", protect, isOfficial, createCamp);
router.post("/create", createCamp);
// router.put("/update/:id", protect, isOfficial, updateCampById);
// router.delete("/delete/:id", protect, isOfficial, deleteCampById);
router.delete("/delete/:id", deleteCampById);
router.put("/update/:id", updateCampById);
router.get("/:id", getCampById);

export default router;
