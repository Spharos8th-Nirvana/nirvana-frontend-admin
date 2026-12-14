/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/utils/admin-list-search.ts
 * 화면: 관리자 목록 화면 7곳의 검색줄 → 표
 *       운영자 신청(/operators) · 등록 사찰(/operators/temples) · 프로그램(/programs)
 *       예약(/bookings) · 결제·환불(/payments) · 신고(/reports) · 공지(/notices)
 * ★ 옮김 (2026-12-04, 새 Admin #30): 원본 저장소 #78 (커밋 c7ffd3a) 의 변경을 그대로 옮김. 주소만 /admin/system → /system
 *       ★ 변경 (2026-12-03, 시스템 화면 주소 검색): + 시스템 관리 처리 이력(/system) — 화면 안에서만 거르던 것을 다른 화면과 같은 주소 방식으로
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 화면마다 "주소의 검색 조건 정리(parse…)"와 "조건에 맞는 것만 남기기(filter…)" 함수가 한 쌍씩 있습니다.
 * - 회원 관리(utils/admin-member-search.ts)와 같은 방식입니다:
 *   [검색] → 주소가 ?keyword=…&status=… 로 바뀜 → page.tsx(서버)가 이 함수로 걸러 표에 넘김
 * - 나중에 목록 API 가 생기면, parse 결과를 API 에 넘기고 filter 함수만 빼면 됩니다.
 *
 * [값의 출처]
 * - 선택지 코드는 각 화면 types 파일의 이름표 목록과 같습니다 (DDL 코드 / 일부 임시 — 각 types 주석 참고)
 * - 날짜 칸(신청 기간·등록일·최종 신고일)은 화면 글자 "2026.11.26" 을 "2026-11-26" 으로 바꿔 비교합니다 (임시 데이터가 글자라서)
 *
 * [작동 순서]
 * 1) page.tsx: const search = parse…(await searchParams)
 * 2) page.tsx: const rows = filter…(임시 데이터, search)
 * 3) 걸러진 rows 는 표로, search 는 검색줄 칸에 다시 채움
 *
 * [연결점]
 * - 가져다 쓰는 것: utils/admin-search-params.ts (readParam · pickParam · hasText), 각 화면 types
 * - 이 파일을 쓰는 곳: 위 7개 화면의 page.tsx 와 검색줄(molecules/*SearchBar.tsx — 모양만 import type)
 * - ★ 변경 (2026-12-04, Admin #10): 공지 noticeSearchSuffix 추가 — 공지 목록 · 작성 · 수정 page.tsx 가 씀 (목록 복귀 때 검색 조건 유지)
 *
 * [Server / Client]
 * - 'use client' 없음. 함수만 있어 서버(page.tsx)에서 부릅니다.
 * ─────────────────────────────────────────────────────────────
 */

// 주소 조건 도우미 3개
import {
  type AdminSearchParams,
  hasText,
  pickParam,
  readParam,
} from "@/features/admin/utils/admin-search-params";
// 화면별 데이터 모양과 코드 이름표 (모양만 쓰는 것은 import type)
import {
  adminApiFailureTypeLabels,
  adminApprovalStatusLabels,
  type AdminOperatorApplication,
} from "@/features/admin/types/admin-operator-application";
import {
  adminTempleRegions,
  adminTempleStatusLabels,
  type AdminTemple,
} from "@/features/admin/types/admin-temple";
import { parseAdminProgramCategory, type AdminProgram } from "@/features/admin/types/admin-program";
import { adminBookingStatusLabels, type AdminBooking } from "@/features/admin/types/admin-booking";
import {
  adminPaymentMethodLabels,
  adminPaymentStatusLabels,
  adminTransactionTypeLabels,
  type AdminPayment,
} from "@/features/admin/types/admin-payment";
import {
  adminReportReasonLabels,
  adminReportTargetTypeLabels,
  type AdminReportTarget,
} from "@/features/admin/types/admin-report";
import { adminNoticeStatusLabels, type AdminNotice } from "@/features/admin/types/admin-notice";
// ★ 변경 (2026-12-03, 시스템 화면 주소 검색): 처리 이력 구분 이름표와 모양
import {
  adminHistoryKindLabels,
  type AdminProcessHistory,
} from "@/features/admin/types/admin-system-history";

// 이름표 목록(Record)의 코드만 꺼내기: { PAID: "결제 완료", … } → ["PAID", …]
const codesOf = <T extends string>(labels: Record<T, string>) => Object.keys(labels) as T[];

// "2026.11.26" (또는 "2026.11.26 18:42") → "2026-11-26" — 날짜 칸(<input type="date">) 값과 비교하려고
const toDateValue = (text: string | undefined) => (text ?? "").slice(0, 10).replaceAll(".", "-");

// 날짜가 시작일 이상 · 끝일 이하인지 (빈 칸이면 그쪽 제한 없음). "YYYY-MM-DD" 글자는 크기 비교가 날짜 비교와 같음
const inRange = (text: string | undefined, from: string, to: string) => {
  const date = toDateValue(text);
  return (from === "" || date >= from) && (to === "" || date <= to);
};

// 날짜 칸 값: "YYYY-MM-DD" 모양일 때만 (아니면 "")
const readDate = (params: AdminSearchParams, key: string) => {
  const value = readParam(params, key);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
};

// ───────── 운영자 신청 (/operators) ─────────
export type AdminApplicationSearch = ReturnType<typeof parseApplicationSearch>;
export function parseApplicationSearch(params: AdminSearchParams) {
  return {
    keyword: readParam(params, "keyword"),
    api: pickParam(params, "api", codesOf(adminApiFailureTypeLabels)),
    status: pickParam(params, "status", codesOf(adminApprovalStatusLabels)),
    from: readDate(params, "from"),
    to: readDate(params, "to"),
  };
}
// ★ 추가 (#122): 목록 쪽 나누기 — 주소의 page(1부터) · size(20/50/100, 기본 20)
export const LIST_PAGE_SIZES = [20, 50, 100] as const;
export function parseListPage(params: AdminSearchParams) {
  const page = Number(readParam(params, "page"));
  const size = Number(readParam(params, "size"));
  return {
    page: Number.isSafeInteger(page) && page > 0 ? page - 1 : 0,
    size: (LIST_PAGE_SIZES as readonly number[]).includes(size) ? size : 20,
  };
}

export function filterApplications(rows: AdminOperatorApplication[], s: AdminApplicationSearch) {
  return rows.filter(
    (row) =>
      (s.api === "" || row.apiFailureType === s.api) &&
      (s.status === "" || row.status === s.status) &&
      inRange(row.createdAt, s.from, s.to) &&
      // 검색어: 대표자명 / 등록번호 / 사업자명 (검색줄 안내 글과 같음, ★ 변경 #122: 신청인 ID → 대표자명)
      hasText(s.keyword, row.representativeName, row.registrationNumber, row.businessName),
  );
}

// ───────── 등록 사찰 (/operators/temples) ─────────
export type AdminTempleSearch = ReturnType<typeof parseTempleSearch>;
export function parseTempleSearch(params: AdminSearchParams) {
  return {
    keyword: readParam(params, "keyword"),
    region: pickParam(params, "region", adminTempleRegions),
    status: pickParam(params, "status", codesOf(adminTempleStatusLabels)),
    // 정렬은 "전체"가 없어서, 모르는 값이면 기본 "최신 등록순"
    sort: pickParam(params, "sort", ["latest", "name"] as const) || "latest",
    from: readDate(params, "from"),
    to: readDate(params, "to"),
  };
}
export function filterTemples(rows: AdminTemple[], s: AdminTempleSearch) {
  const found = rows.filter(
    (row) =>
      (s.region === "" || row.region === s.region) &&
      (s.status === "" || row.status === s.status) &&
      inRange(row.createdAt, s.from, s.to) &&
      // 검색어: 사찰명 / 담당 운영자 아이디
      hasText(s.keyword, row.name, row.ownerLoginId),
  );
  // 정렬: 최신 등록순 = 등록일 늦은 것부터 / 사찰명순 = 가나다순. [...found]: 원본을 바꾸지 않게 복사
  return [...found].sort((a, b) =>
    s.sort === "name" ? a.name.localeCompare(b.name, "ko") : b.createdAt.localeCompare(a.createdAt),
  );
}

// ───────── 프로그램 (/programs) ─────────
export type AdminProgramSearch = ReturnType<typeof parseProgramSearch>;
export function parseProgramSearch(params: AdminSearchParams) {
  return {
    keyword: readParam(params, "keyword"),
    // ADMIN_SUSPENDED = "관리자 중지" (DDL adminSuspended — 상태 코드와 따로 있는 표시)
    status: pickParam(params, "status", ["ACTIVE", "SUSPENDED", "ADMIN_SUSPENDED"] as const),
    // ★ 변경 (2026-12-11, #91): 새 값 5개는 그대로, 예전 주소의 옛 값(OVERNIGHT 등)은 새 값으로, 모르는 값은 "" (전체)
    category: parseAdminProgramCategory(readParam(params, "category")) ?? "",
  };
}
export function filterPrograms(rows: AdminProgram[], s: AdminProgramSearch) {
  return rows.filter((row) => {
    if (s.status === "ADMIN_SUSPENDED" && !row.adminSuspended) return false;
    if ((s.status === "ACTIVE" || s.status === "SUSPENDED") && row.status !== s.status)
      return false;
    if (s.category !== "" && row.category !== s.category) return false;
    // 검색어: 사찰명 / 프로그램명
    return hasText(s.keyword, row.templeName, row.name);
  });
}

// ───────── 예약 (/bookings) ─────────
export type AdminBookingSearch = ReturnType<typeof parseBookingSearch>;
export function parseBookingSearch(params: AdminSearchParams) {
  return {
    number: readParam(params, "number"),
    temple: readParam(params, "temple"),
    user: readParam(params, "user"),
    status: pickParam(params, "status", codesOf(adminBookingStatusLabels)),
  };
}
export function filterBookings(rows: AdminBooking[], s: AdminBookingSearch) {
  return rows.filter(
    (row) =>
      (s.status === "" || row.status === s.status) &&
      hasText(s.number, row.bookingNumber) &&
      hasText(s.temple, row.templeName) &&
      hasText(s.user, row.contactName),
  );
}

// ───────── 결제·환불 (/payments) ─────────
export type AdminPaymentSearch = ReturnType<typeof parsePaymentSearch>;
export function parsePaymentSearch(params: AdminSearchParams) {
  return {
    number: readParam(params, "number"),
    type: pickParam(params, "type", codesOf(adminTransactionTypeLabels)),
    status: pickParam(params, "status", codesOf(adminPaymentStatusLabels)),
    method: pickParam(params, "method", codesOf(adminPaymentMethodLabels)),
  };
}
export function filterPayments(rows: AdminPayment[], s: AdminPaymentSearch) {
  return rows.filter(
    (row) =>
      (s.type === "" || row.transactionType === s.type) &&
      (s.status === "" || row.status === s.status) &&
      (s.method === "" || row.method === s.method) &&
      // 번호: 결제 번호(P-…) 또는 예약 번호(R-…)
      hasText(s.number, row.paymentNumber, row.bookingNumber),
  );
}

// ───────── 신고 (/reports) ─────────
export type AdminReportSearch = ReturnType<typeof parseReportSearch>;
export function parseReportSearch(params: AdminSearchParams) {
  return {
    target: pickParam(params, "target", codesOf(adminReportTargetTypeLabels)),
    reason: pickParam(params, "reason", codesOf(adminReportReasonLabels)),
    // 상태: 노출 / 자동 숨김 (DDL hiddenAt 이 있으면 숨김)
    status: pickParam(params, "status", ["VISIBLE", "HIDDEN"] as const),
    from: readDate(params, "from"),
    to: readDate(params, "to"),
  };
}
export function filterReportTargets(rows: AdminReportTarget[], s: AdminReportSearch) {
  return rows.filter((row) => {
    if (s.target !== "" && row.targetType !== s.target) return false;
    // 신고 유형: 그 대상에 들어온 신고 중 하나라도 그 유형이면
    if (s.reason !== "" && !row.reports.some((report) => report.reasonType === s.reason))
      return false;
    if (s.status === "HIDDEN" && row.hiddenAt === undefined) return false;
    if (s.status === "VISIBLE" && row.hiddenAt !== undefined) return false;
    // 기간: 최종 신고일 기준
    return inRange(row.lastReportedAt, s.from, s.to);
  });
}

// ───────── 공지 (/notices) ─────────
export type AdminNoticeSearch = ReturnType<typeof parseNoticeSearch>;
export function parseNoticeSearch(params: AdminSearchParams) {
  return {
    keyword: readParam(params, "keyword"),
    // 게시 상태 3가지 + HIDDEN(숨김 — DDL hidden 칸)
    status: pickParam(params, "status", [...codesOf(adminNoticeStatusLabels), "HIDDEN"] as const),
    // ★ 변경 (#117): pinned(상단 고정) 조건을 뺌 — 고정 여부를 읽을 API 없음
  };
}

/** 작성·수정 화면을 오갈 때 적용된 공지 검색 조건을 유지합니다. */
// ★ 변경 (2026-12-04, Admin #10 — 목록 복귀 때 검색 조건 유지):
//   정리된 공지 검색 조건 → 주소 뒤에 붙일 글자 "?keyword=…&status=…" 를 만듭니다.
//   목록 → 작성/수정 → [취소]·위치 링크로 돌아올 때 이 글자를 붙여, 다시 검색하지 않아도 같은 목록이 보이게 합니다.
//   parse 를 거친 값만 받으므로 상태는 정해진 코드만 들어오고, 검색어는 URLSearchParams 가 주소용 글자로 바꿔 줍니다.
export function noticeSearchSuffix(search: AdminNoticeSearch) {
  // 빈 조건("" = 전체)은 빼고 남은 조건만 주소 조건으로 (빈 칸까지 붙이면 주소가 지저분해짐)
  const query = new URLSearchParams(Object.entries(search).filter(([, value]) => value !== ""));
  // 조건이 하나라도 있으면 "?…", 없으면 빈 글자 → /notices 그대로
  return query.size ? `?${query}` : "";
}

export function filterNotices(rows: AdminNotice[], s: AdminNoticeSearch) {
  return rows.filter((row) => {
    if (s.status === "HIDDEN" && !row.hidden) return false;
    if (s.status !== "" && s.status !== "HIDDEN" && (row.hidden || row.status !== s.status))
      return false;
    // 검색어: 공지 제목
    return hasText(s.keyword, row.title);
  });
}

// ───────── 시스템 관리 처리 이력 (/system) ─────────
// ★ 변경 (2026-12-03, 시스템 화면 주소 검색)
// 예전에는 templates/AdminSystemTemplate.tsx 안에서 useState 로 걸렀습니다. 거르는 규칙은 그대로 옮김:
//   구분: 같은지 / 기간: 일시의 날짜가 시작일 이상·끝일 이하인지 / 대상 ID: 그 글자가 들어 있는지(대소문자 무시)
export type AdminHistorySearch = ReturnType<typeof parseHistorySearch>;
export function parseHistorySearch(params: AdminSearchParams) {
  return {
    kind: pickParam(params, "kind", codesOf(adminHistoryKindLabels)),
    from: readDate(params, "from"),
    to: readDate(params, "to"),
    target: readParam(params, "target"),
  };
}
export function filterHistories(rows: AdminProcessHistory[], s: AdminHistorySearch) {
  return rows.filter(
    (row) =>
      (s.kind === "" || row.kind === s.kind) &&
      // 기간: 일시 "2026.11.30 16:42" 의 날짜 부분으로
      inRange(row.occurredAt, s.from, s.to) &&
      // 대상 ID: bk-1042 로 찾아도 BK-1042 가 나옴
      hasText(s.target, row.targetId),
  );
}
