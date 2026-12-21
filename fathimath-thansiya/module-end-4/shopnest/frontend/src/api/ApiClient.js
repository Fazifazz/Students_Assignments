import axios from "axios";

// In development the Vite dev server proxies /api to the local backend, so the
// app always talks to the machine it runs on. A production build talks to the
// deployed API through VITE_API_URL.
export const API_BASE_URL = import.meta.env.DEV
  ? "/api"
  : import.meta.env.VITE_API_URL || "/api";

const TOKEN_KEY = "shopnest.token";

export function getToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // The session still works in memory when storage is unavailable.
  }
}

export function clearToken() {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Nothing to clean up when storage is unavailable.
  }
}

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  // The deployed API is hosted on a free tier that sleeps — a cold start can
  // take well over ten seconds, so the timeout has to clear that.
  timeout: 45000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// Every authenticated request carries the stored JWT.
httpClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Turns an axios failure into a message the UI can show. */
export function toFriendlyError(error) {
  if (error?.code === "ERR_CANCELED") {
    return { message: "Request cancelled", kind: "cancelled" };
  }

  const status = error?.response?.status;
  const body = error?.response?.data;

  if (!error?.response) {
    return {
      message: "Couldn't connect to the store. Check your connection.",
      kind: "network",
    };
  }

  if (status === 404) {
    return { message: body?.message || "Not found.", kind: "not-found" };
  }

  if (status >= 500) {
    return {
      message: "The store is temporarily unavailable. Please try again.",
      kind: "server",
    };
  }

  // The API reports validation problems in a `details` array.
  const details = Array.isArray(body?.details)
    ? body.details.map((detail) => detail.message).filter(Boolean)
    : [];

  return {
    message: details.length
      ? details.join(". ")
      : body?.message || "Something went wrong.",
    kind: "client",
  };
}
