const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload"); // Import the multer middleware we just created

// POST endpoint for uploading prescription
router.post("/upload", upload.single("prescription"), async (req, res) => {
	try {
		if (!req.file) {
			return res
				.status(400)
				.json({ success: false, message: "No file uploaded" });
		}

		// req.file.path contains the secure URL hosted on Cloudinary
		res.status(200).json({
			success: true,
			url: req.file.path,
			message: "Prescription uploaded successfully",
		});
	} catch (error) {
		console.error("Cloudinary upload error:", error);
		res
			.status(500)
			.json({ success: false, message: "Server error during upload" });
	}
});

module.exports = router;
