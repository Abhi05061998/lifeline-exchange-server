import { verifyToken } from "../utils/jwtUtils.js";
import Officials from "../models/Officials.js";

// Existing donor middleware — completely untouched
export const protect = async (req, res, next) => {
	try {
		const token = req.cookies.donorRefreshToken;

		if (!token) {
			return res
				.status(401)
				.json({ message: "Not authorized, no session found" });
		}

		const decoded = verifyToken(token);
		req.user = { _id: decoded.id };
		next();
	} catch (err) {
		return res
			.status(401)
			.json({ message: "Session expired, please login again" });
	}
};

// Dedicated middleware for official routes
export const protectOfficial = async (req, res, next) => {
	try {
		const token = req.cookies.officialRefreshToken; // match your exact official cookie name

		if (!token) {
			return res
				.status(401)
				.json({ message: "Not authorized, no official session found" });
		}

		const decoded = verifyToken(token);
		req.user = { _id: decoded.id };
		next();
	} catch (err) {
		return res
			.status(401)
			.json({ message: "Official session expired, please login again" });
	}
};

export const isOfficial = async (req, res, next) => {
	try {
		const user = await Officials.findById(req.user);
		if (!user) {
			return res
				.status(401)
				.json({ message: "Not authorized, user not found" });
		}
		const allowedRoles = ["admin", "volunteer", "doctor"];
		if (allowedRoles.includes(user.role)) {
			return next();
		}
		return res.status(403).json({ message: "Access denied: Officials only." });
	} catch (err) {
		next(err);
	}
};

export const isOfficialAdmin = async (req, res, next) => {
	try {
		const user = await Officials.findById(req.user);
		if (user && user.role === "admin") {
			return next();
		}
		return res.status(403).json({ message: "Access denied: Admins only." });
	} catch (err) {
		next(err);
	}
};
