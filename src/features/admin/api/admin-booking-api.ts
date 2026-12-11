/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/api/admin-booking-api.ts
 * 화면: 관리자 예약 관리 (/bookings) 가 서버 예약 목록을 받을 때 씀
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가] (2026-12-10, Issue #80 — 관리자 API 연결 4단계)
 * - booking-payment-service 의 관리자 예약 목록 API 를 부르는 서버 전용 함수입니다.
 *     GET /api/v1/admin/bookings  (Swagger "전체 예약 조회")
 * - 서버가 주는 한 줄(AdminBookingSummaryResponse)을 화면의 예약 한 줄(AdminBooking) 모양으로 바꿉니다.
 *   칸 이름은 거의 같고, 서버의 startDate 만 화면에서 "체험일"(experienceDate) 이라는 이름입니다.
 *
 * [작동 순서]
 * 1) 페이지가 주소 검색 조건(예약 번호 · 사찰 · 사용자 · 상태)을 넘깁니다.
 * 2) 조건을 서버 이름(bookingNumber · templeName · contactName · status)으로 바꿔 주소 뒤에 붙입니다.
 *    쪽 번호 값은 다른 관리자 목록과 같이 page=0&size=100 (PR #75 리뷰: page · size 를 따로 보냄)
 * 3) 공통 함수 adminApiGet 이 로그인 토큰을 붙여 부르고, 401 · 403 · 서버 오류를 나눠 돌려줍니다.
 * 4) 받은 목록의 줄마다 모양을 확인합니다. 모양이 다른 줄은 그 줄만 건너뜁니다.
 *    (PR #75 리뷰에서 권해 주신 방식 — 한 줄 때문에 목록 전체가 실패로 바뀌지 않게)
 *
 * [연결점]
 * - 가져다 쓰는 것: adminApiGet · AdminApiResult (api/admin-api.ts), AdminBooking 타입 · 상태 이름표 (types/admin-booking.ts),
 *   AdminBookingSearch (utils/admin-list-search.ts)
 * - 이 파일을 부르는 것: src/app/(admin)/bookings/page.tsx
 * - 본보기: api/admin-community-api.ts (#24, 서버 목록 → 화면 모양)
 *
 * [Server 전용]
 * - import "server-only": 로그인 토큰을 다루는 공통 함수를 쓰므로 브라우저 코드에 섞이면 안 됩니다.
 * ─────────────────────────────────────────────────────────────
 */

// 브라우저 코드에 섞이면 빌드가 멈추게 하는 표시 (토큰을 다루는 서버 전용 파일)
import "server-only";

// 화면의 예약 한 줄 모양 + 상태 이름표 (상태 값이 맞는지 확인할 때 씀)
import { adminBookingStatusLabels, type AdminBooking } from "../types/admin-booking";
// 주소에서 정리한 예약 검색 조건 모양
import type { AdminBookingSearch } from "../utils/admin-list-search";
// 로그인 토큰을 붙여 관리자 API 를 부르는 공통 함수 + 결과 모양
import { adminApiGet, type AdminApiResult } from "./admin-api";

// 관리자 예약 목록 주소
const BOOKINGS_PATH = "/api/v1/admin/bookings";

// 서버가 주는 쪽(page) 모양에서 쓰는 칸만: 목록은 content 에 들어 있음
type PageBody = {
  content?: unknown;
};

// 서버 응답에서 목록 배열만 꺼냄. 모양이 다르면 null (= 목록 전체를 못 믿음)
function parsePageContent(data: unknown): unknown[] | null {
  if (!data || typeof data !== "object") return null;
  const content = (data as PageBody).content;
  return Array.isArray(content) ? content : null;
}

// 상태 값이 화면이 아는 5가지 중 하나인지 (이름표에 있는 값만 통과)
// Object.hasOwn: 이름표 자기 칸만 봄 ("toString" 같은 기본 이름이 통과하지 않게)
function isBookingStatus(value: unknown): value is AdminBooking["status"] {
  return typeof value === "string" && Object.hasOwn(adminBookingStatusLabels, value);
}

// 체험일: 서버는 "2026-12-12" (일정 날짜, 시간대 없음) → 화면은 "2026.12.12"
// 팀 규칙 06 6.16: 일정 날짜는 new Date() 로 바꾸지 않고 글자 그대로 (하루 밀림 방지)
function toExperienceDate(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return match ? `${match[1]}.${match[2]}.${match[3]}` : null;
}

// 서버 한 줄 → 화면 한 줄. 모양이 다르면 null (그 줄만 건너뜀)
function toBooking(item: unknown): AdminBooking | null {
  if (!item || typeof item !== "object") return null;
  const row = item as Record<string, unknown>;
  const experienceDate = toExperienceDate(row.startDate);
  if (
    typeof row.bookingUuid !== "string" ||
    !row.bookingUuid ||
    typeof row.bookingNumber !== "string" ||
    typeof row.templeName !== "string" ||
    typeof row.contactName !== "string" ||
    typeof row.programTitle !== "string" ||
    !experienceDate ||
    !isBookingStatus(row.status)
  ) {
    return null;
  }
  return {
    id: row.bookingUuid,
    bookingNumber: row.bookingNumber,
    templeName: row.templeName,
    contactName: row.contactName,
    programTitle: row.programTitle,
    experienceDate,
    status: row.status,
  };
}

// 화면 검색 조건 → 서버 주소 뒤 조건 (빈 칸은 보내지 않음)
function toQuery(search: AdminBookingSearch): string {
  const params = new URLSearchParams({ page: "0", size: "100" });
  if (search.number) params.set("bookingNumber", search.number);
  if (search.temple) params.set("templeName", search.temple);
  if (search.user) params.set("contactName", search.user);
  if (search.status) params.set("status", search.status);
  return params.toString();
}

// 결과: 서버 목록(화면 모양) + 건너뛴 줄 수
export type AdminBookingList = {
  bookings: AdminBooking[];
  skipped: number;
};

// 이름 붙여 내보내기: 예약 페이지에서 부름
export async function getAdminBookings(
  search: AdminBookingSearch,
): Promise<AdminApiResult<AdminBookingList>> {
  // 로그인 토큰을 붙여 부름 (401 · 403 · 서버 오류는 공통 함수가 나눠 줌)
  const result = await adminApiGet(`${BOOKINGS_PATH}?${toQuery(search)}`);
  if (result.kind !== "ok") return result;

  // 목록 배열 자체가 없으면 응답 모양이 다른 것 → 실패로 처리
  const content = parsePageContent(result.data);
  if (!content) return { kind: "unavailable" };

  // 줄마다 바꾸고, 모양이 다른 줄은 빼고 그 수만 셈
  const bookings: AdminBooking[] = [];
  for (const item of content) {
    const booking = toBooking(item);
    if (booking) bookings.push(booking);
  }
  return { kind: "ok", data: { bookings, skipped: content.length - bookings.length } };
}
