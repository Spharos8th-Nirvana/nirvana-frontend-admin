/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/api/admin-refund-api.ts
 * 화면: 관리자 결제·환불 (/payments) 아래 "확인이 필요한 환불" 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가] (2026-12-10 — 관리자 API 연결 4-2, Issue #86)
 * - booking-payment-service 의 관리자 환불 API 를 부르는 서버 전용 함수입니다.
 *   백엔드 develop 코드(AdminRefundController · AdminRefundRecoveryService)로 동작을 확인했습니다.
 *     GET  /api/v1/admin/payment-refunds                     → 상태를 안 보내면 FAILED · UNKNOWN 환불만 (목록 칸 이름이 items!)
 *     GET  /api/v1/admin/payment-refunds/{refundUuid}        → ★ 변경 (2026-12-11, #106): 한 건 상세 (목록 칸 + 환불 유형 · 수정 시각)
 *     POST /api/v1/admin/payment-refunds/{refundUuid}/reconcile → UNKNOWN 만 PG 에 실제 결과를 물어 상태를 바로잡음 (돈이 움직이지 않음)
 *     POST /api/v1/admin/payment-refunds/{refundUuid}/retry     → FAILED 만 같은 금액으로 환불을 새로 요청 (실제 환불). 다른 상태면 409
 * - 공통 함수는 401 · 403 만 따로 알려 주고 409 는 "그 밖 실패(unavailable)" 로 묶습니다 (공용 파일은 바꾸지 않음).
 *   → 화면은 실패하면 "이미 상태가 바뀌었을 수 있다" 고 안내하고 목록을 새로 불러옵니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: adminApiGet · adminApiPost · AdminApiResult (api/admin-api.ts), AdminRefundIssue · 이름표 (types/admin-payment.ts)
 * - 이 파일을 부르는 것: src/app/(admin)/payments/page.tsx (목록), actions/admin-refund-actions.ts (재확인 · 재시도)
 *
 * [Server 전용]
 * - import "server-only": 로그인 토큰을 다루는 공통 함수를 쓰므로 브라우저 코드에 섞이면 안 됩니다.
 * ─────────────────────────────────────────────────────────────
 */

// 브라우저 코드에 섞이면 빌드가 멈추게 하는 표시
import "server-only";

// 환불 한 건 모양 + 상태 이름표 (값 확인용)
import {
  adminPaymentStatusLabels,
  adminRefundTypeLabels,
  type AdminPaymentStatus,
  type AdminRefundDetail,
  type AdminRefundIssue,
  type AdminRefundType,
} from "../types/admin-payment";
// ★ 변경 (#106): 수정 시각 → 한국 시간 (거래 시각과 같은 도우미)
import { formatPaymentSeoulDateTime } from "../utils/admin-payment-date-time";
// 로그인 토큰을 붙여 관리자 API 를 부르는 공통 함수 + 결과 모양
import { adminApiGet, adminApiPost, type AdminApiResult } from "./admin-api";

// 관리자 환불 주소
const REFUNDS_PATH = "/api/v1/admin/payment-refunds";
// 쪽 번호 값 (서버 상한 100, page · size 따로 — #75 리뷰와 같은 방식)
const LIST_QUERY = "page=0&size=100";
// ★ 변경 (#106): 환불 번호 모양 (UUID). 아니면 서버에 보내지 않음 (주소에 이상한 글자가 들어가는 것도 막음)
const REFUND_UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// 상태 값이 서버 11개 중 하나인지 (Object.hasOwn: 이름표 자기 칸만 봄)
function isStatus(value: unknown): value is AdminPaymentStatus {
  return typeof value === "string" && Object.hasOwn(adminPaymentStatusLabels, value);
}

// 서버 한 줄 → 화면 한 줄. 꼭 필요한 칸이 없으면 null (그 줄만 건너뜀)
function toRefundIssue(item: unknown): AdminRefundIssue | null {
  if (!item || typeof item !== "object") return null;
  const row = item as Record<string, unknown>;
  if (
    typeof row.refundUuid !== "string" ||
    !row.refundUuid ||
    typeof row.paymentUuid !== "string" ||
    typeof row.bookingUuid !== "string" ||
    typeof row.amount !== "number" ||
    !Number.isFinite(row.amount) ||
    !isStatus(row.status)
  ) {
    return null;
  }
  const failureCode =
    typeof row.failureCode === "string" && row.failureCode ? row.failureCode : undefined;
  return {
    id: row.refundUuid,
    paymentUuid: row.paymentUuid,
    bookingUuid: row.bookingUuid,
    amount: row.amount,
    status: row.status,
    ...(failureCode ? { failureCode } : {}),
  };
}

// 결과: 확인이 필요한 환불 목록 + 건너뛴 줄 수
export type AdminRefundIssueList = {
  refunds: AdminRefundIssue[];
  skipped: number;
};

// 확인이 필요한 환불 목록 (FAILED · UNKNOWN). 목록 칸 이름이 content 가 아니라 items
export async function getAdminRefundIssues(): Promise<AdminApiResult<AdminRefundIssueList>> {
  const result = await adminApiGet(`${REFUNDS_PATH}?${LIST_QUERY}`);
  if (result.kind !== "ok") return result;
  const items =
    result.data && typeof result.data === "object"
      ? (result.data as { items?: unknown }).items
      : undefined;
  if (!Array.isArray(items)) return { kind: "unavailable" };
  const refunds: AdminRefundIssue[] = [];
  for (const item of items) {
    const refund = toRefundIssue(item);
    if (refund) refunds.push(refund);
  }
  return { kind: "ok", data: { refunds, skipped: items.length - refunds.length } };
}

// ★ 변경 (2026-12-11, #106): 환불 한 건 상세 (Swagger DetailResponse)
// 1) 번호 모양 검사 → 2) GET → 3) 목록과 같은 칸 검사(toRefundIssue) + 보낸 번호와 같은지 → 4) 유형이 4가지 중 하나인지
// 모양이 다르면 "unavailable" (화면: "환불 상세 정보를 불러오지 못했습니다.")
export async function getAdminRefundDetail(
  refundUuid: string,
): Promise<AdminApiResult<AdminRefundDetail>> {
  // 1) 번호 모양 (page.tsx 가 주소 값을 그대로 넘기므로 여기서 막음)
  if (!REFUND_UUID.test(refundUuid)) return { kind: "unavailable" };

  // 2) 서버에 요청 (401 · 403 · 404 등은 그대로 돌려줌 — 404 는 httpStatus 로 "찾을 수 없음" 안내)
  const result = await adminApiGet(`${REFUNDS_PATH}/${encodeURIComponent(refundUuid)}`);
  if (result.kind !== "ok") return result;

  // 3) 목록 줄과 같은 칸 검사 + 다른 환불이 오지 않았는지
  const refund = toRefundIssue(result.data);
  if (!refund || refund.id.toLowerCase() !== refundUuid.toLowerCase()) {
    return { kind: "unavailable" };
  }
  // 4) 환불 유형 (USER_CANCEL · OPERATOR_CANCEL · SYSTEM_CANCEL · DUPLICATE)
  const row = result.data as Record<string, unknown>;
  if (typeof row.type !== "string" || !Object.hasOwn(adminRefundTypeLabels, row.type)) {
    return { kind: "unavailable" };
  }
  return {
    kind: "ok",
    data: {
      ...refund,
      type: row.type as AdminRefundType,
      updatedAt: formatPaymentSeoulDateTime(row.updatedAt),
    },
  };
}

// 재확인 결과 / 재시도 접수 결과 (화면 안내에 쓰는 상태만)
export type AdminRefundRecoveryResult = {
  /** 재확인이면 같은 환불 번호, 재시도면 새로 만든 환불 번호 */
  refundUuid: string;
  /** 재확인 뒤 상태 / 재시도 접수 상태(REQUESTED) */
  status: AdminPaymentStatus;
};

// 응답 → 결과. 모양이 다르면 unavailable
function parseRecovery(result: AdminApiResult<unknown>): AdminApiResult<AdminRefundRecoveryResult> {
  if (result.kind !== "ok") return result;
  const row = result.data as Record<string, unknown> | null;
  if (!row || typeof row.refundUuid !== "string" || !isStatus(row.status)) {
    return { kind: "unavailable" };
  }
  return { kind: "ok", data: { refundUuid: row.refundUuid, status: row.status } };
}

// 재확인 (UNKNOWN 만 PG 에 결과 확인, 돈이 움직이지 않음)
export function reconcileAdminRefund(
  refundUuid: string,
): Promise<AdminApiResult<AdminRefundRecoveryResult>> {
  return adminApiPost(`${REFUNDS_PATH}/${encodeURIComponent(refundUuid)}/reconcile`).then(
    parseRecovery,
  );
}

// 재시도 (FAILED 만, 같은 금액으로 환불을 새로 요청 — 실제 환불)
export function retryAdminRefund(
  refundUuid: string,
): Promise<AdminApiResult<AdminRefundRecoveryResult>> {
  return adminApiPost(`${REFUNDS_PATH}/${encodeURIComponent(refundUuid)}/retry`).then(
    parseRecovery,
  );
}
