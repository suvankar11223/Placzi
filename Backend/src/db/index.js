import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError.js";

let cachedConnectionPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new ApiError(
      500,
      "MONGODB_URI environment variable is required to connect to MongoDB."
    );
  }

  if (!cachedConnectionPromise) {
    cachedConnectionPromise = mongoose
      .connect(mongoUri)
      .then((conn) => {
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        return conn;
      })
      .catch((err) => {
        cachedConnectionPromise = null;
        throw new ApiError(
          500,
          `Database connection failed: ${err.message}`,
          [],
          err.stack
        );
      });
  }

  return cachedConnectionPromise;
};

export { connectDB };
