/** 서버에서 관리자 세션 쿠키를 읽고 발급하거나 삭제합니다. */
import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionToken,
  verifyAdminSessionToken,
  type AdminSessionTiming,
} from "./session-token";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

export async function getAdminSession() {
  const cookieStore = await cookies();
  return verifyAdminSessionToken(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
}

export async function requireAdminSession() {
  const session = await getAdminSession();
  if (!session) redirect("/login");
  return session;
}

export function sessionSchedule({ expiresAt, renewAt }: AdminSessionTiming) {
  return { expiresAt, renewAt, serverNow: Date.now() };
}

export async function setAdminSession(
  accountId: string,
  expiresIn: number,
  refreshToken: string,
  accessToken: string,
) {
  const next = createAdminSessionToken(accountId, expiresIn, refreshToken, accessToken);
  if (!next) return null;
  (await cookies()).set(ADMIN_SESSION_COOKIE, next.cookie, { ...cookieOptions, maxAge: expiresIn });
  return sessionSchedule(next);
}

export async function clearAdminSession() {
  (await cookies()).set(ADMIN_SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
}
