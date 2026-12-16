const getJwtSecret = () => {
  if (process.env.JWT_SECRET_KEY) {
    return process.env.JWT_SECRET_KEY;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET_KEY environment variable is required in production");
  }
  return "placzi-dev-jwt-secret-change-in-production";
};

export { getJwtSecret };
