/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/api/admin-booking-terms-api.ts  (★ 새 파일 2026-12-15)
 * 하는 일: "현재 적용 중인 예약 약관" 을 서버에서 읽어 화면 모양으로 확인 (서버 전용)
 * ─────────────────────────────────────────────────────────────
 *
 * [주소]
 * - GET /api/v1/booking-terms            → 공통 약관 (항목 코드마다 지금 적용 중인 1개)
 * - GET /api/v1/booking-terms?programUuid=… → 그 프로그램에 적용되는 약관 (같은 코드면 프로그램 약관이 공통보다 우선)
 * - 공개 주소지만 관리자 공통 함수(adminApiGet)로 불러 로그인 토큰 · 실패 구분(401 · 403 · 404)을 다른 화면과 같게 처리합니다.
 *
 * [왜 읽기 전용인가]
 * - 관리자 약관 등록(POST) · 수정(PUT) API 는 있지만, 목록 · 상세 API 가 없어 수정할 초안을 찾을 방법이 없습니다. (#71 질문 2)
 *   그래서 이번에는 "지금 사용자에게 보이는 약관" 확인만 연결합니다.
 *
 * [작동 순서]
 * 1) 프로그램 번호가 있으면 UUID 모양인지 확인 → 아니면 서버에 보내지 않음
 * 2) 응답 data 가 배열이고, 모든 줄이 약관 모양이면 성공. 한 줄이라도 모양이 다르면 "모양이 다름(unavailable)"
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 서버에서만 (로그인 토큰을 다루므로)
import "server-only";

// 약관 한 건 모양
import type { AdminBookingTerm } from "../types/admin-booking-terms";
// 로그인 토큰을 붙여 관리자 API 를 부르는 공통 함수 + 결과 모양
import { adminApiGet, type AdminApiResult } from "./admin-api";

// UUID 모양인지 (약관 번호 · 프로그램 번호 검사에 함께 씀). 주소에 이상한 글자가 들어가는 것도 막음
export function isBookingTermsUuid(value: string): boolean {
  return /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}

// 서버 한 줄이 약관 모양인지 (칸 이름 · 값 종류 · 코드 3가지)
function isBookingTerm(value: unknown): value is AdminBookingTerm {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Partial<Record<keyof AdminBookingTerm, unknown>>;

  return (
    typeof row.bookingTermsUuid === "string" &&
    isBookingTermsUuid(row.bookingTermsUuid) &&
    (row.code === "PRIVACY_REQUIRED" ||
      row.code === "THIRD_PARTY_PROVISION" ||
      row.code === "PRIVACY_OPTIONAL") &&
    typeof row.title === "string" &&
    typeof row.content === "string" &&
    typeof row.required === "boolean"
  );
}

// 지금 적용 중인 약관 목록. programUuid 가 빈 글자면 공통 약관
export async function getAdminBookingTerms(
  programUuid: string,
): Promise<AdminApiResult<AdminBookingTerm[]>> {
  // 1) 프로그램 번호 모양 검사 (page.tsx 도 먼저 거르지만, 이 함수를 다른 곳에서 불러도 안전하게)
  if (programUuid && !isBookingTermsUuid(programUuid)) return { kind: "unavailable" };

  const query = programUuid ? `?${new URLSearchParams({ programUuid })}` : "";
  const result = await adminApiGet(`/api/v1/booking-terms${query}`);
  if (result.kind !== "ok") return result;

  // 2) 응답 모양 검사
  if (!Array.isArray(result.data) || !result.data.every(isBookingTerm)) {
    return { kind: "unavailable" };
  }
  return { kind: "ok", data: result.data };
}
