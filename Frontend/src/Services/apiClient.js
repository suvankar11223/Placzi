import axios from "axios";
import { API_BASE_URL } from "@/config/config";

export const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/`,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

apiClient.interceptors.response.use(
  (response) => {
    const contentType = response?.headers?.["content-type"] || "";
    if (
      typeof response?.data === "string" &&
      (contentType.includes("text/html") ||
        response.data.trimStart().toLowerCase().startsWith("<!doctype html"))
    ) {
      const err = new Error(
        "Backend API returned HTML instead of JSON. Please deploy the Backend service and set VITE_APP_URL to its URL."
      );
      err.isHtmlResponse = true;
      return Promise.reject(err);
    }
    return response;
  },
  (error) => Promise.reject(error)
);

export const formatApiError = (error) => {
  if (error?.isHtmlResponse) {
    return error.message;
  }
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === "ERR_NETWORK" || !error?.response) {
    return "Unable to reach the server. Please verify the backend API is running.";
  }
  return error?.message || "Something Went Wrong";
};
