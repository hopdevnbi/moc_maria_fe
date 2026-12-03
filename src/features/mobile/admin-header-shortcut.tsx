"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useLocale } from "@/shared/i18n/locale-provider";

export function AdminHeaderShortcut() {
  const { user } = useAuth();
  const { t } = useLocale();
  if (!user?.roles.includes("SUPER_ADMIN")) return null;
  return (
    <Link
      href="/quan-tri"
      className="mm-admin-header-shortcut"
      aria-label={t("account.admin")}
      title={t("account.admin")}
    >
      <ShieldCheck size={17} strokeWidth={2} aria-hidden="true" />
    </Link>
  );
}
