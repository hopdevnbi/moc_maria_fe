"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { LoadingState, RefreshNotice } from "@/shared/loading/loading-state";
import { inquiryDisplayStatus } from "@/shared/booking/inquiry-status";
import { useLocale } from "@/shared/i18n/locale-provider";
import type { CustomerActivityKey } from "@/shared/i18n/customer-activity-messages";
import { menuName } from "@/shared/i18n/menu-names";
import "./account.css";
export interface Inquiry {
  id: string;
  customerId: string;
  customerName: string;
  providerId: string;
  providerName: string;
  serviceName: string;
  location: string;
  address: string;
  requestedAt: string;
  notes: string;
  status: string;
  serviceId?: string;
  providerCompletedAt?: string;
  declineReason?: string;
  appointmentId?: string;
  fulfillmentStatus?: string;
  archivedAt?: string;
}
const labels: Record<string, CustomerActivityKey> = {
  PENDING: "iq.pending",
  CONTACTED: "iq.contacted",
  DECLINED: "iq.declined",
  CANCELLED: "iq.cancelled",
  CONFIRMED: "iq.confirmed",
  IN_SERVICE: "iq.inService",
  COMPLETED: "iq.completed",
};
export function AppointmentInquiries({ onlySent = false }: { onlySent?: boolean }) {
  const { user } = useAuth();
  if (!user) return null;
  return <InquiryHistory key={user.id} onlySent={onlySent} />;
}

type InquiryPage = { items: Inquiry[]; nextCursor: string | null };

function InquiryHistory({ onlySent }: { onlySent: boolean }) {
  const { t, locale } = useLocale();
  const { user, authFetch } = useAuth();
  const [items, setItems] = useState<Inquiry[]>([]);
  const [notice, setNotice] = useState<CustomerActivityKey | "">("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const pending = useRef(false);
  const fetchRef = useRef(authFetch);
  const sentinel = useRef<HTMLDivElement>(null);
  const visibleItems = items;
  useEffect(() => {
    fetchRef.current = authFetch;
  }, [authFetch]);
  const load = useCallback(async (cursor?: string) => {
    if (pending.current) return;
    pending.current = true;
    if (cursor) setLoadingMore(true);
    else setLoading(true);
    try {
      const page = await fetchRef.current<InquiryPage>(
        "/appointment-inquiries/history" + (cursor ? "?cursor=" + encodeURIComponent(cursor) : ""),
        { cache: "no-store" },
      );
      setItems((previous) => {
        const merged = new Map((cursor ? previous : []).map((item) => [item.id, item]));
        for (const item of page.items) merged.set(item.id, item);
        return Array.from(merged.values());
      });
      setNextCursor(page.nextCursor);
      setNotice("");
    } catch {
      setNotice("iq.loadError");
    } finally {
      pending.current = false;
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void load();
    });
    return () => {
      active = false;
    };
  }, [load]);
  useEffect(() => {
    const target = sentinel.current;
    if (
      !target ||
      !nextCursor ||
      loading ||
      loadingMore ||
      busy ||
      notice ||
      typeof IntersectionObserver === "undefined"
    )
      return;
    let active = true;
    const observer = new IntersectionObserver(
      (entries) => {
        if (active && entries.some((entry) => entry.isIntersecting)) void load(nextCursor);
      },
      { rootMargin: "0px 0px 120px 0px" },
    );
    observer.observe(target);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [nextCursor, loading, loadingMore, busy, notice, load]);
  async function reply(id: string, status: string) {
    if (busy || pending.current) return;
    setBusy(id);
    try {
      await authFetch("/appointment-inquiries/" + id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      await load();
    } catch {
      setNotice("iq.updateError");
    } finally {
      setBusy("");
    }
  }
  return (
    <section className="mm-account-profile mm-inquiries" id="yeu-cau-dat-lich" lang={locale}>
      <div className="mm-inquiry-heading">
        <h2>{onlySent ? t("iq.sent") : t("iq.title")}</h2>
        <button
          className="mm-outline-cta"
          disabled={loading || loadingMore || !!busy}
          onClick={() => void load()}
        >
          {t("iq.reload")}
        </button>
      </div>
      {notice && <p role="alert">{t(notice)}</p>}
      {loading && visibleItems.length > 0 && <RefreshNotice labelKey="loading.refreshRequests" />}
      {loading && visibleItems.length === 0 ? (
        <LoadingState compact titleKey="loading.requests" description="" shape="list" />
      ) : !visibleItems.length ? (
        notice ? null : (
          <p>{t("iq.empty")}</p>
        )
      ) : (
        visibleItems.map((item) => (
          <article key={item.id} className="mm-inquiry-card">
            <strong>
              {menuName(locale, item.serviceName)} ·{" "}
              {user?.id === item.customerId ? item.providerName : item.customerName}
            </strong>
            <p className="mm-account-role">
              {labels[inquiryDisplayStatus(item)]
                ? t(labels[inquiryDisplayStatus(item)])
                : item.status}
            </p>
            <p>
              {new Intl.DateTimeFormat(locale, {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "Asia/Ho_Chi_Minh",
              }).format(new Date(item.requestedAt))}{" "}
              · {t("iq.time")}
            </p>
            <p>
              {item.location === "AT_HOME" ? t("iq.home") : t("booking.atBranch")} · {item.address}
            </p>
            {item.notes && (
              <p className="mm-preserve-lines">{t("iq.notes", { text: item.notes })}</p>
            )}
            {item.status === "DECLINED" && item.declineReason && (
              <p className="mm-preserve-lines">{t("iq.reason", { text: item.declineReason })}</p>
            )}
            <div className="mm-inquiry-actions">
              {user?.id !== item.customerId &&
                user?.roles.some((r) => r === "THERAPIST" || r === "DOCTOR_CONSULTANT") &&
                item.location === "AT_HOME" &&
                item.status === "CONTACTED" && (
                  <Link className="mm-primary-cta" href="/ktv/an-toan">
                    {t("iq.safety")}
                  </Link>
                )}
              <Link
                className="mm-outline-cta"
                href={
                  user?.id === item.customerId
                    ? "/tin-nhan?provider=" + item.providerId
                    : "/tin-nhan"
                }
              >
                {t("iq.chat")}
              </Link>
              {user?.id === item.customerId
                ? !item.providerCompletedAt &&
                  !item.appointmentId &&
                  (item.status === "PENDING" || item.status === "CONTACTED") && (
                    <button
                      disabled={!!busy || loading || loadingMore}
                      className="mm-outline-cta"
                      onClick={() => void reply(item.id, "CANCELLED")}
                    >
                      {t("iq.cancel")}
                    </button>
                  )
                : item.status === "PENDING" && (
                    <>
                      <button
                        disabled={!!busy || loading || loadingMore}
                        className="mm-primary-cta"
                        onClick={() => void reply(item.id, "CONTACTED")}
                      >
                        {t("iq.accept")}
                      </button>
                      <Link className="mm-outline-cta" href="/tai-khoan">
                        {t("iq.decline")}
                      </Link>
                    </>
                  )}
            </div>
          </article>
        ))
      )}
      {nextCursor && (
        <div className="mm-inquiry-load-more" ref={sentinel}>
          <button
            type="button"
            className="mm-outline-cta"
            disabled={loading || loadingMore || !!busy}
            onClick={() => void load(nextCursor)}
          >
            {loadingMore && (
              <LoaderCircle size={16} className="mm-inquiry-spinner" aria-hidden="true" />
            )}
            {loadingMore ? t("iq.loadingMore") : t("iq.loadMore")}
          </button>
          {loadingMore && (
            <span className="mm-inquiry-loading-status" role="status">
              {t("iq.loadingMore")}
            </span>
          )}
        </div>
      )}
    </section>
  );
}
