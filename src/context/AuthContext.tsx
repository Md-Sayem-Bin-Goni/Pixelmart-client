"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  ACCOUNT_BLOCKED_EVENT,
  apiFetch,
  isApiForbiddenError,
  isBlockedAccountError,
} from "@/lib/api-client";
import { clearStoredCart } from "@/lib/cart-storage";
import { UserProfile } from "@/types";

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  isBlocked: boolean;
  accountError: string | null;
  refreshSession: () => Promise<void>;
  clearUser: () => void;
  signOut: () => Promise<void>;
}

const DEFAULT_BLOCKED_MESSAGE =
  "Your account has been suspended by a PixelMart administrator.";

const AuthContext = createContext<AuthContextValue | null>(null);

function clearClientAccountData() {
  if (typeof window === "undefined") return;

  clearStoredCart();

  try {
    const keysToRemove: string[] = [];
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (key && key.startsWith("pixelmart_dashboard")) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // ignore storage access errors
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBlocked, setIsBlocked] = useState(false);
  const [accountError, setAccountError] = useState<string | null>(null);

  const refreshSession = async () => {
    try {
      const res = await apiFetch<UserProfile>("/api/users/me");
      const nextUser = res.data ?? null;

      setUser(nextUser);
      if (nextUser?.isBlocked) {
        setIsBlocked(true);
        setAccountError(DEFAULT_BLOCKED_MESSAGE);
        clearClientAccountData();
      } else {
        setIsBlocked(false);
        setAccountError(null);
      }
    } catch (err) {
      setUser(null);

      if (isBlockedAccountError(err) || isApiForbiddenError(err)) {
        const message =
          err instanceof Error && err.message
            ? err.message
            : DEFAULT_BLOCKED_MESSAGE;
        setIsBlocked(true);
        setAccountError(message);
        clearClientAccountData();
      } else {
        setIsBlocked(false);
        setAccountError(null);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      void refreshSession();
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const handleAccountBlocked = (event: Event) => {
      const detail = (event as CustomEvent<{ message?: string }>).detail;
      setUser(null);
      setIsBlocked(true);
      setAccountError(detail?.message || DEFAULT_BLOCKED_MESSAGE);
      clearClientAccountData();
    };

    window.addEventListener(ACCOUNT_BLOCKED_EVENT, handleAccountBlocked);
    return () =>
      window.removeEventListener(ACCOUNT_BLOCKED_EVENT, handleAccountBlocked);
  }, []);

  const clearUser = () => {
    clearStoredCart();
    setUser(null);
    setIsBlocked(false);
    setAccountError(null);
  };

  const signOut = async () => {
    // Reset the client-side cart immediately so the badge/items can never
    // linger from the signed-in session while the request is in flight.
    clearStoredCart();
    setUser(null);
    try {
      await apiFetch("/api/auth/sign-out", { method: "POST" });
    } finally {
      setIsBlocked(false);
      setAccountError(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isBlocked,
        accountError,
        refreshSession,
        clearUser,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
