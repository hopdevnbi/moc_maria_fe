import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/features/auth/components/AuthShell";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { GoogleSignIn } from "@/features/auth/components/GoogleSignIn";
import { safeReturnTo } from "@/features/auth/return-to";

type LoginPageProps = { searchParams: Promise<{ returnTo?: string }> };

export default function LoginPage(props: LoginPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl px-6 py-20" role="status">
          Đang mở trang đăng nhập…
        </div>
      }
    >
      <LoginContent {...props} />
    </Suspense>
  );
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const returnTo = safeReturnTo((await searchParams).returnTo, "/chuyen-vien");
  return (
    <AuthShell
      eyebrow="Tài khoản Mộc Maria"
      title="Chào mừng trở lại"
      description="Đăng nhập để quản lý lịch hẹn, hồ sơ và các trải nghiệm dành riêng cho bạn."
      footer={
        <>
          Chưa có tài khoản?{" "}
          <Link
            href={"/dang-ky?returnTo=" + encodeURIComponent(returnTo)}
            className="font-semibold text-[var(--moc-green)]"
          >
            Đăng ký ngay
          </Link>
          <span className="mx-2">·</span>
          <Link href="/quen-mat-khau" className="font-semibold text-[var(--moc-green)]">
            Quên mật khẩu
          </Link>
        </>
      }
    >
      <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-white/60" />}>
        <LoginForm />
        <GoogleSignIn returnTo={returnTo} />
      </Suspense>
    </AuthShell>
  );
}
