import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { sendOtp, verifyOtp } from "../api/authApi";
import { setAuthToken } from "../api/client";
import { getMe } from "../api/userApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const raw = localStorage.getItem("vyapaari_session");
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (session?.access_token) {
      setAuthToken(session.access_token);
      localStorage.setItem("vyapaari_session", JSON.stringify(session));
    } else {
      setAuthToken(null);
      localStorage.removeItem("vyapaari_session");
    }
  }, [session]);

  useEffect(() => {
    if (!session?.access_token) return;
    getMe()
      .then((user) => {
        setSession((prev) => (prev ? { ...prev, user } : prev));
      })
      .catch(() => {});
  }, [session?.access_token]);

  async function requestOtp(phone) {
    return sendOtp(phone);
  }

  async function loginWithOtp({ phone, otp, role, name }) {
    const data = await verifyOtp(phone, otp, role, name);
    setSession(data);
    return data;
  }

  function logout() {
    setSession(null);
  }

  const value = useMemo(
    () => ({
      user: session?.user || null,
      token: session?.access_token || null,
      isAuthenticated: Boolean(session?.access_token),
      requestOtp,
      loginWithOtp,
      logout,
    }),
    [session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
