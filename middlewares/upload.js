import dotenv from "dotenv";
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary-v2";
import multer from "multer";
dotenv.config();
// Configure Cloudinary credentials
cloudinary.config({
	cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
	api_key: process.env.CLOUDINARY_API_KEY,
	api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Set up storage engine for Multer
const storage = new CloudinaryStorage({
	cloudinary: cloudinary,
	params: {
		folder: "lifeline_exchange_prescriptions",
		resource_type: "auto", // Handles images and PDFs seamlessly
		format: "jpg",
		public_id: (req, file) =>
			`prescription_${Date.now()}_${file.originalname.split(".")[0]}`,
	},
});

export const upload = multer({ storage: storage });
