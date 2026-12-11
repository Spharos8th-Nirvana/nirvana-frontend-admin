"use server";

import { revalidatePath } from "next/cache";

import { fromApiResult, type AdminActionResult } from "../api/admin-action-result";
import {
  approveAdminTempleApprovalRequest,
  rejectAdminTempleApprovalRequest,
} from "../api/admin-program-temple-api";
import { getAdminSession } from "../auth/session";
import type { AdminOperatorApplication } from "../types/admin-operator-application";

const PATH = "/operators";
const FAIL = "입점 신청을 처리하지 못했습니다.";

export async function approveOperatorApplicationAction(
  approvalRequestUuid: string,
): Promise<AdminActionResult<AdminOperatorApplication>> {
  const session = await getAdminSession();
  if (!session)
    return {
      ok: false,
      reason: "unauthorized",
      message: "로그인이 만료되었습니다. 다시 로그인해 주세요.",
    };
  // ★ 변경 (2026-12-10 — PR #77 리뷰 5번): 계정 번호(accountId)를 넘기지 않음 — 백엔드가 토큰에서 읽음
  //   위의 로그인 확인은 그대로 둠 (팀 규칙 06 6.6: Server Action 마다 직접 로그인 확인)
  const result = await approveAdminTempleApprovalRequest(approvalRequestUuid);
  if (result.kind === "ok") revalidatePath(PATH);
  return fromApiResult(result, FAIL);
}

export async function rejectOperatorApplicationAction(
  approvalRequestUuid: string,
  rejectReason: string,
): Promise<AdminActionResult<AdminOperatorApplication>> {
  const trimmed = rejectReason.trim();
  if (trimmed === "")
    return { ok: false, reason: "validation", message: "반려 사유를 입력해 주세요." };
  const session = await getAdminSession();
  if (!session)
    return {
      ok: false,
      reason: "unauthorized",
      message: "로그인이 만료되었습니다. 다시 로그인해 주세요.",
    };
  // ★ 변경 (2026-12-10 — PR #77 리뷰 5번): 계정 번호를 넘기지 않음 (승인과 같음)
  const result = await rejectAdminTempleApprovalRequest(approvalRequestUuid, trimmed);
  if (result.kind === "ok") revalidatePath(PATH);
  return fromApiResult(result, FAIL);
}
