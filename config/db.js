import mongoose from "mongoose";

const connectDB = async () => {
	try {
		const conn = await mongoose.connect(process.env.MONGO_URI);
		if (conn) {
			console.log(`MongoDB Connected: Database Name - ${conn.connection.name}`);
		}
	} catch (err) {
		console.error("Error connecting to MongoDB:", err);
		process.exit(1);
	}
};

export default connectDB;
