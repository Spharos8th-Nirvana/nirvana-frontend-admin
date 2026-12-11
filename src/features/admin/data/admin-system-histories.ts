/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/data/admin-system-histories.ts
 * 화면: 관리자 시스템 관리 (/system) "주요 처리 이력" 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - API 가 아직 없어서 화면을 그려 보려고 만든 **임시 처리 이력 10줄**입니다. (최근 것이 위)
 * - 처리 이력을 모아 주는 API 가 생기면 이 파일 대신 그 응답을 쓰면 됩니다.
 *
 * [값의 출처]
 * - 구분·처리자 코드: DDL 값 (types/admin-system-history.ts 설명 참고)
 * - 결과 글자: 다른 관리자 화면의 이름표 목록을 그대로 가져와 씀
 *   (예약 = types/admin-booking.ts, 결제·환불 = types/admin-payment.ts — 결제 상태 코드는 아직 임시)
 * - 일시·대상 ID: 화면을 그려 보기 위한 임시 글자
 *
 * [작동 순서]
 * 1) page.tsx 가 이 목록을 가져와 묶음 부품(AdminSystemTemplate)에 넘깁니다.
 * 2) 묶음 부품이 검색 조건에 맞는 줄만 골라 표에 넘깁니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminProcessHistory 타입, 예약·결제 이름표 목록
 * - 이 파일을 쓰는 곳: src/app/(admin)/system/page.tsx
 *
 * [Server / Client]
 * - 값만 있는 파일. 서버 화면(page.tsx)에서 읽습니다.
 * ─────────────────────────────────────────────────────────────
 */

// 처리 이력 한 줄의 모양 (모양만 쓰므로 import type)
import type { AdminProcessHistory } from "@/features/admin/types/admin-system-history";
// 예약 상태 → 화면 글자 (예약 관리 #41 과 같은 글자)
import { adminBookingStatusLabels } from "@/features/admin/types/admin-booking";
// 결제 상태 → 화면 글자 (결제·환불 #44 와 같은 글자, 코드는 임시)
// ★ 변경 (2026-12-10 ④-1): "중복 환불" 은 거래 상태가 아니라 환불 종류라서 환불 종류 이름표를 씀
import { adminRefundTypeLabels } from "@/features/admin/types/admin-payment";

// 임시 처리 이력 10줄. 구분 4가지와 처리자 유형이 골고루 보이도록 섞음
export const adminProcessHistories: AdminProcessHistory[] = [
  // 사용자가 결제를 마쳐 예약이 확정됨
  {
    id: "his-001",
    occurredAt: "2026.11.30 16:42",
    kind: "BOOKING",
    actorType: "USER",
    targetId: "BK-1042",
    result: adminBookingStatusLabels.CONFIRMED,
  },
  // 같은 예약의 결제 기록 (처리자 칸 없음)
  {
    id: "his-002",
    occurredAt: "2026.11.30 16:41",
    kind: "PAYMENT",
    actorType: null,
    targetId: "BK-1042",
    // ★ 변경 (2026-12-10 ④-1): 결제 상태 이름표가 서버 값("완료" · "실패")으로 짧아져, 이력에 보이던 글자를 그대로 적음
    result: "결제 완료",
  },
  // 신고가 기준(5회)을 넘어 게시글이 자동 숨김
  {
    id: "his-003",
    occurredAt: "2026.11.30 11:05",
    kind: "REPORT_HIDDEN",
    actorType: "SYSTEM",
    targetId: "POST-0088",
    result: "숨김 (기준 5회)",
  },
  // 사찰 운영자가 예약을 취소함
  {
    id: "his-004",
    occurredAt: "2026.11.29 18:20",
    kind: "BOOKING",
    actorType: "OPERATOR",
    targetId: "BK-1037",
    result: adminBookingStatusLabels.CANCELED,
  },
  // 위 취소에 따른 환불
  {
    id: "his-005",
    occurredAt: "2026.11.29 18:21",
    kind: "REFUND",
    actorType: null,
    targetId: "BK-1037",
    // ★ 변경 (2026-12-10 ④-1): 결제 상태 이름표가 서버 값("완료" · "실패")으로 짧아져, 이력에 보이던 글자를 그대로 적음
    result: "환불 완료",
  },
  // 결제 기한(3시간)이 지나 자동 취소
  {
    id: "his-006",
    occurredAt: "2026.11.29 09:00",
    kind: "BOOKING",
    actorType: "SYSTEM",
    targetId: "BK-1031",
    result: adminBookingStatusLabels.CANCELED,
  },
  // 결제 실패 기록
  {
    id: "his-007",
    occurredAt: "2026.11.28 21:13",
    kind: "PAYMENT",
    actorType: null,
    targetId: "BK-1029",
    // ★ 변경 (2026-12-10 ④-1): 결제 상태 이름표가 서버 값("완료" · "실패")으로 짧아져, 이력에 보이던 글자를 그대로 적음
    result: "결제 실패",
  },
  // 관리자가 노쇼로 바꿈
  {
    id: "his-008",
    occurredAt: "2026.11.28 15:30",
    kind: "BOOKING",
    actorType: "ADMIN",
    targetId: "BK-1018",
    result: adminBookingStatusLabels.NOSHOW,
  },
  // 후기가 기준(3회)을 넘어 자동 숨김
  {
    id: "his-009",
    occurredAt: "2026.11.27 10:47",
    kind: "REPORT_HIDDEN",
    actorType: "SYSTEM",
    targetId: "REVIEW-0214",
    result: "숨김 (기준 3회)",
  },
  // 중복 결제 자동 환불
  {
    id: "his-010",
    occurredAt: "2026.11.26 13:02",
    kind: "REFUND",
    actorType: null,
    targetId: "BK-1009",
    result: `${adminRefundTypeLabels.DUPLICATE} 환불`,
  },
];
