/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-system-history.ts
 * 화면: 관리자 시스템 관리 (/system) "주요 처리 이력" 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 처리 이력 한 줄의 "모양"(타입)과, 영어 코드 → 화면 글자 "이름표 목록"을 모아 둔 파일입니다.
 * - 값(데이터)은 없습니다. 값은 data/admin-system-histories.ts 에 있습니다.
 *
 * [값의 출처 — "DDL로 데이터, Figma로 배치"]
 * - DDL 에는 처리 이력을 한곳에 모은 표가 없습니다. 아래 네 곳에 따로 있습니다.
 *   · 예약: bookingStatusHistories (bookingId, updateByType, status = 변경 후 상태, createdAt)
 *   · 결제·환불: paymentTransactions (transactionType PAYMENT / REFUND, status, createdAt) — 처리자 칸 없음
 *   · 신고 숨김: reportTargets (targetType, hiddenAt, hiddenThreshold) — 기준을 넘으면 자동 숨김
 * - Figma 구분 "권한 변경"은 DDL 에 기록할 표가 없어 넣지 않았습니다. (확인 필요)
 * - 서로 다른 서비스(예약·결제·커뮤니티)의 기록이라 한꺼번에 주는 API 가 없습니다. (확인 필요)
 *
 * [작동 순서]
 * 1) data 파일이 이 모양(AdminProcessHistory)대로 임시 이력을 만듭니다.
 * 2) 표·검색줄이 이름표 목록으로 영어 코드를 한글 글자로 바꿔 보여 줍니다.
 *
 * [연결점]
 * - 이 파일을 쓰는 곳: data/admin-system-histories.ts, organisms/AdminProcessHistoryTable.tsx,
 *   templates/AdminSystemTemplate.tsx
 * - 본보기: types/admin-report.ts (#46 — 이름표 목록 방식)
 *
 * [Server / Client]
 * - 타입과 글자 목록만 있어서 어디서나 가져다 쓸 수 있습니다.
 * ─────────────────────────────────────────────────────────────
 */

/**
 * 처리 구분. Figma 알약 글자 중 DDL 에 기록이 있는 4가지
 * - BOOKING: 예약 상태 변경 (bookingStatusHistories)
 * - PAYMENT: 결제 (paymentTransactions.transactionType = PAYMENT)
 * - REFUND: 환불 (paymentTransactions.transactionType = REFUND)
 * - REPORT_HIDDEN: 신고 숨김 (reportTargets.hiddenAt 이 채워진 때)
 * 코드 이름은 화면용 임시 이름입니다. (DDL 에 "구분" 코드 자체가 없음)
 */
export type AdminHistoryKind = "BOOKING" | "PAYMENT" | "REFUND" | "REPORT_HIDDEN";

/**
 * 처리자 유형. DDL bookingStatusHistories.updateByType 4가지
 * - USER: 사용자 / OPERATOR: 사찰 운영자 / ADMIN: 관리자 / SYSTEM: 자동 처리(기한 만료 등)
 * 신고 숨김은 기준을 넘으면 자동이라 SYSTEM 으로 둡니다. 결제·환불은 DDL 에 칸이 없어 null.
 */
export type AdminHistoryActorType = "USER" | "OPERATOR" | "ADMIN" | "SYSTEM";

/** 처리 이력 한 줄 (표 한 줄) */
export type AdminProcessHistory = {
  /** 화면에서만 쓰는 임시 번호 (his-001). 줄을 구분하는 키 */
  id: string;
  /** 일시. "2026.11.30 14:20" 처럼 화면 글자 그대로 (임시). DDL createdAt / hiddenAt */
  occurredAt: string;
  /** 구분 (알약) */
  kind: AdminHistoryKind;
  /** 처리자 유형. 결제·환불은 DDL 에 칸이 없어 null → 화면에 "-" */
  actorType: AdminHistoryActorType | null;
  /**
   * 대상 ID. 예약 = bookingId, 결제·환불 = bookingUuid, 신고 숨김 = targetUuid.
   * 실제 값은 숫자·UUID 라서, 지금은 "BK-1042" 처럼 읽기 쉬운 임시 글자입니다.
   */
  targetId: string;
  /** 결과. 변경 후 상태를 한글 글자로 (예: "예약 확정", "결제 완료", "숨김 (기준 5회)") */
  result: string;
};

/** 구분 → 화면 글자 (Figma 알약 글자 그대로) */
export const adminHistoryKindLabels: Record<AdminHistoryKind, string> = {
  BOOKING: "예약",
  PAYMENT: "결제",
  REFUND: "환불",
  REPORT_HIDDEN: "신고 숨김",
};

/** 처리자 유형 → 화면 글자 (Figma 는 "처리자" 예시 글자뿐이라 DDL 값으로 만듦) */
export const adminHistoryActorLabels: Record<AdminHistoryActorType, string> = {
  USER: "사용자",
  OPERATOR: "운영자",
  ADMIN: "관리자",
  SYSTEM: "시스템 (자동)",
};
