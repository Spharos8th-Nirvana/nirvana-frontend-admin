"use server";

/** 로그인·로그아웃 폼의 입력을 검증하고 서버 세션을 관리합니다. */
import { redirect } from "next/navigation";

import { authenticateAdmin, refreshAdminSession, revokeAdminSession } from "./admin-login-api";
import { getAdminLoginDestination } from "./login-destination";
import { clearAdminSession, getAdminSession, sessionSchedule, setAdminSession } from "./session";
import { isAdminSessionConfigured } from "./session-token";

const messages = {
  rejected: "이메일 또는 비밀번호를 확인해 주세요.",
  "rate-limited": "로그인 시도가 많습니다. 잠시 후 다시 시도해 주세요.",
  unavailable: "지금은 로그인할 수 없습니다. 잠시 후 다시 시도해 주세요.",
};

export async function loginAdmin(_previous: string, formData: FormData): Promise<string> {
  const email = formData.get("email");
  const password = formData.get("password");
  if (
    typeof email !== "string" ||
    email.length > 255 ||
    !/^[^\s@]+@[^\s@]+$/.test(email.trim()) ||
    typeof password !== "string" ||
    password.length > 128 ||
    !password.trim()
  ) {
    return messages.rejected;
  }
  if (!isAdminSessionConfigured()) return messages.unavailable;

  const result = await authenticateAdmin(email.trim(), password);
  if (result.kind !== "authenticated") return messages[result.kind];
  if (
    !(await setAdminSession(
      result.accountId,
      result.expiresIn,
      result.refreshToken,
      result.accessToken,
    ))
  ) {
    await revokeAdminSession(result.refreshToken);
    return messages.unavailable;
  }

  redirect(getAdminLoginDestination(formData.get("returnTo")));
}

export async function renewAdminSession() {
  const session = await getAdminSession();
  if (!session) return null;
  if (Date.now() < session.renewAt) {
    return sessionSchedule(session);
  }

  const refreshed = await refreshAdminSession(session.refreshToken);
  if (refreshed) {
    const timing = await setAdminSession(
      session.accountId,
      refreshed.expiresIn,
      refreshed.refreshToken,
      refreshed.accessToken,
    );
    if (timing) return timing;
    await revokeAdminSession(refreshed.refreshToken);
  }

  // 토큰이 서버에서 이미 교체됐을 수 있으므로 이전 토큰으로 다시 시도하지 않습니다.
  await clearAdminSession();
  redirect("/login?session=expired");
}

export async function logoutAdmin() {
  const session = await getAdminSession();
  await clearAdminSession();
  if (session && !(await revokeAdminSession(session.refreshToken))) {
    redirect("/login?logout=local");
  }
  redirect("/login");
}
