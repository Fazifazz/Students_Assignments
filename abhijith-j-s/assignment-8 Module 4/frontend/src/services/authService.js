import api from "./api.js";

/** POST /api/auth/login -> { token, user } */
export async function loginRequest({ email, password }) {
  const { data } = await api.post("/api/auth/login", { email, password });
  return { token: data.token, user: data.user };
}

/** POST /api/auth/register -> { token, user } (always a normal "user" account) */
export async function registerRequest({ name, email, password }) {
  const { data } = await api.post("/api/auth/register", { name, email, password });
  return { token: data.token, user: data.user };
}

/** GET /api/auth/me -> the signed-in user (used to check a saved session is still valid) */
export async function fetchCurrentUser(signal) {
  const { data } = await api.get("/api/auth/me", { signal });
  return data.user;
}
