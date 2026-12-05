import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import startExpirationCron from "./utils/cronUtils.js";
import connectDB from "./config/db.js";
import donorRoutes from "./routes/donorRoutes.js";
import officialRoutes from "./routes/officialRoutes.js";
import campRoutes from "./routes/campRoutes.js";
import donorCampRegistrationRoutes from "./routes/donorCampRegistrationRoutes.js";
import trackStatusRoutes from "./routes/trackStatusRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import bloodReservationRoutes from "./routes/bloodReservationRoutes.js";
import bloodBankRoutes from "./routes/bloodBankRoutes.js";
import prescriptionRoutes from "./routes/prescriptionRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
dotenv.config();

connectDB().then(() => startExpirationCron());

const app = express();

app.use(
	cors({
		origin: "http://localhost:5173",
		credentials: true,
	}),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/donors", donorRoutes);
app.use("/api/officials", officialRoutes);
app.use("/api/camps", campRoutes);
app.use("/api/donorCampRegister", donorCampRegistrationRoutes);
app.use("/api/trackStatus", trackStatusRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/bloodReservations", bloodReservationRoutes);
app.use("/api/bloodBanks", bloodBankRoutes);
app.use("/api/upload", prescriptionRoutes);
app.use("/api/ai", aiRoutes);

app.listen(process.env.PORT, () => {
	console.log(`Server is running on port ${process.env.PORT}`);
});
