"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, apiRequest, parseApiResponse, withAuthRequestDeadline } from "../auth-api";
import { useAuth } from "../hooks/useAuth";
import { safeReturnTo } from "../return-to";
import type { AuthContextValue } from "../context/AuthContext";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
type GoogleLogin = NonNullable<AuthContextValue["googleLogin"]>;
type Credential = { credential?: string };
type GoogleIdentity = {
  initialize(config: {
    client_id: string;
    callback: (response: Credential) => void;
    nonce: string;
    ux_mode: "popup";
    auto_select: false;
  }): void;
  renderButton(
    target: HTMLElement,
    config: {
      type: "standard";
      theme: "outline";
      size: "large";
      shape: "rectangular";
      text: "continue_with";
      width: number;
      locale: string;
    },
  ): void;
};

function googleIdentity(): GoogleIdentity | undefined {
  return (window as Window & { google?: { accounts?: { id?: GoogleIdentity } } }).google?.accounts
    ?.id;
}

function isLinkRequired(error: unknown): error is ApiError {
  return (
    error instanceof ApiError &&
    error.status === 409 &&
    (error.details as { error?: string } | undefined)?.error === "GOOGLE_LINK_REQUIRED"
  );
}

function GoogleButton({
  login,
  returnTo,
  referralCode,
}: {
  login: GoogleLogin;
  returnTo: string;
  referralCode?: string;
}) {
  const router = useRouter();
  const target = useRef<HTMLDivElement>(null);
  const active = useRef(false);
  const inFlight = useRef(false);
  const credential = useRef<string | null>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [linkRequired, setLinkRequired] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      credential.current = null;
    };
  }, []);

  const submit = useCallback(
    async (token: string, currentPassword?: string) => {
      if (inFlight.current || !active.current) return;
      inFlight.current = true;
      setBusy(true);
      setError("");
      try {
        await login({
          credential: token,
          ...(currentPassword ? { password: currentPassword } : {}),
          referralCode,
        });
        credential.current = null;
        if (active.current) {
          setPassword("");
          setLinkRequired(false);
          router.replace(safeReturnTo(returnTo, "/chuyen-vien"));
        }
      } catch (failure) {
        if (!active.current) return;
        if (isLinkRequired(failure)) {
          credential.current = token;
          setLinkRequired(true);
          setPassword("");
          setError(failure.message);
        } else {
          credential.current = null;
          setLinkRequired(false);
          setPassword("");
          setReady(false);
          setError(
            failure instanceof Error ? failure.message : "Không thể đăng nhập Google lúc này.",
          );
        }
      } finally {
        inFlight.current = false;
        if (active.current) setBusy(false);
      }
    },
    [login, referralCode, returnTo, router],
  );

  useEffect(() => {
    const google = scriptReady ? googleIdentity() : undefined;
    const container = target.current;
    const clientId = CLIENT_ID;
    if (!google || !container || !clientId) return;
    let cancelled = false;
    let expiry: ReturnType<typeof setTimeout> | undefined;
    const prepare = async () => {
      try {
        const challenge = await withAuthRequestDeadline(async (signal) => {
          const response = await apiRequest("/auth/google/challenge", {
            method: "POST",
            signal,
          });
          return parseApiResponse<{ nonce: string }>(response);
        });
        if (cancelled) return;
        google.initialize({
          client_id: clientId,
          nonce: challenge.nonce,
          ux_mode: "popup",
          auto_select: false,
          callback: (response) => {
            if (!cancelled && response.credential) void submit(response.credential);
          },
        });
        container.replaceChildren();
        google.renderButton(container, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "rectangular",
          text: "continue_with",
          width: Math.min(400, Math.max(180, container.clientWidth || 280)),
          locale: "vi",
        });
        setReady(true);
        expiry = setTimeout(() => {
          if (cancelled || inFlight.current || credential.current) return;
          setReady(false);
          setAttempt((value) => value + 1);
        }, 540_000);
      } catch {
        if (!cancelled) {
          setReady(false);
          setError("Google Login chưa khả dụng. Bạn vẫn có thể đăng nhập bằng mật khẩu.");
        }
      }
    };
    void prepare();
    return () => {
      cancelled = true;
      if (expiry) clearTimeout(expiry);
      container.replaceChildren();
    };
  }, [scriptReady, attempt, submit]);

  const retry = () => {
    credential.current = null;
    setPassword("");
    setLinkRequired(false);
    setReady(false);
    setError("");
    setAttempt((value) => value + 1);
  };

  return (
    <section className="mt-5 space-y-3">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
        onError={() => setError("Không thể tải Google Login. Vui lòng tải lại trang để thử lại.")}
      />
      <div className="flex items-center gap-3 text-xs text-[var(--moc-muted)]">
        <span className="h-px flex-1 bg-[var(--moc-border)]" />
        <span>Hoặc đăng nhập nhanh</span>
        <span className="h-px flex-1 bg-[var(--moc-border)]" />
      </div>
      <div
        className={busy || linkRequired || !ready ? "pointer-events-none opacity-50" : ""}
        aria-hidden={busy || linkRequired || !ready}
        inert={busy || linkRequired || !ready}
      >
        <div ref={target} className="flex min-h-10 w-full justify-center" />
      </div>
      {busy && (
        <p role="status" className="text-center text-sm">
          Đang xác thực Google…
        </p>
      )}
      {!ready && !error && !busy && (
        <p role="status" className="text-center text-sm text-[var(--moc-muted)]">
          Đang chuẩn bị Google Login…
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          {error}
        </p>
      )}
      {linkRequired && (
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (credential.current) void submit(credential.current, password);
          }}
        >
          <label className="block text-sm font-medium">
            Mật khẩu tài khoản Mộc Maria hiện tại
            <input
              className="mt-1 min-h-11 w-full rounded-xl border border-[var(--moc-border)] px-3"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              maxLength={128}
              disabled={busy}
            />
          </label>
          <button
            type="submit"
            disabled={busy || !password}
            className="min-h-11 w-full rounded-xl bg-[var(--moc-green)] font-semibold text-white disabled:opacity-50"
          >
            Liên kết và đăng nhập
          </button>
          <button type="button" onClick={retry} disabled={busy} className="text-sm underline">
            Hủy và chọn lại tài khoản Google
          </button>
        </form>
      )}
      {!linkRequired && !ready && error && scriptReady && (
        <button type="button" onClick={retry} className="text-sm underline" disabled={busy}>
          Thử lại Google Login
        </button>
      )}
    </section>
  );
}

export function GoogleSignIn({
  returnTo,
  referralCode,
}: {
  returnTo: string;
  referralCode?: string;
}) {
  const { googleLogin } = useAuth();
  if (!CLIENT_ID || !googleLogin) return null;
  return <GoogleButton login={googleLogin} returnTo={returnTo} referralCode={referralCode} />;
}
