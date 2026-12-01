import Link from "next/link";
import type { ReactNode } from "react";

export function LegalLinks() {
  return (
    <nav
      aria-label="Thông tin pháp lý"
      className="flex flex-wrap justify-center gap-x-5 gap-y-2 py-4 text-sm text-[var(--moc-muted)]"
    >
      <Link className="underline underline-offset-4" href="/privacy-policy">
        Chính sách bảo mật
      </Link>
      <Link className="underline underline-offset-4" href="/terms-of-service">
        Điều khoản sử dụng
      </Link>
    </nav>
  );
}

export function LegalContact() {
  return (
    <a
      className="font-semibold text-[var(--moc-green)] underline underline-offset-4"
      href="https://www.facebook.com/mocmariads"
      target="_blank"
      rel="noopener noreferrer"
    >
      kênh liên hệ chính thức của Mộc Maria
    </a>
  );
}

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-16">
      <Link href="/" className="text-sm font-semibold text-[var(--moc-green)]">
        ← Mộc Maria · Trang chủ
      </Link>
      <article
        lang="vi"
        className="mt-5 rounded-3xl border border-[var(--moc-border)] bg-white p-6 shadow-sm sm:p-10"
      >
        <p className="text-sm font-semibold uppercase tracking-wider text-[var(--moc-green)]">
          Mộc Maria Wellness Lounge
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-3 text-sm text-[var(--moc-muted)]">
          Cập nhật ngày 01/12/2026 · mocmaria.com
        </p>
        <div className="mt-8 space-y-7 text-base leading-7 text-slate-700">{children}</div>
      </article>
      <LegalLinks />
    </main>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold text-[var(--moc-green)]">{title}</h2>
      {children}
    </section>
  );
}
