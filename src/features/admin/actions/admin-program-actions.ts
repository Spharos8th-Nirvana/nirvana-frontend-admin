"use server";

import { fromApiResult, type AdminActionResult } from "../api/admin-action-result";
import { getAdminProgramSchedules } from "../api/admin-program-temple-api";
import type { AdminProgramSchedule } from "../types/admin-program";

const FAIL = "프로그램 회차를 불러오지 못했습니다.";

export async function loadProgramSchedulesAction(
  programUuid: string,
): Promise<AdminActionResult<AdminProgramSchedule[]>> {
  const result = await getAdminProgramSchedules(programUuid);
  return fromApiResult(result, FAIL);
}
