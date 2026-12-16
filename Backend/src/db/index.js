import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError.js";

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new ApiError(
      500,
      "MONGODB_URI environment variable is required to connect to MongoDB."
    );
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    throw new ApiError(500, `Database connection failed: ${err.message}`, [], err.stack);
  }
};

export { connectDB };
