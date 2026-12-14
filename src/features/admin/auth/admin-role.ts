/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/auth/admin-role.ts  (★ 새 파일 2026-12-14, #113)
 * 하는 일: 지금 로그인한 관리자의 역할(ADMIN · SUPER_ADMIN)을 서버에서 확인
 * ─────────────────────────────────────────────────────────────
 *
 * [왜 필요한가]
 * - 로그인 응답(POST /api/v1/auth/admins/login)은 "관리자 유형(ADMIN)" 까지만 알려 주고 세부 역할은 주지 않습니다.
 *   그래서 예전에는 역할을 몰라 권한 관리 화면이 누구에게나 막혀 있었습니다. (page-access.ts)
 *
 * [작동 순서]
 * 1) 세션(쿠키)에서 내 계정 번호(accountId) — 없으면 null
 * 2) 관리자 계정 목록 API(getAdminAccounts)에서 adminUuid 가 같은 줄을 찾음
 *    (12-14 실서버 확인: 로그인 응답 accountUuid = 목록 adminUuid)
 * 3) 그 줄의 role 을 돌려줌. 목록을 못 받았거나 내 줄이 없으면 null (= 최고 관리자로 보지 않음, 안전한 쪽)
 *
 * [cache]
 * - React cache: 같은 요청 안에서 사이드바(layout)와 권한 관리 화면이 함께 불러도 API 는 한 번만 부름
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 서버에서만
import "server-only";
// 같은 요청 안에서 결과를 한 번만 계산
import { cache } from "react";

// 관리자 계정 목록 API
import { getAdminAccounts } from "../api/admin-account-api";
// 역할 모양
import type { AdminRole } from "../types/admin-permission";
// 지금 로그인 세션
import { getAdminSession } from "./session";

// 서버가 확인한 내 역할 (모르면 null)
export const getVerifiedAdminRole = cache(async (): Promise<AdminRole | null> => {
  const session = await getAdminSession();
  if (!session) return null;
  const result = await getAdminAccounts();
  if (result.kind !== "ok") return null;
  // UUID 대소문자가 달라도 같은 계정으로 봄
  const myId = session.accountId.toLowerCase();
  const me = result.data.find((account) => account.id.toLowerCase() === myId);
  return me?.role ?? null;
});
