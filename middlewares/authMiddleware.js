import { verifyToken } from "../utils/jwtUtils.js";
import Officials from "../models/Officials.js";
export const protect = async (req, res, next) => {
	try {
		if (
			req.headers.authorization &&
			req.headers.authorization.startsWith("Bearer")
		) {
			const token = req.headers.authorization.split(" ")[1];
			if (!token) {
				return res
					.status(401)
					.json({ message: "Not authorized, no token provided" });
			}
			const decoded = verifyToken(token);
			req.user = decoded.id;
			return next();
		}
		return res
			.status(401)
			.json({ message: "Not authorized, no token provided" });
	} catch (err) {
		next(err);
	}
};
// export const protect = async (req, res, next) => {
// 	try {
// 		// Read the token directly from cookies instead of headers
// 		const token = req.cookies.donorAccessToken || req.cookies.donorRefreshToken;

// 		if (!token) {
// 			return res
// 				.status(401)
// 				.json({ message: "Not authorized, no cookie provided" });
// 		}

// 		const decoded = verifyToken(token);
// 		req.user = decoded.id;
// 		next();
// 	} catch (err) {
// 		return res.status(401).json({ message: "Not authorized, token failed" });
// 	}
// };
export const isOfficial = async (req, res, next) => {
	try {
		const user = await Officials.findById(req.user);
		if (!user) {
			return res
				.status(401)
				.json({ message: "Not authorized, user not found" });
		}
		const userRole = user.role;
		const allowedRoles = ["admin", "volunteer", "doctor"];
		if (allowedRoles.includes(userRole)) {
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
		const userRole = user.role;
		if (userRole === "admin") {
			return next();
		}
		return res.status(403).json({ message: "Access denied: Admins only." });
	} catch (err) {
		next(err);
	}
};
