/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-booking-terms.ts  (★ 새 파일 2026-12-15)
 * 하는 일: 정책 관리 화면의 "현재 적용 중인 예약 약관" 한 건 모양
 * ─────────────────────────────────────────────────────────────
 *
 * [출처]
 * - 공개 API GET /api/v1/booking-terms (예약 · 결제 서비스, BK-05) 응답 한 줄
 *   실서버 응답 칸(2026-12-15 확인): bookingTermsUuid · code · title · content · required
 * - 관리자용 약관 목록 API 가 없어(#71 질문 2) 지금 적용 중인 약관만 읽기 전용으로 보여 줍니다.
 * ─────────────────────────────────────────────────────────────
 */

export type AdminBookingTerm = {
  /** 약관 번호 (UUID) — 목록 줄을 구분하는 키 */
  bookingTermsUuid: string;
  /** 항목 코드 3가지 (Swagger CreateBookingTermsRequest.code 와 같음) — 개인정보 필수 · 제3자 제공 · 개인정보 선택 */
  code: "PRIVACY_REQUIRED" | "THIRD_PARTY_PROVISION" | "PRIVACY_OPTIONAL";
  /** 약관 제목 (100자까지) */
  title: string;
  /** 약관 본문 (줄바꿈 그대로 보여 줌) */
  content: string;
  /** 예약할 때 꼭 동의해야 하는지 → 화면 "필수" / "선택" */
  required: boolean;
};
