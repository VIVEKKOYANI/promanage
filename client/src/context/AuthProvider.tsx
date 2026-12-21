import { useCallback, useEffect, useState, type ReactNode } from "react";

import type { AuthUser, LoginCredentials } from "../types/auth.types";

import { loginApi, logoutApi, refreshApi } from "../services/auth.service";

import { setAccessToken } from "../services/api";

import { AuthContext, type AuthContextType } from "./AuthContext";

// Prevent duplicate refresh requests during React StrictMode development.
let sessionRestorePromise: ReturnType<typeof refreshApi> | null = null;

const restoreSession = () => {
  if (!sessionRestorePromise) {
    sessionRestorePromise = refreshApi().finally(() => {
      sessionRestorePromise = null;
    });
  }

  return sessionRestorePromise;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore login session using the HTTP-only refresh cookie.
  // Restore login session using the HTTP-only refresh cookie.
  useEffect(() => {
    let active = true;

    restoreSession()
      .then((response) => {
        if (active) {
          setUser(response.user);
        }
      })
      .catch(() => {
        setAccessToken(null);

        if (active) {
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Handle automatic logout when refresh token becomes invalid.
  useEffect(() => {
    const handleLogout = () => {
      setUser(null);
      setAccessToken(null);
    };

    window.addEventListener("auth:logout", handleLogout);

    return () => {
      window.removeEventListener("auth:logout", handleLogout);
    };
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const response = await loginApi(credentials);
    setUser(response.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } finally {
      setUser(null);
      setAccessToken(null);
    }
  }, []);

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: Boolean(user),
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
