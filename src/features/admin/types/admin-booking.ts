/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-booking.ts
 * 화면: 관리자 예약 관리 (/bookings) 에서 쓰는 "예약 한 건"의 데이터 모양
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 사용자가 체험 프로그램을 예약한 "예약 한 건"이 관리자 목록에서 어떤 정보를 갖는지 "모양(타입)"만 정해 두는 파일입니다. (붕어빵 틀)
 * - 화면 코드는 없습니다. 실제 값은 data/admin-bookings.ts(임시 데이터)에 넣습니다.
 * - 예약 상태의 화면 글자(예: PENDING_PAYMENT → "결제 대기")를 정한 "이름표 목록"도 함께 둡니다.
 *
 * [값의 출처 — 기준: DDL로 데이터, Figma로 배치 (03_AI_RULES.md 8-7)]
 * - 칸 이름과 값: DDL 후보 파일 nirvana_all.sql (2026-11-23 기준)의 bookings 표 (예약·결제 서비스)
 * - 화면 글자: Figma "6. 예약 관리" 그림의 글자 (refs\6. 예약 관리.png)
 * - ⚠️ 이 DDL 파일이 팀 공식 최신본인지는 아직 확인 필요입니다.
 *
 * [Figma 메모와 DDL 비교] — 발표 때 짚을 점
 * - Figma 메모: "예약 상태: 결제 대기 → 예약 확정 → 이용 완료 / 취소 / 노쇼 (승인 단계 없음)"
 * - Figma 메모: "DB 예약 상태에 승인 대기·거절이 남아 있어 정리 필요 (DB 반영 요청) — 확인하기"
 * - 지금 DDL bookings.status 는 PENDING_PAYMENT · CONFIRMED · COMPLETED · CANCELED · NOSHOW 5가지뿐입니다.
 *   → 승인 대기·거절은 이미 빠져 있습니다. Figma 메모의 요청이 DDL 에 반영된 것으로 보입니다. (팀 확인 필요)
 *
 * [작동 순서]
 * 1) 이 파일이 예약 상태 종류, 예약 한 건의 모양, 한글 이름표 목록을 내보냅니다.
 * 2) data/admin-bookings.ts 가 이 모양대로 임시 예약을 만듭니다.
 * 3) 검색줄·표가 코드 값을 이름표 목록으로 한글로 바꿔 화면에 그립니다.
 *
 * [연결점]
 * - 이 모양을 쓸 곳: data/admin-bookings.ts, molecules/AdminBookingSearchBar.tsx (예약 상태 ▼),
 *   organisms/AdminBookingTable.tsx (전체 예약 표)
 * - 본보기: types/admin-program.ts (#40), types/admin-temple.ts (#37)
 *
 * [Server/Client Component]
 * - 해당 없음. "모양"과 "글자 목록"만 있는 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

/**
 * 예약 상태. DDL bookings.status 의 값 5가지 (기본값 PENDING_PAYMENT)
 * - PENDING_PAYMENT: 결제 대기 (예약 신청 후 3시간 안에 결제해야 함, DDL expiresAt — 지나면 자동 취소)
 * - CONFIRMED: 예약 확정 (결제 완료)
 * - COMPLETED: 이용 완료 (체험을 마침)
 * - CANCELED: 취소 (사용자·운영자 취소 또는 결제 기한 만료)
 * - NOSHOW: 노쇼 (예약하고 오지 않음)
 */
// | 는 "또는". 이 5가지 말고 다른 글자를 넣으면 TypeScript가 오류로 알려 줍니다.
export type AdminBookingStatus =
  "PENDING_PAYMENT" | "CONFIRMED" | "COMPLETED" | "CANCELED" | "NOSHOW";

/** 예약 한 건 (전체 예약 표의 한 줄) */
// export: 다른 파일에서 import 해서 쓸 수 있게 내보냅니다.
export type AdminBooking = {
  /** 예약을 서로 구분하는 값. 표의 key 로 씁니다. DDL: bookings.uuid (화면에서는 글자, 임시) */
  id: string;
  /** 예약 번호. 표 1번째 칸. Figma 예시 "R-0000" 모양 (임시). DDL: bookingNumber (VARCHAR 30, 외부 노출용) */
  bookingNumber: string;
  /**
   * 사찰명. 표 2번째 칸 "사찰"
   * DDL: bookings 에는 templeUuid 만 있고, 이름은 다른 서비스(프로그램·사찰)의 temples.name 입니다. (API 가 함께 줄지 확인 필요)
   */
  templeName: string;
  /**
   * 사용자(예약자 이름). 표 3번째 칸 "사용자"
   * DDL: contactName = "예약자 이름 스냅샷" (예약할 때 적은 이름을 그대로 저장한 값)
   * 회원 계정 이름(userUuid → 회원 서비스)과 다를 수 있습니다. 어느 쪽을 보여 줄지 팀 확인 필요 (지금은 예약자 이름)
   */
  contactName: string;
  /** 프로그램명. 표 4번째 칸. DDL: programTitle = "예약 당시 프로그램명 스냅샷" (프로그램 이름이 나중에 바뀌어도 그대로) */
  programTitle: string;
  /**
   * 체험일. 표 5번째 칸. "2026.12.05" 처럼 화면 글자 그대로 (임시)
   * DDL: bookings 에는 scheduleUuid 만 있고, 날짜는 scheduleInventory.startDate (같은 서비스) 입니다.
   */
  experienceDate: string;
  /** 예약 상태. 표 6번째 칸 배지. DDL: status */
  status: AdminBookingStatus;
};

/**
 * 예약 상태 → 화면 글자 (Figma 배지 글자 그대로)
 * Record<A, B> = "A의 값 하나하나마다 B 하나씩 짝지은 목록". 하나라도 빠뜨리면 TypeScript가 알려 줍니다.
 */
export const adminBookingStatusLabels: Record<AdminBookingStatus, string> = {
  // 결제 전 → 테두리 배지
  PENDING_PAYMENT: "결제 대기",
  // 결제 완료 → 테두리 배지
  CONFIRMED: "예약 확정",
  // 체험 끝 → 테두리 배지
  COMPLETED: "이용 완료",
  // 취소 → 진한 배지 (Figma 와 같음, 눈여겨볼 예약)
  CANCELED: "취소",
  // 노쇼 → 진한 배지 (Figma 와 같음)
  NOSHOW: "노쇼",
};
