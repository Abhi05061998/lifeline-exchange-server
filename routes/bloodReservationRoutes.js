import express from "express";
import { createReservation } from "../controllers/bloodReservationController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { getAllReservations } from "../controllers/bloodReservationController.js";
const router = express.Router();

router.post("/", createReservation);
router.get("/allReservations", getAllReservations);
export default router;
