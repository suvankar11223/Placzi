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
import { connectDB } from "./db/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.set("trust proxy", 1);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  "http://localhost:5001",
  "http://127.0.0.1:5001",
  "https://placzi.vercel.app",
  "https://placzi-s1si.vercel.app",
];

const parseAllowedOrigins = () => {
  const raw = process.env.ALLOWED_SITE || "";
  const configured = raw
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  return [...new Set([...DEFAULT_ALLOWED_ORIGINS, ...configured])];
};

const allowedOrigins = parseAllowedOrigins();

const isAllowedOrigin = (origin) => {
  if (!origin) {
    return true;
  }
  const normalizedOrigin = origin.replace(/\/+$/, "");
  if (allowedOrigins.includes("*") || allowedOrigins.includes(normalizedOrigin)) {
    return true;
  }
  // Allow Vercel preview deployments for Placzi
  return /^https:\/\/placzi(-[a-z0-9-]+)?\.vercel\.app$/i.test(normalizedOrigin);
};

// Support Private Network Access preflight when HTTPS origin calls localhost dev/docker server
app.use((req, res, next) => {
  if (req.headers["access-control-request-private-network"]) {
    res.setHeader("Access-Control-Allow-Private-Network", "true");
  }
  next();
});

const corsOptions = {
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS policy blocked origin: ${origin}`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
};

app.options("*", cors(corsOptions));
app.use(cors(corsOptions));

// Ensure MongoDB connection on demand for /api routes when not yet connected
app.use("/api", async (req, res, next) => {
  if (req.path === "/health" || mongoose.connection.readyState === 1) {
    return next();
  }
  if (process.env.MONGODB_URI && process.env.NODE_ENV !== "test") {
    try {
      await connectDB();
      return next();
    } catch (err) {
      return next(err);
    }
  }
  return next();
});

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

// Return JSON errors consistently for API/CORS failures
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  const statusCode = err?.statusCode || (err?.message?.startsWith("CORS policy") ? 403 : 500);
  return res.status(statusCode).json({
    success: false,
    statusCode,
    message: err?.message || "Internal Server Error",
  });
});

export default app;
