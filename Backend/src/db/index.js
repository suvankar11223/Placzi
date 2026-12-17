import dns from "node:dns";
import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError.js";

let cachedConnectionPromise = null;

const connectWithFallbackDns = async (mongoUri) => {
  try {
    return await mongoose.connect(mongoUri);
  } catch (err) {
    // Some Windows/local DNS resolvers reject SRV lookups required by mongodb+srv://
    if (
      mongoUri.startsWith("mongodb+srv://") &&
      (err?.message?.includes("querySrv") || err?.code === "ECONNREFUSED")
    ) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
      return await mongoose.connect(mongoUri);
    }
    throw err;
  }
};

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
    cachedConnectionPromise = connectWithFallbackDns(mongoUri)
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
