import axios from "axios";

/**
 * Shared Axios client for the ShopNest backend.
 * - Base URL comes from VITE_API_BASE_URL (e.g. http://localhost:5000 or https://shopnest-api.onrender.com).
 * - Adds "Authorization: Bearer <token>" automatically when the user is signed in.
 * - Long timeout: free Render instances can take ~50s to wake up after being idle.
 */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

const TOKEN_KEY = "shopnest-token";

export const tokenStorage = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch (err) {
      console.error("ShopNest: could not save session", err);
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
  },
};

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: { Accept: "application/json" },
});

api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Let AuthContext sign the user out when the server rejects their token.
let handleUnauthorized = null;
export const setUnauthorizedHandler = (fn) => {
  handleUnauthorized = fn;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const sentToken = Boolean(error.config?.headers?.Authorization);
    if (error.response?.status === 401 && sentToken && handleUnauthorized) handleUnauthorized();
    return Promise.reject(error);
  }
);

export const isRequestCanceled = (error) => axios.isCancel(error);

/** Turn an Axios error into a sentence that can be shown to the shopper. */
export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  const data = error?.response?.data;
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return [...new Set(data.errors.map((e) => e.message))].join(" ");
  }
  if (typeof data?.message === "string" && data.message) return data.message;
  if (error?.code === "ECONNABORTED") return "The server took too long to respond. Please try again.";
  if (error && !error.response) return "We couldn't reach the ShopNest server. Check your connection and try again.";
  return fallback;
}

export default api;
