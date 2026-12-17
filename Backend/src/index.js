import { config } from "dotenv";
config();

import app from "./app.js";
import { connectDB } from "./db/index.js";

const PORT = Number(process.env.PORT) || 5001;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

connectDB().catch((err) => {
  console.error("Initial MongoDB connection failed (server staying up):", err.message);
});
