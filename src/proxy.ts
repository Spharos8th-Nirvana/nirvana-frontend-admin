/** 관리자 웹 요청의 세션과 보호 페이지 접근을 검사합니다. */
import { NextResponse, type NextRequest } from "next/server";

import {
  ADMIN_ACCESS_DENIED_PATH,
  canManageAdminAccounts,
  isAdminPermissionsPath,
} from "@/features/admin/auth/page-access";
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

  if (
    (request.method === "GET" || request.method === "HEAD") &&
    isAdminPermissionsPath(request.nextUrl.pathname) &&
    !canManageAdminAccounts()
  ) {
    return NextResponse.redirect(new URL(ADMIN_ACCESS_DENIED_PATH, request.url), {
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon[.]ico).*)"],
};
