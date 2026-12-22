import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { loginUser, registerUser } from "../api/auth.js";

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const storedUser = window.sessionStorage.getItem("shopnestUser");
    return storedUser ? JSON.parse(storedUser) : null;
  } catch (error) {
    console.error("Unable to read the ShopNest user session.", error);
    return null;
  }
}

function storeSession(result) {
  try {
    window.sessionStorage.setItem("shopnestToken", result.token);
    window.sessionStorage.setItem("shopnestUser", JSON.stringify(result.user));
  } catch (error) {
    console.error("Unable to persist the ShopNest user session.", error);
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const register = useCallback(async (credentials) => {
    const result = await registerUser(credentials);
    storeSession(result);
    setUser(result.user);
    return result;
  }, []);

  const login = useCallback(async (credentials) => {
    const result = await loginUser(credentials);
    storeSession(result);
    setUser(result.user);
    return result;
  }, []);

  const logout = useCallback(() => {
    try {
      window.sessionStorage.removeItem("shopnestToken");
      window.sessionStorage.removeItem("shopnestUser");
    } catch (error) {
      console.error("Unable to clear the ShopNest user session.", error);
    }
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, register, login, logout }),
    [user, register, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return context;
}
