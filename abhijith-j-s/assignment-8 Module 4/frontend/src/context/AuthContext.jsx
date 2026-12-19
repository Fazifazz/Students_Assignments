import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { isRequestCanceled, setUnauthorizedHandler, tokenStorage } from "../services/api.js";
import { fetchCurrentUser, loginRequest, registerRequest } from "../services/authService.js";

const USER_KEY = "shopnest-user";
const AuthContext = createContext(null);

// The user profile is cached so the navbar can show the name instantly on reload;
// the token itself is re-checked with GET /api/auth/me.
function loadUser() {
  try {
    const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    return user && typeof user === "object" && typeof user.email === "string" ? user : null;
  } catch {
    return null;
  }
}

function saveUser(user) {
  try {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  } catch {
    /* storage unavailable (private mode) — the session still works for this tab */
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const token = tokenStorage.get();
    return { token, user: token ? loadUser() : null };
  });
  // "checking" while a saved token is being verified with the server.
  const [status, setStatus] = useState(() => (tokenStorage.get() ? "checking" : "ready"));

  const logout = useCallback(() => {
    tokenStorage.clear();
    saveUser(null);
    setSession({ token: null, user: null });
    setStatus("ready");
  }, []);

  const startSession = useCallback(({ token, user }) => {
    tokenStorage.set(token);
    saveUser(user);
    setSession({ token, user });
    setStatus("ready");
    return user;
  }, []);

  // Any 401 on an authenticated request (expired or revoked token) signs the user out.
  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  // Verify a saved session once when the app loads.
  useEffect(() => {
    const savedToken = tokenStorage.get();
    if (!savedToken) return undefined;

    const controller = new AbortController();
    fetchCurrentUser(controller.signal)
      .then((user) => {
        if (tokenStorage.get() !== savedToken) return; // signed in/out meanwhile
        saveUser(user);
        setSession({ token: savedToken, user });
        setStatus("ready");
      })
      .catch((err) => {
        if (isRequestCanceled(err)) return;
        if (err.response?.status === 401) logout();
        else setStatus("ready"); // server unreachable: keep the cached user for now
      });

    return () => controller.abort();
  }, [logout]);

  const login = useCallback(async (credentials) => startSession(await loginRequest(credentials)), [startSession]);
  const register = useCallback(async (details) => startSession(await registerRequest(details)), [startSession]);

  const value = useMemo(
    () => ({
      user: session.user,
      token: session.token,
      isAuthenticated: Boolean(session.token && session.user),
      isAdmin: session.user?.role === "admin",
      status,
      login,
      register,
      logout,
    }),
    [session, status, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
