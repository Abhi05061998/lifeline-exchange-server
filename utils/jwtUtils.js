import jwt from "jsonwebtoken";

export const generateLoginToken = (id) => {
	return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1m" });
};
export const generateRefreshToken = (id) => {
	return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};
export const verifyToken = (token) => {
	return jwt.verify(token, process.env.JWT_SECRET);
};
