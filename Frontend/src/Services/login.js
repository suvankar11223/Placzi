import { apiClient, formatApiError } from "./apiClient";

const startUser = async () => {
  try {
    const response = await apiClient.get("users/");
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const registerUser = async (data) => {
  try {
    const response = await apiClient.post("users/register", data);
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const loginUser = async (data) => {
  try {
    const response = await apiClient.post("users/login", data);
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

const logoutUser = async () => {
  try {
    const response = await apiClient.get("users/logout");
    return response.data;
  } catch (error) {
    throw new Error(formatApiError(error));
  }
};

export { startUser, registerUser, loginUser, logoutUser };
