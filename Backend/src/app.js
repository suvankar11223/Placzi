import { config } from "dotenv";
config();

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import mongoose from "mongoose";
import userRouter from "./routes/user.routes.js";
import resumeRouter from "./routes/resume.routes.js";
import chatRouter from "./ai/routes/chat.route.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.set("trust proxy", 1);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const parseAllowedOrigins = () => {
  const raw = process.env.ALLOWED_SITE || "";
  const configured = raw
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  if (configured.length > 0) {
    return configured;
  }

  // Safe local development defaults when ALLOWED_SITE is not configured
  return [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
    "http://localhost:5001",
    "http://127.0.0.1:5001",
  ];
};

const allowedOrigins = parseAllowedOrigins();

const corsOptions = {
  origin: (origin, callback) => {
    // Allow same-origin requests, curl/server-to-server, and healthchecks without an Origin header
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.replace(/\/+$/, "");
    if (allowedOrigins.includes("*") || allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS policy blocked origin: ${origin}`));
  },
  credentials: true,
};

app.use(cors(corsOptions));

app.get(["/health", "/api/health"], (req, res) => {
  const dbReadyState = mongoose.connection.readyState;
  res.status(200).json({
    status: "ok",
    dbConnected: dbReadyState === 1,
    dbReadyState,
    uptime: process.uptime(),
  });
});

app.use("/api/users", userRouter);
app.use("/api/resumes", resumeRouter);
app.use("/api/ai", chatRouter);

// Serve built frontend assets when present (unified full-stack / Docker deployment)
const resolvePublicDir = () => {
  const candidates = [
    process.env.PUBLIC_DIR,
    path.resolve(__dirname, "../public"),
    path.resolve(__dirname, "../../Frontend/dist"),
  ].filter(Boolean);

  return candidates.find((dir) => fs.existsSync(path.join(dir, "index.html")));
};

const publicDir = resolvePublicDir();
if (publicDir) {
  app.use(express.static(publicDir));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/") || req.path === "/api" || req.path === "/health") {
      return next();
    }
    return res.sendFile(path.join(publicDir, "index.html"));
  });
}

export default app;
