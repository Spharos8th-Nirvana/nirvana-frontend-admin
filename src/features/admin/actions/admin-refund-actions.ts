"use server";

/**
 * 결제·환불(/payments) "확인이 필요한 환불" 의 Server Action (서버에서만 실행)
 * ★ (2026-12-10 — 관리자 API 연결 4-2, Issue #86)
 *
 * - 팀 규칙 06 6.6: Server Action 은 밖에서 바로 부를 수 있는 공개 주소처럼 다룸
 *   → 로그인 확인 + 환불 번호(UUID 모양) 검사 뒤에만 API 를 부름
 * - 성공하면 /payments 를 다시 그리게 함 (revalidatePath) — 목록 · 거래 표가 새 상태로 바뀜
 */

import { revalidatePath } from "next/cache";

import { fromApiResult, type AdminActionResult } from "../api/admin-action-result";
import {
  reconcileAdminRefund,
  retryAdminRefund,
  type AdminRefundRecoveryResult,
} from "../api/admin-refund-api";
import { getAdminSession } from "../auth/session";

const PATH = "/payments";
// 실패 안내: 공용 함수가 409(이미 상태가 바뀜)를 따로 알려 주지 않아, 그 가능성을 함께 안내
const RECONCILE_FAIL = "환불 결과를 다시 확인하지 못했습니다. 잠시 뒤 다시 시도해 주세요.";
const RETRY_FAIL =
  "환불을 다시 요청하지 못했습니다. 이미 상태가 바뀌었을 수 있어 목록을 새로 불러왔습니다.";
// 환불 번호 모양 (UUID)
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 로그인 · 번호 검사. 통과하면 null, 아니면 화면에 돌려줄 실패 결과
async function check(
  refundUuid: unknown,
): Promise<AdminActionResult<AdminRefundRecoveryResult> | null> {
  if (typeof refundUuid !== "string" || !UUID_PATTERN.test(refundUuid)) {
    return { ok: false, reason: "validation", message: "환불 번호가 올바르지 않습니다." };
  }
  const session = await getAdminSession();
  if (!session) {
    return {
      ok: false,
      reason: "unauthorized",
      message: "로그인이 만료되었습니다. 다시 로그인해 주세요.",
    };
  }
  return null;
}

// 재확인 (돈이 움직이지 않음)
export async function reconcileRefundAction(
  refundUuid: string,
): Promise<AdminActionResult<AdminRefundRecoveryResult>> {
  const blocked = await check(refundUuid);
  if (blocked) return blocked;
  const result = await reconcileAdminRefund(refundUuid);
  revalidatePath(PATH);
  return fromApiResult(result, RECONCILE_FAIL);
}

// 재시도 (실제 환불 — 화면이 확인 창을 받은 뒤에만 부름)
export async function retryRefundAction(
  refundUuid: string,
): Promise<AdminActionResult<AdminRefundRecoveryResult>> {
  const blocked = await check(refundUuid);
  if (blocked) return blocked;
  const result = await retryAdminRefund(refundUuid);
  // 실패해도 다시 그림 — 이미 상태가 바뀌었으면(409) 새 목록으로 보여 주려고
  revalidatePath(PATH);
  return fromApiResult(result, RETRY_FAIL);
}
