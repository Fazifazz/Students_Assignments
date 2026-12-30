import axios from "axios";

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

export const apiClient = axios.create({ baseURL: apiBaseUrl });

apiClient.interceptors.request.use((request) => {
  let token = "";
  try {
    token = window.sessionStorage.getItem("shopnestToken") || "";
  } catch (storageError) {
    console.error("Unable to read the ShopNest sign-in session.", storageError);
  }
  if (token) {
    request.headers.Authorization = `Bearer ${token}`;
  }
  return request;
});
