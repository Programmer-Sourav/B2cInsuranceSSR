"use client";

import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginStarted, loginSucceeded, loginFailed, loggedOut } from "@/store/slices/authSlice";

/**
 * Encapsulates all auth *behavior* (login/logout calls + Redux wiring) so
 * components never call fetch() or dispatch() directly (SRP). Components
 * just call `login(email, password)` and read `isAuthenticated`.
 */
export function useAuth() {
  const dispatch = useDispatch();
  const { isAuthenticated, userEmail, status } = useSelector((s) => s.auth);

  const login = useCallback(
    async (email, password, tenantId) => {
      dispatch(loginStarted());
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, tenantId }),
          credentials: "include" // ensure httpOnly cookies are set
        });
        if (!res.ok) throw new Error("Login failed");
        const data = await res.json();
        dispatch(loginSucceeded({ email: data.email }));
        return true;
      } catch (err) {
        dispatch(loginFailed());
        return false;
      }
    },
    [dispatch]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    dispatch(loggedOut());
  }, [dispatch]);

  return { isAuthenticated, userEmail, status, login, logout };
}
