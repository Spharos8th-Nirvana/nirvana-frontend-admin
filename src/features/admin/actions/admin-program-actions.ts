"use server";

/**
 * 프로그램 관리(/programs) 의 Server Action 모음 (서버에서만 실행)
 *
 * - 회차 불러오기 (PR #77)
 * - ★ 변경 (2026-12-10 — 관리자 API 연결 5단계): 관리자 운영 중지 상태 불러오기 · 운영 중지 · 운영 재개
 *   팀 규칙 06 6.6: Server Action 은 밖에서 바로 부를 수 있는 공개 주소처럼 다룸
 *   → 바꾸는 동작(중지 · 재개)은 여기서 직접 로그인 확인 + 입력값(번호 · 사유) 검사를 한 뒤 API 를 부름
 */

import { revalidatePath } from "next/cache";

import { fromApiResult, type AdminActionResult } from "../api/admin-action-result";
import {
  getAdminProgramSchedules,
  getAdminProgramSuspension,
  resumeAdminProgram,
  suspendAdminProgram,
  type AdminProgramSuspension,
} from "../api/admin-program-temple-api";
import { getAdminSession } from "../auth/session";
import type { AdminProgramSchedule } from "../types/admin-program";

const FAIL = "프로그램 회차를 불러오지 못했습니다.";
// ★ 변경 (5단계): 중지 · 재개 실패 안내, 사유 최대 글자 수 (DDL adminSuspendReason VARCHAR 500 · Swagger maxLength 500)
const SUSPENSION_LOAD_FAIL = "관리자 운영 상태를 불러오지 못했습니다.";
const SUSPEND_FAIL = "운영을 중지하지 못했습니다.";
const RESUME_FAIL = "운영을 재개하지 못했습니다.";
const REASON_MAX = 500;
const PATH = "/programs";

export async function loadProgramSchedulesAction(
  programUuid: string,
): Promise<AdminActionResult<AdminProgramSchedule[]>> {
  const result = await getAdminProgramSchedules(programUuid);
  return fromApiResult(result, FAIL);
}

// ★ 변경 (5단계): 프로그램 번호가 비었거나 너무 길면 서버에 보내지 않음 (주소에 들어가는 값)
function isProgramUuid(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "" && value.length <= 64;
}

// ★ 변경 (5단계): 로그인 확인 (바꾸는 동작 전에). 없으면 로그인 만료 결과
async function requireSession(): Promise<AdminActionResult<AdminProgramSuspension> | null> {
  const session = await getAdminSession();
  if (session) return null;
  return {
    ok: false,
    reason: "unauthorized",
    message: "로그인이 만료되었습니다. 다시 로그인해 주세요.",
  };
}

// ★ 변경 (5단계): 고른 프로그램의 관리자 중지 여부 · 사유 · 시각 (상세 API — 목록에는 이 칸이 없음)
export async function loadProgramSuspensionAction(
  programUuid: string,
): Promise<AdminActionResult<AdminProgramSuspension>> {
  if (!isProgramUuid(programUuid)) {
    return { ok: false, reason: "validation", message: "프로그램 번호가 올바르지 않습니다." };
  }
  const result = await getAdminProgramSuspension(programUuid);
  return fromApiResult(result, SUSPENSION_LOAD_FAIL);
}

// ★ 변경 (5단계): 관리자 운영 중지 — 사유 필수 · 500자 이내
export async function suspendProgramAction(
  programUuid: string,
  reason: string,
): Promise<AdminActionResult<AdminProgramSuspension>> {
  if (!isProgramUuid(programUuid)) {
    return { ok: false, reason: "validation", message: "프로그램 번호가 올바르지 않습니다." };
  }
  const trimmed = typeof reason === "string" ? reason.trim() : "";
  if (trimmed === "") {
    return { ok: false, reason: "validation", message: "조치 사유를 입력해 주세요." };
  }
  if (trimmed.length > REASON_MAX) {
    return {
      ok: false,
      reason: "validation",
      message: `조치 사유는 ${REASON_MAX}자까지 쓸 수 있습니다.`,
    };
  }
  const noSession = await requireSession();
  if (noSession) return noSession;
  const result = await suspendAdminProgram(programUuid, trimmed);
  if (result.kind === "ok") revalidatePath(PATH);
  return fromApiResult(result, SUSPEND_FAIL);
}

// ★ 변경 (5단계): 관리자 운영 재개 — 본문 없음
export async function resumeProgramAction(
  programUuid: string,
): Promise<AdminActionResult<AdminProgramSuspension>> {
  if (!isProgramUuid(programUuid)) {
    return { ok: false, reason: "validation", message: "프로그램 번호가 올바르지 않습니다." };
  }
  const noSession = await requireSession();
  if (noSession) return noSession;
  const result = await resumeAdminProgram(programUuid);
  if (result.kind === "ok") revalidatePath(PATH);
  return fromApiResult(result, RESUME_FAIL);
}
