import axios from "axios";
import { API_BASE_URL } from "@/config/config";

export const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/`,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

export const formatApiError = (error) => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === "ERR_NETWORK" || !error?.response) {
    return "Unable to reach the server. Please verify the backend API is running.";
  }
  return error?.message || "Something Went Wrong";
};
