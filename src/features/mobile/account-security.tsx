"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { KeyRound, MailPlus, ChevronDown } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { ChangePasswordForm } from "@/features/auth/components/ChangePasswordForm";
import { useLocale } from "@/shared/i18n/locale-provider";
import "./account-security.css";

type LoginEmail = { email: string; primary: boolean; verifiedAt: string | null };
const json = (body: unknown) => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export function AccountSecurity() {
  const { user, authFetch, refresh } = useAuth();
  const { t } = useLocale();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState<"email" | "password" | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [done, setDone] = useState(false);
  const emails = useQuery({
    queryKey: ["auth", "login-emails", user?.id],
    queryFn: () => authFetch<LoginEmail[]>("/auth/login-emails", { cache: "no-store" }),
    enabled: !!user?.id && open === "email",
    retry: false,
    staleTime: 30_000,
  });
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(false);
    setDone(false);
    try {
      if (!sent) {
        await authFetch(
          "/auth/login-emails/start",
          json({ email: email.trim(), currentPassword: password }),
        );
        setPassword("");
        setSent(true);
      } else {
        const next = await authFetch<LoginEmail[]>("/auth/login-emails/confirm", json({ code }));
        queryClient.setQueryData(["auth", "login-emails", user?.id], next);
        setCode("");
        setEmail("");
        setSent(false);
        setDone(true);
        void queryClient.invalidateQueries({ queryKey: ["customer", "self", user?.id] });
        void refresh().catch(() => undefined);
      }
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mm-account-security-inline">
      <button
        type="button"
        className="mm-account-security-toggle"
        aria-expanded={open === "email"}
        onClick={() => setOpen(open === "email" ? null : "email")}
        disabled={busy}
      >
        <MailPlus size={18} />
        <span>{t("account.addLoginEmail")}</span>
        <ChevronDown size={16} />
      </button>
      {open === "email" && (
        <div className="mm-login-email-panel">
          <p>{t("account.loginEmailHint")}</p>
          {emails.isPending ? (
            <p role="status">{t("common.loading")}</p>
          ) : emails.isError ? (
            <button type="button" onClick={() => void emails.refetch()}>
              {t("common.retry")}
            </button>
          ) : (
            <ul>
              {emails.data?.map((item) => (
                <li key={item.email}>
                  {item.email}
                  <small>
                    {item.primary ? t("account.primaryEmail") : t("account.verifiedEmail")}
                  </small>
                </li>
              ))}
            </ul>
          )}
          <form onSubmit={(event) => void submit(event)}>
            {sent ? (
              <>
                <p>
                  {t("account.emailCodeSent")} <strong>{email}</strong>
                </p>
                <label>
                  {t("account.emailCode")}
                  <input
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                </label>
              </>
            ) : (
              <>
                <label>
                  {t("account.newLoginEmail")}
                  <input
                    type="email"
                    autoComplete="email"
                    maxLength={320}
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>
                <label>
                  {t("cp.currentPassword")}
                  <input
                    type="password"
                    autoComplete="current-password"
                    maxLength={128}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </label>
              </>
            )}
            <button
              className="mm-customer-save"
              type="submit"
              disabled={busy || emails.isError || emails.isPending}
            >
              {busy
                ? t("common.loading")
                : sent
                  ? t("account.verifyLoginEmail")
                  : t("account.sendEmailCode")}
            </button>
            {sent && (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setSent(false);
                  setCode("");
                  setError(false);
                }}
              >
                {t("common.retry")}
              </button>
            )}
          </form>
          {error && <p role="alert">{t("account.emailAddError")}</p>}
          {done && <p role="status">{t("account.emailAdded")}</p>}
        </div>
      )}
      <button
        type="button"
        id="doi-mat-khau"
        className="mm-account-security-toggle"
        aria-expanded={open === "password"}
        onClick={() => setOpen(open === "password" ? null : "password")}
        disabled={busy}
      >
        <KeyRound size={18} />
        <span>{t("cp.password")}</span>
        <ChevronDown size={16} />
      </button>
      {open === "password" && <ChangePasswordForm compact />}
    </div>
  );
}
