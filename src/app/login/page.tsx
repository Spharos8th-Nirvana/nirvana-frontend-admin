/** 관리자 전용 로그인 화면. 관리자 사이드바를 포함하지 않습니다. */
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getAdminLoginDestination } from "@/features/admin/auth/login-destination";
import { getAdminSession } from "@/features/admin/auth/session";
import { AdminLoginForm } from "@/features/admin/components/organisms/AdminLoginForm";

export const metadata: Metadata = {
  title: "관리자 로그인",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    logout?: string | string[];
    session?: string | string[];
    returnTo?: string | string[];
  }>;
}) {
  const { logout, session, returnTo } = await searchParams;
  const destination = getAdminLoginDestination(returnTo);
  if (await getAdminSession()) redirect(destination);

  return (
    <main className="grid min-h-dvh place-items-center bg-background px-4 py-10 text-ink">
      <section
        aria-labelledby="admin-login-title"
        className="grid w-full max-w-sm gap-7 rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
      >
        <h1 id="admin-login-title" className="text-display-30 font-bold">
          관리자 로그인
        </h1>
        {logout === "local" && (
          <p role="status" className="text-label-13 text-muted">
            이 브라우저에서 로그아웃했습니다. 서버 로그아웃은 확인하지 못했습니다.
          </p>
        )}
        {session === "expired" && (
          <p role="status" className="text-label-13 text-muted">
            관리자 세션이 종료됐습니다. 다시 로그인해 주세요.
          </p>
        )}
        <AdminLoginForm destination={destination} />
      </section>
    </main>
  );
}
