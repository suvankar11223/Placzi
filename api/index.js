import app from "../Backend/src/app.js";
import { connectDB } from "../Backend/src/db/index.js";

export default async function handler(req, res) {
  if (process.env.MONGODB_URI) {
    await connectDB();
  }
  return app(req, res);
}
