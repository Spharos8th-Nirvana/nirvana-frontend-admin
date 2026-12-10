/**
 * 관리자 화면에서 백엔드 관리자 API 를 부르는 공통 함수입니다. (서버에서만 실행)
 *
 * - 로그인 때 받아 암호화 세션 쿠키에 넣어 둔 접근 토큰을 `Authorization: Bearer` 로 붙입니다.
 *   401 은 로그인 만료(unauthorized), 403 은 관리자 권한 부족(forbidden)으로 나눕니다.
 *   (게이트웨이가 토큰을 확인하고 X-User-Id · X-Account-Type 을 직접 넣으므로 화면은 그 머리글을 보내지 않습니다.)
 * - 응답은 팀 공통 모양 `{ success, data, error }` 에서 data 만 꺼냅니다.
 * - 토큰 연장은 화면의 세션 연장(renewAdminSession)이 맡습니다. 여기서는 쿠키를 바꾸지 않습니다.
 */
import "server-only";

import { backendUrl } from "../auth/admin-login-api";
import { getAdminSession } from "../auth/session";

export type AdminApiResult<T> =
  | { kind: "ok"; data: T }
  // 세션이 없거나 서버가 401(인증 실패 · 만료)로 거절함
  | { kind: "unauthorized" }
  // ★ 변경 (PR #65 리뷰 반영): 서버가 403(관리자 권한 부족)으로 거절함 — 백엔드가 401 과 구분하므로 화면도 따로 안내
  | { kind: "forbidden" }
  // 주소 설정 없음, 서버 오류, 응답 모양이 다름
  | { kind: "unavailable" };

export async function adminApiGet(path: string): Promise<AdminApiResult<unknown>> {
  const session = await getAdminSession();
  if (!session) return { kind: "unauthorized" };

  const url = backendUrl(path);
  if (!url) return { kind: "unavailable" };

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `Bearer ${session.accessToken}` },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
    if (response.status === 401) return { kind: "unauthorized" };
    if (response.status === 403) return { kind: "forbidden" };
    if (!response.ok) return { kind: "unavailable" };

    const body = (await response.json()) as { success?: unknown; data?: unknown } | null;
    if (body?.success !== true || !("data" in body)) return { kind: "unavailable" };
    return { kind: "ok", data: body.data };
  } catch {
    return { kind: "unavailable" };
  }
}
