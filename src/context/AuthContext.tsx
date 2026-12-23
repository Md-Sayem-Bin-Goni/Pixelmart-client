"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  ACCOUNT_BLOCKED_EVENT,
  apiFetch,
  isApiForbiddenError,
  isBlockedAccountError,
} from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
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

function removePrefixedStorageKeys(storage: Storage) {
  try {
    const keysToRemove: string[] = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key && key.startsWith("pixelmart_")) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => storage.removeItem(key));
  } catch {
    // ignore storage access errors
  }
}

function clearClientAccountData() {
  if (typeof window === "undefined") return;

  clearStoredCart();
  removePrefixedStorageKeys(window.localStorage);
  removePrefixedStorageKeys(window.sessionStorage);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBlocked, setIsBlocked] = useState(false);
  const [accountError, setAccountError] = useState<string | null>(null);

  const refreshSession = async () => {
    try {
      // Check the Better Auth session first so public pages do not fire a
      // noisy 401 request to /api/users/me for signed-out visitors.
      const session = await authClient.getSession();
      if (!session?.data?.user) {
        setUser(null);
        setIsBlocked(false);
        setAccountError(null);
        return;
      }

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
    clearClientAccountData();
    setUser(null);
    setIsBlocked(false);
    setAccountError(null);
  };

  const signOut = async () => {
    // Reset cached user/cart state immediately so nothing lingers while the
    // sign-out request is in flight or if the server session already expired.
    clearClientAccountData();
    setUser(null);
    setIsBlocked(false);
    setAccountError(null);
    try {
      await authClient.signOut();
    } catch {
      // Best-effort server sign-out; local state is already cleared.
    } finally {
      clearClientAccountData();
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
