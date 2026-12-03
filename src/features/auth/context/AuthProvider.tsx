"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { apiRequest, parseApiResponse, withAuthRequestDeadline } from "../auth-api";
import { registrationReferral, clearReferralCookie } from "@/features/referrals/referral-cookie";
import { ReferralCommunity } from "@/features/referrals/referral-community";
import type { AuthResponse, AuthStatus, AuthUser } from "../auth.types";
import {
  AuthContext,
  type AuthContextValue,
  type LoginInput,
  type RegisterInput,
} from "./AuthContext";

function jsonInit(method: string, body: unknown): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

const LOGOUT_SIGNAL = "moc-maria:logout-all";
const SESSION_CHECK_MS = 60_000;

async function withSessionLock<T>(work: () => Promise<T>): Promise<T> {
  // Serialize refresh rotations across tabs sharing the same browser cookie.
  return typeof navigator !== "undefined" && navigator.locks
    ? await navigator.locks.request("moc-maria:refresh", work)
    : work();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const authenticatedId = useRef<string | null>(null);
  const authRevision = useRef(0);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [newMemberId, setNewMemberId] = useState<string | null>(null);
  const refreshPromise = useRef<Promise<AuthResponse | null> | null>(null);

  useEffect(() => {
    // Only suppress the independent HTML/CSS recovery after bootstrap has
    // actually settled. A hydration failure leaves the recovery link usable.
    if (status !== "loading") document.body.setAttribute("data-moc-auth-settled", "");
    else document.body.removeAttribute("data-moc-auth-settled");
    return () => document.body.removeAttribute("data-moc-auth-settled");
  }, [status]);

  const applyAuth = useCallback(
    (auth: AuthResponse | null) => {
      authRevision.current += 1;
      const nextId = auth?.user.id ?? null;
      if (authenticatedId.current !== nextId) {
        queryClient.clear();
        setNewMemberId(null);
      }
      authenticatedId.current = nextId;
      setAccessToken(auth?.accessToken ?? null);
      setUser(auth?.user ?? null);
      setStatus(auth ? "authenticated" : "anonymous");
    },
    [queryClient],
  );

  const refresh = useCallback(async (): Promise<AuthResponse | null> => {
    if (refreshPromise.current) return refreshPromise.current;

    const startedAtRevision = authRevision.current;
    refreshPromise.current = (async () => {
      const auth = await withSessionLock(() =>
        withAuthRequestDeadline(async (signal) => {
          const response = await apiRequest("/auth/refresh", { method: "POST", signal });
          if (response.status === 401) return null;
          return parseApiResponse<AuthResponse>(response);
        }),
      );
      // A slow refresh started before login/logout must not overwrite the
      // newer result, especially on high-latency Safari connections.
      if (authRevision.current === startedAtRevision) applyAuth(auth);
      return auth;
    })().finally(() => {
      refreshPromise.current = null;
    });

    return refreshPromise.current;
  }, [applyAuth]);

  const retrySession = useCallback(async (): Promise<void> => {
    setStatus((previous) => (previous === "authenticated" ? previous : "loading"));
    try {
      await refresh();
    } catch {
      // Network and CORS failures are not proof that a session expired.
      // Let the user retry rather than redirecting them to login forever.
      setStatus((previous) => (previous === "authenticated" ? previous : "unavailable"));
    }
  }, [refresh]);

  useEffect(() => {
    void refresh().catch(() =>
      setStatus((previous) => (previous === "authenticated" ? previous : "unavailable")),
    );
  }, [refresh]);

  const login = useCallback(
    async (input: LoginInput): Promise<AuthResponse> => {
      const auth = await withAuthRequestDeadline(async (signal) => {
        const response = await apiRequest("/auth/login", { ...jsonInit("POST", input), signal });
        return parseApiResponse<AuthResponse>(response);
      }, 15_000);
      applyAuth(auth);
      return auth;
    },
    [applyAuth],
  );

  const googleLogin = useCallback(
    async (input: {
      credential: string;
      password?: string;
      referralCode?: string;
    }): Promise<AuthResponse & { newAccount: boolean }> => {
      const { referralCode, ...account } = input;
      const auth = await withAuthRequestDeadline(async (signal) => {
        const response = await apiRequest("/auth/google", {
          ...jsonInit("POST", { ...account, ...registrationReferral(referralCode) }),
          signal,
        });
        return parseApiResponse<AuthResponse & { newAccount: boolean }>(response);
      }, 20_000);
      applyAuth(auth);
      if (auth.newAccount) {
        clearReferralCookie();
        setNewMemberId(auth.user.id);
      }
      return auth;
    },
    [applyAuth],
  );

  const register = useCallback(
    async (input: RegisterInput): Promise<AuthResponse> => {
      const { referralCode, ...account } = input;
      const auth = await withAuthRequestDeadline(async (signal) => {
        const response = await apiRequest("/auth/register", {
          ...jsonInit("POST", { ...account, ...registrationReferral(referralCode) }),
          signal,
        });
        return parseApiResponse<AuthResponse>(response);
      }, 20_000);
      applyAuth(auth);
      clearReferralCookie();
      setNewMemberId(auth.user.id);
      return auth;
    },
    [applyAuth],
  );

  const logoutAll = useCallback(async (): Promise<void> => {
    const userId = authenticatedId.current;
    let token = accessToken ?? (await refresh())?.accessToken;
    if (token) {
      let response = await apiRequest("/auth/logout-all", { method: "POST" }, token);
      if (response.status === 401) {
        token = (await refresh())?.accessToken;
        if (!token) {
          applyAuth(null);
          return;
        }
        response = await apiRequest("/auth/logout-all", { method: "POST" }, token);
      }
      await parseApiResponse<void>(response);
    }
    applyAuth(null);
    try {
      if (userId) localStorage.setItem(LOGOUT_SIGNAL, JSON.stringify({ userId, at: Date.now() }));
    } catch {
      // Private-mode storage may be unavailable; the backend still revokes all sessions.
    }
  }, [accessToken, applyAuth, refresh]);
  const logout = logoutAll;

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== LOGOUT_SIGNAL || !event.newValue) return;
      try {
        const signal = JSON.parse(event.newValue) as { userId?: string };
        if (signal.userId && signal.userId === authenticatedId.current) applyAuth(null);
      } catch {
        // Ignore unrelated or malformed storage values.
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [applyAuth]);

  useEffect(() => {
    if (status !== "authenticated" || !accessToken) return;
    let active = true;
    let checking = false;
    async function checkSession() {
      if (!active || checking || document.visibilityState === "hidden") return;
      checking = true;
      const revision = authRevision.current;
      try {
        const response = await withAuthRequestDeadline((signal) =>
          apiRequest("/auth/me", { method: "GET", cache: "no-store", signal }, accessToken!),
        );
        if (active && revision === authRevision.current && response.status === 401) await refresh();
      } catch {
        // A network outage is not a logout.
      } finally {
        checking = false;
      }
    }
    const timer = window.setInterval(() => void checkSession(), SESSION_CHECK_MS);
    const onVisible = () => void checkSession();
    window.addEventListener("focus", onVisible);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onVisible);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", onVisible);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onVisible);
    };
  }, [status, accessToken, refresh]);

  const authFetch = useCallback(
    async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
      let token = accessToken;
      if (!token) {
        const refreshed = await refresh();
        token = refreshed?.accessToken ?? null;
      }
      if (!token) {
        throw new Error("AUTH_REQUIRED");
      }

      let response = await apiRequest(path, init, token);
      if (response.status === 401) {
        const refreshed = await refresh();
        if (!refreshed) throw new Error("AUTH_REQUIRED");
        response = await apiRequest(path, init, refreshed.accessToken);
      }
      return parseApiResponse<T>(response);
    },
    [accessToken, refresh],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      accessToken,
      login,
      googleLogin,
      register,
      logout,
      logoutAll,
      refresh,
      retrySession,
      authFetch,
    }),
    [
      status,
      user,
      accessToken,
      login,
      googleLogin,
      register,
      logout,
      logoutAll,
      refresh,
      retrySession,
      authFetch,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      {newMemberId && user?.id === newMemberId && (
        <ReferralCommunity key={newMemberId} onDismiss={() => setNewMemberId(null)} />
      )}
    </AuthContext.Provider>
  );
}
