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
  const result = await approveAdminTempleApprovalRequest(approvalRequestUuid, session.accountId);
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
  const result = await rejectAdminTempleApprovalRequest(
    approvalRequestUuid,
    session.accountId,
    trimmed,
  );
  if (result.kind === "ok") revalidatePath(PATH);
  return fromApiResult(result, FAIL);
}
