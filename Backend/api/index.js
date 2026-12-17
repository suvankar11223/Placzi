import app from "../src/app.js";
import { connectDB } from "../src/db/index.js";

export default async function handler(req, res) {
  if (process.env.MONGODB_URI) {
    await connectDB();
  }
  return app(req, res);
}
