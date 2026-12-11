/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/data/admin-dashboard.ts
 * 화면: 관리자 대시보드 (/) 에 보이는 숫자·목록
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 대시보드는 새 임시 데이터를 만들지 않고, **다른 관리자 화면의 임시 데이터를 세어서** 숫자를 만듭니다.
 *   그래서 회원 관리 화면에 8명이 있으면 대시보드 "전체 회원"도 같은 데이터에서 셉니다.
 * - API 가 생기면 이 파일 대신 "대시보드 요약 API" 응답을 쓰면 됩니다. (아직 없음 — 확인 필요)
 *
 * [무엇을 어떻게 세나]
 * - 전체 회원: 회원 중 탈퇴(WITHDRAWN)가 아닌 수            (DDL userAccounts.status)
 * - 등록 사찰: 사찰 중 폐쇄(CLOSED)가 아닌 수               (DDL temples.status)
 * - 게시 중 프로그램: 활성(ACTIVE)이고 관리자 중지가 아닌 수 (DDL programs.status, adminSuspended)
 * - 예약: 예약 전체 수                                     (DDL bookings)
 * - 결제: 거래 중 결제(PAYMENT)이고 완료(SUCCEEDED)인 수     (★ 변경 2026-12-10 ④-1: 서버 상태 값)
 * - 처리 대기: 운영자 신청 대기(PENDING) / 입금 대기(WAITING_DEPOSIT — ★ 변경 ④-1) / 최근 7일 자동 숨김
 * - Figma "답변 대기 QnA" 는 DDL 에 QnA 표가 없어 넣지 않았습니다. (QnA 관리와 같은 판단)
 *
 * [기준일]
 * - "최근 7일"을 셀 기준일을 2026-12-01 로 고정했습니다. (임시)
 *   오늘 날짜(new Date())를 쓰면 날이 지날수록 임시 데이터 숫자가 0 으로 바뀌어 화면 확인이 어렵기 때문입니다.
 *
 * [작동 순서]
 * 1) 다른 화면의 임시 데이터 목록을 가져옴
 * 2) filter(조건에 맞는 것만) → length(개수) 로 셈
 * 3) page.tsx 가 이 값들을 부품에 넘김
 *
 * [연결점]
 * - 가져다 쓰는 것: data/admin-members·temples·programs·bookings·payments·operator-applications·reports
 * - 이 파일을 쓰는 곳: src/app/(admin)/page.tsx
 *
 * [Server / Client]
 * - 값만 계산하는 파일. 서버 화면(page.tsx)에서 읽습니다.
 * ─────────────────────────────────────────────────────────────
 */

// 카드·처리 대기 모양 (모양만 쓰므로 import type)
import type {
  AdminDashboardPendingItem,
  AdminDashboardStat,
} from "@/features/admin/types/admin-dashboard";
// 다른 관리자 화면의 임시 데이터 (같은 데이터를 세어서 숫자가 서로 맞도록)
import { adminMembers } from "@/features/admin/data/admin-members";
import { adminTemples } from "@/features/admin/data/admin-temples";
import { adminPrograms } from "@/features/admin/data/admin-programs";
import { adminBookings } from "@/features/admin/data/admin-bookings";
import { adminPayments } from "@/features/admin/data/admin-payments";
import { adminOperatorApplications } from "@/features/admin/data/admin-operator-applications";
import { adminReportTargets } from "@/features/admin/data/admin-reports";

// "최근 7일"을 셀 기준일 (임시 — 위 [기준일] 설명)
const DASHBOARD_BASE_DATE = "2026-12-01";

// 기준일에서 7일 전 날짜 글자 "2026-11-24" 만들기
// Date.UTC 대신 "…T00:00:00Z"(세계 표준시)로 읽어 컴퓨터 시간대와 상관없이 같은 값이 나오게 함
const sevenDaysAgo = new Date(new Date(`${DASHBOARD_BASE_DATE}T00:00:00Z`).getTime() - 7 * 86400000)
  .toISOString()
  .slice(0, 10);

// "2026.11.29 18:42" → "2026-11-29" (앞 10글자의 점을 줄표로)
const toDateValue = (text: string) => text.slice(0, 10).replaceAll(".", "-");

// 숨김된 콘텐츠 중 최근 7일(7일 전 ~ 기준일) 것만, 숨김 시각이 늦은 것부터
export const adminDashboardRecentHidden = adminReportTargets
  .filter((target) => target.hiddenAt !== undefined)
  .filter((target) => {
    const date = toDateValue(target.hiddenAt ?? "");
    return date >= sevenDaysAgo && date <= DASHBOARD_BASE_DATE;
  })
  // localeCompare: 글자 순서 비교. b 와 a 를 바꿔 써서 늦은 것이 위로
  .sort((a, b) => (b.hiddenAt ?? "").localeCompare(a.hiddenAt ?? ""));

// 요약 카드 5장 (Figma 순서)
export const adminDashboardStats: AdminDashboardStat[] = [
  {
    label: "전체 회원",
    value: adminMembers.filter((member) => member.status !== "WITHDRAWN").length,
    basis: "탈퇴 회원 제외",
  },
  {
    label: "등록 사찰",
    value: adminTemples.filter((temple) => temple.status !== "CLOSED").length,
    basis: "폐쇄 사찰 제외",
  },
  {
    label: "게시 중 프로그램",
    value: adminPrograms.filter((program) => program.status === "ACTIVE" && !program.adminSuspended)
      .length,
    basis: "활성 · 관리자 중지 제외",
  },
  {
    label: "예약",
    value: adminBookings.length,
    basis: "모든 상태 포함",
  },
  {
    label: "결제",
    value: adminPayments.filter(
      (payment) => payment.transactionType === "PAYMENT" && payment.status === "SUCCEEDED",
    ).length,
    basis: "결제 완료 건",
  },
];

// 처리 대기 3줄 (Figma 순서, QnA 줄은 DDL 에 표가 없어 뺌)
export const adminDashboardPendingItems: AdminDashboardPendingItem[] = [
  {
    label: "사찰 운영자 신청 대기",
    count: adminOperatorApplications.filter((item) => item.status === "PENDING").length,
    // ★ 변경 (2026-12-05, 새 Admin #42): [보기] → 신청 대기만 걸러진 목록 (운영자 신청 검색 조건 status)
    href: "/operators?status=PENDING",
  },
  {
    label: "입금 대기 예약",
    // ★ 변경 (2026-12-10 ④-1): 입금 대기 코드를 서버 값으로 (AWAITING_DEPOSIT → WAITING_DEPOSIT)
    count: adminPayments.filter((payment) => payment.status === "WAITING_DEPOSIT").length,
    // ★ 변경 (2026-12-05, 새 Admin #42): [보기] → 입금 대기만 걸러진 목록
    href: "/payments?status=WAITING_DEPOSIT",
  },
  {
    label: "신고로 숨김된 콘텐츠 (최근 7일)",
    count: adminDashboardRecentHidden.length,
    // ★ 변경 (2026-12-05, 새 Admin #42): [보기] → 숨김 상태만 걸러진 목록 (최근 7일 기간은 기준일이 임시라 상태만 거름)
    href: "/reports?status=HIDDEN",
  },
];
