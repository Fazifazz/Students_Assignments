import { apiClient } from "./client.js";

export async function registerUser(userDetails) {
  const response = await apiClient.post("/auth/register", userDetails);
  return response.data;
}

export async function loginUser(credentials) {
  const response = await apiClient.post("/auth/login", credentials);
  return response.data;
}

export function getAuthErrorMessage(error, fallback) {
  const response = error.response;
  const apiError = response?.data?.error;
  const responseType = response?.headers?.["content-type"] || "";

  if (
    !response ||
    response.status === 404 ||
    [502, 503, 504].includes(response.status) ||
    (response.status === 500 && !apiError) ||
    !responseType.includes("application/json")
  ) {
    return "The ShopNest API is unavailable or out of date. Restart the backend with `cd backend` and `npm run dev`, then restart the frontend.";
  }

  return (
    (typeof apiError === "string" ? apiError : apiError?.message) ||
    fallback
  );
}
