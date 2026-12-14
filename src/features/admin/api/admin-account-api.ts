/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/api/admin-account-api.ts  (★ 새 파일 2026-12-14, #113)
 * 하는 일: 관리자 계정 목록을 auth-service 관리자 API 에서 받아 화면 모양으로 바꿈 (서버 전용)
 * ─────────────────────────────────────────────────────────────
 *
 * [주소]
 * - GET /api/v1/admin/admin-accounts?page=0&size=100
 *   응답 data = { items: [...], page, size, totalElements }
 *   한 줄 = { adminUuid, email, name, role(ADMIN · SUPER_ADMIN), status(ACTIVE · INACTIVE · SUSPENDED), createdAt }
 *   (12-14 실서버 응답으로 칸 확인. Swagger 는 회원 목록과 이름이 같은 Item 으로 합쳐 보여서 실제 응답을 기준으로 함 — #71)
 *
 * [작동 순서]
 * 1) 공통 함수 adminApiGet 이 로그인 토큰을 붙여 부름 (401 · 403 · 실패는 그대로 돌려줌)
 * 2) items 가 배열인지 → 한 줄씩 칸 검사. 모르는 역할 · 상태가 섞이면 목록 전체를 "모양이 다름(unavailable)" 으로
 *    (역할로 접근을 정하는 데 쓰므로, 일부 줄만 건너뛰지 않고 전체를 믿지 않음)
 * 3) 만든 시각은 한국 시간 "2026.12.10 14:40" 으로 (결제 · 환불과 같은 도우미)
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 서버에서만 (로그인 토큰을 다루므로)
import "server-only";
// 같은 요청 안에서 역할 확인(auth/admin-role.ts)과 권한 관리 화면이 함께 불러도 API 는 한 번만
import { cache } from "react";

// 관리자 계정 모양 + 역할 · 상태 이름표(값 확인용)
import {
  adminAccountStatusLabels,
  adminRoleLabels,
  type AdminAccount,
} from "../types/admin-permission";
// 시각 → 한국 시간 글자
import { formatPaymentSeoulDateTime } from "../utils/admin-payment-date-time";
// 로그인 토큰을 붙여 관리자 API 를 부르는 공통 함수 + 결과 모양
import { adminApiGet, type AdminApiResult } from "./admin-api";

// 한 번에 받을 수 (서버 상한 100. 관리자는 몇 명뿐)
const ADMIN_ACCOUNTS_PATH = "/api/v1/admin/admin-accounts?page=0&size=100";

// 서버 한 줄 → 화면 한 줄. 칸이 빠지거나 모르는 값이면 null
function toAdminAccount(item: unknown): AdminAccount | null {
  if (!item || typeof item !== "object") return null;
  const row = item as Record<string, unknown>;
  if (
    typeof row.adminUuid !== "string" ||
    !row.adminUuid ||
    typeof row.email !== "string" ||
    typeof row.name !== "string" ||
    typeof row.role !== "string" ||
    !Object.hasOwn(adminRoleLabels, row.role) ||
    typeof row.status !== "string" ||
    !Object.hasOwn(adminAccountStatusLabels, row.status)
  ) {
    return null;
  }
  return {
    id: row.adminUuid,
    email: row.email,
    name: row.name,
    role: row.role as AdminAccount["role"],
    status: row.status as AdminAccount["status"],
    // 시각을 읽을 수 없으면 "—"
    createdAt: formatPaymentSeoulDateTime(row.createdAt) ?? "—",
  };
}

// 관리자 계정 목록. 실패 · 모양이 다르면 kind 가 ok 가 아님
export const getAdminAccounts = cache(async (): Promise<AdminApiResult<AdminAccount[]>> => {
  const result = await adminApiGet(ADMIN_ACCOUNTS_PATH);
  if (result.kind !== "ok") return result;
  const items =
    result.data && typeof result.data === "object"
      ? (result.data as { items?: unknown }).items
      : undefined;
  if (!Array.isArray(items)) return { kind: "unavailable" };
  const accounts = items.map(toAdminAccount);
  if (accounts.some((account) => account === null)) return { kind: "unavailable" };
  return { kind: "ok", data: accounts as AdminAccount[] };
});
