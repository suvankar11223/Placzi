import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { getJwtSecret } from "../utils/jwt.js";

const isUserAvailable = async (req, res, next) => {
  const { token } = req.cookies || {};

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decodedToken = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decodedToken.id).select("-password");

    if (!user) {
      req.user = null;
      return next();
    }

    req.user = user;
    return next();
  } catch (err) {
    req.user = null;
    return next();
  }
};

const requireAuth = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json(new ApiError(401, "Authentication required."));
  }
  return next();
};

export { isUserAvailable, requireAuth };
