/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-dashboard.ts
 * 화면: 관리자 대시보드 (/) 요약 카드 · 처리 대기 칸
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 대시보드의 "요약 카드 한 장"과 "처리 대기 한 줄"의 모양(타입)을 정한 파일입니다.
 * - 값은 data/admin-dashboard.ts 가 다른 관리자 화면의 임시 데이터를 세어서 만듭니다.
 *
 * [값의 출처 — "DDL로 데이터, Figma로 배치"]
 * - 대시보드만의 DDL 표는 없습니다. 숫자는 모두 다른 표를 센 값입니다.
 *   (userAccounts, temples, programs, bookings, paymentTransactions, businessApprovalRequests, reportTargets)
 * - Figma "전일 대비 0%" 는 날짜별로 숫자를 남긴 기록이 DDL 에 없어 계산할 수 없습니다. (확인 필요)
 *
 * [작동 순서]
 * 1) data 파일이 이 모양대로 카드 5장·처리 대기 3줄을 만듭니다.
 * 2) organisms/AdminDashboardStatCards.tsx · AdminDashboardPendingPanel.tsx 가 그립니다.
 *
 * [연결점]
 * - 이 파일을 쓰는 곳: data/admin-dashboard.ts, organisms/AdminDashboardStatCards.tsx,
 *   organisms/AdminDashboardPendingPanel.tsx
 *
 * [Server / Client]
 * - 타입만 있는 파일이라 어디서나 가져다 쓸 수 있습니다.
 * ─────────────────────────────────────────────────────────────
 */

/** 요약 카드 한 장 (Figma 맨 위 카드 5장) */
export type AdminDashboardStat = {
  /** 카드 이름. Figma 글자 그대로 (예: "전체 회원") */
  label: string;
  /** 숫자. 다른 화면의 임시 데이터를 센 값 */
  value: number;
  /** 무엇을 셌는지 한 줄 (카드 아래 작은 글자 — Figma "전일 대비" 자리) */
  basis: string;
};

/** 처리 대기 한 줄 (Figma 오른쪽 "처리 대기" 칸) */
export type AdminDashboardPendingItem = {
  /** 줄 이름. Figma 글자 그대로 (예: "사찰 운영자 신청 대기") */
  label: string;
  /** 건수 */
  count: number;
  /** [보기] 를 누르면 갈 관리자 화면 주소 */
  href: string;
};
