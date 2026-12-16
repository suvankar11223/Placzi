import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { getJwtSecret } from "../utils/jwt.js";

const getCookieOptions = (req, { forClear = false } = {}) => {
  const forwardedProto = req.headers["x-forwarded-proto"];
  const isHttps =
    req.secure ||
    (typeof forwardedProto === "string" && forwardedProto.split(",")[0].trim() === "https") ||
    process.env.COOKIE_SECURE === "true";

  const origin = req.headers.origin;
  const host = req.headers.host;
  const isCrossOrigin =
    Boolean(origin && host) && !origin.includes(`://${host}`);

  const options = {
    httpOnly: true,
    sameSite: isCrossOrigin && isHttps ? "none" : "lax",
    secure: Boolean(isHttps),
    path: "/",
  };

  if (!forClear) {
    options.expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  }

  return options;
};

const start = async (req, res) => {
  if (req.user) {
    const safeUser = {
      id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
    };
    return res.status(200).json(new ApiResponse(200, safeUser, "User Found"));
  }
  return res.status(200).json(new ApiResponse(200, null, "User not authenticated"));
};

const registerUser = async (req, res) => {
  const { fullName, email, password } = req.body || {};

  if (!fullName?.trim() || !email?.trim() || !password) {
    return res
      .status(400)
      .json(
        new ApiError(
          400,
          "Please provide all required fields: fullName, email, and password."
        )
      );
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res
        .status(409)
        .json(new ApiError(409, "User already registered."));
    }

    const newUser = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
    });

    return res.status(201).json(
      new ApiResponse(
        201,
        {
          user: {
            id: newUser._id,
            fullName: newUser.fullName,
            email: newUser.email,
          },
        },
        "User successfully registered."
      )
    );
  } catch (err) {
    console.error("Error while creating user:", err);
    return res
      .status(500)
      .json(new ApiError(500, "Internal Server Error.", [], err.stack));
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body || {};

  if (!email?.trim() || !password) {
    return res
      .status(400)
      .json(
        new ApiError(
          400,
          "Please provide all required fields: email and password."
        )
      );
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json(new ApiError(404, "User not found."));
    }

    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
      return res.status(406).json(new ApiError(406, "Invalid credentials."));
    }

    const jwtToken = jwt.sign(
      { id: user.id },
      getJwtSecret(),
      { expiresIn: process.env.JWT_SECRET_EXPIRES_IN || "1d" }
    );

    const cookieOptions = getCookieOptions(req);

    return res
      .cookie("token", jwtToken, cookieOptions)
      .status(200)
      .json(
        new ApiResponse(
          200,
          {
            user: {
              id: user._id,
              email: user.email,
              fullName: user.fullName,
            },
          },
          "User logged in successfully."
        )
      );
  } catch (err) {
    console.error("Error during login:", err);
    return res
      .status(500)
      .json(new ApiError(500, "Internal Server Error", [], err.stack));
  }
};

const logoutUser = (req, res) => {
  return res
    .clearCookie("token", getCookieOptions(req, { forClear: true }))
    .status(200)
    .json(new ApiResponse(200, null, "User logged out successfully."));
};

export { start, loginUser, logoutUser, registerUser };
