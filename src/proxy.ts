/** 관리자 웹 요청의 세션과 보호 페이지 접근을 검사합니다. */
import { NextResponse, type NextRequest } from "next/server";

import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/features/admin/auth/session-token";

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/login") return NextResponse.next();

  const session = verifyAdminSessionToken(request.cookies.get(ADMIN_SESSION_COOKIE)?.value);
  if (!session) {
    const login = new URL("/login", request.url);
    if (request.method === "GET" || request.method === "HEAD") {
      login.searchParams.set("returnTo", request.nextUrl.pathname + request.nextUrl.search);
    }
    return NextResponse.redirect(login);
  }

  // ★ 변경 (2026-12-14, #113): /permissions 를 여기서 미리 막던 검사를 뺌.
  //   역할은 관리자 계정 API 로만 알 수 있어(auth/admin-role.ts) 이 단계에서는 판단할 수 없고,
  //   권한 관리 화면(page.tsx)이 확인한 역할로 직접 막습니다 (최고 관리자가 아니면 "접근할 수 없습니다")

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon[.]ico).*)"],
};
