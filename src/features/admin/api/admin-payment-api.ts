/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/api/admin-payment-api.ts
 * 화면: 관리자 결제·환불 (/payments) 가 서버 거래 목록을 받을 때 씀
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가] (2026-12-10 — 관리자 API 연결 ④-1, 상태 값은 서버 것 그대로 = A안)
 * - booking-payment-service 의 관리자 거래 목록 API 를 부르는 서버 전용 함수입니다.
 *     GET /api/v1/admin/payments  (Swagger "전체 결제·환불 거래 조회", 최신 거래순)
 * - 결제와 환불이 한 목록으로 옵니다 (type = PAYMENT / REFUND).
 * - 서버 한 줄(Transaction)을 화면 한 줄(AdminPayment) 모양으로 바꿉니다.
 *   · orderId(주문 번호) → 화면 "주문 번호"(paymentNumber 칸)
 *   · createdAt(거래 시각, date-time) → 한국 시간 "2026.12.10 14:40"
 *   · 승인 시각 · 계좌 · 입금 기한 · 환불 종류는 이 목록에 없어 비워 둠 (관리자 상세 API 없음)
 *
 * [작동 순서]
 * 1) 페이지가 주소 검색 조건(번호 · 거래 유형 · 상태 · 결제 수단)을 넘깁니다.
 * 2) 서버 이름(number · type · status · method)으로 바꿔 주소 뒤에 붙입니다. page=0&size=100 (서버 상한 100)
 *    번호는 서버가 "완전 일치" 로 찾습니다 (거래 UUID · 주문 ID · 예약번호 · 예약 UUID — Swagger 설명)
 * 3) 공통 함수 adminApiGet 이 로그인 토큰을 붙여 부르고, 401 · 403 · 서버 오류를 나눠 돌려줍니다.
 * 4) 줄마다 모양을 확인하고, 다른 줄은 그 줄만 건너뜁니다 (#75 리뷰에서 권해 주신 방식).
 *
 * [연결점]
 * - 가져다 쓰는 것: adminApiGet · AdminApiResult (api/admin-api.ts), AdminPayment 타입 · 이름표 (types/admin-payment.ts),
 *   AdminPaymentSearch (utils/admin-list-search.ts)
 * - 이 파일을 부르는 것: src/app/(admin)/payments/page.tsx
 * - 본보기: api/admin-booking-api.ts (#80, 같은 4단계 방식)
 *
 * [Server 전용]
 * - import "server-only": 로그인 토큰을 다루는 공통 함수를 쓰므로 브라우저 코드에 섞이면 안 됩니다.
 * ─────────────────────────────────────────────────────────────
 */

// 브라우저 코드에 섞이면 빌드가 멈추게 하는 표시 (토큰을 다루는 서버 전용 파일)
import "server-only";

// 화면 거래 한 줄 모양 + 이름표 (값이 맞는지 확인할 때 씀)
import {
  adminPaymentMethodLabels,
  adminPaymentStatusLabels,
  adminTransactionTypeLabels,
  type AdminPayment,
} from "../types/admin-payment";
// 주소에서 정리한 결제 검색 조건 모양
import type { AdminPaymentSearch } from "../utils/admin-list-search";
// 로그인 토큰을 붙여 관리자 API 를 부르는 공통 함수 + 결과 모양
import { adminApiGet, type AdminApiResult } from "./admin-api";

// 관리자 거래 목록 주소
const PAYMENTS_PATH = "/api/v1/admin/payments";

// 서버가 주는 쪽(page) 모양에서 목록 배열만 꺼냄. 모양이 다르면 null
function parsePageContent(data: unknown): unknown[] | null {
  if (!data || typeof data !== "object") return null;
  const content = (data as { content?: unknown }).content;
  return Array.isArray(content) ? content : null;
}

// 값이 이름표에 있는 코드인지 (Object.hasOwn: 이름표 자기 칸만 봄)
function isCode<T extends string>(labels: Record<T, string>, value: unknown): value is T {
  return typeof value === "string" && Object.hasOwn(labels, value);
}

// 거래 시각(Swagger date-time) → 한국 시간 "2026.12.10 14:40"
// 결제 서비스는 UTC로 실행되고 createdAt을 LocalDateTime으로 직렬화해 오프셋이 생략될 수 있습니다.
const SEOUL_DATE_TIME = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const HAS_OFFSET = /T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$/;
const UTC_DATE_TIME_WITHOUT_OFFSET = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/;
const PLAIN_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function formatSeoulDateTime(value: unknown): string | undefined {
  if (typeof value !== "string" || !value) return undefined;
  const dateOnly = PLAIN_DATE.exec(value);
  if (dateOnly) {
    return `${dateOnly[1]}.${dateOnly[2]}.${dateOnly[3]}`;
  }
  const timestamp = UTC_DATE_TIME_WITHOUT_OFFSET.test(value)
    ? `${value.replace(" ", "T")}Z`
    : value;
  if (!HAS_OFFSET.test(timestamp)) return undefined;
  const parsed = new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) return undefined;
  const parts = SEOUL_DATE_TIME.formatToParts(parsed);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")}.${part("month")}.${part("day")} ${part("hour")}:${part("minute")}`;
}

// 서버 한 줄 → 화면 한 줄. 꼭 필요한 칸이 없거나 값이 모르는 코드면 null (그 줄만 건너뜀)
function toPayment(item: unknown): AdminPayment | null {
  if (!item || typeof item !== "object") return null;
  const row = item as Record<string, unknown>;
  if (
    typeof row.transactionUuid !== "string" ||
    !row.transactionUuid ||
    typeof row.bookingNumber !== "string" ||
    !isCode(adminTransactionTypeLabels, row.type) ||
    !isCode(adminPaymentStatusLabels, row.status) ||
    !isCode(adminPaymentMethodLabels, row.method) ||
    typeof row.amount !== "number" ||
    !Number.isFinite(row.amount)
  ) {
    return null;
  }
  const createdAt = formatSeoulDateTime(row.createdAt);
  return {
    id: row.transactionUuid,
    // 주문 번호가 없으면 거래 번호 앞 8자리로 대신 보여 줌
    paymentNumber:
      typeof row.orderId === "string" && row.orderId
        ? row.orderId
        : row.transactionUuid.slice(0, 8),
    bookingNumber: row.bookingNumber,
    transactionType: row.type,
    amount: row.amount,
    method: row.method,
    pgProvider: typeof row.pgProvider === "string" && row.pgProvider ? row.pgProvider : "—",
    status: row.status,
    ...(createdAt ? { createdAt } : {}),
  };
}

// 화면 검색 조건 → 서버 주소 뒤 조건 (빈 칸은 보내지 않음)
function toQuery(search: AdminPaymentSearch): string {
  const params = new URLSearchParams({ page: "0", size: "100" });
  if (search.number) params.set("number", search.number);
  if (search.type) params.set("type", search.type);
  if (search.status) params.set("status", search.status);
  if (search.method) params.set("method", search.method);
  return params.toString();
}

// 결과: 서버 거래 목록(화면 모양) + 건너뛴 줄 수
export type AdminPaymentList = {
  payments: AdminPayment[];
  skipped: number;
};

// 이름 붙여 내보내기: 결제·환불 페이지에서 부름
export async function getAdminPayments(
  search: AdminPaymentSearch,
): Promise<AdminApiResult<AdminPaymentList>> {
  const result = await adminApiGet(`${PAYMENTS_PATH}?${toQuery(search)}`);
  if (result.kind !== "ok") return result;
  const content = parsePageContent(result.data);
  if (!content) return { kind: "unavailable" };
  const payments: AdminPayment[] = [];
  for (const item of content) {
    const payment = toPayment(item);
    if (payment) payments.push(payment);
  }
  return { kind: "ok", data: { payments, skipped: content.length - payments.length } };
}
