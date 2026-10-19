import bcrypt from "bcrypt";
const saltRounds = 10;

export const hashPassword = async (textPassword) => {
	const saltedPassword = await bcrypt.hash(textPassword, saltRounds);
	return saltedPassword;
};
export const comparePassword = async (givenPassword, hashedPassword) => {
	const compareResult = await bcrypt.compare(givenPassword, hashedPassword);
	if (!compareResult) {
		throw new Error("Password not matched");
	}
	return compareResult;
};
