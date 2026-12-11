/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/actions/admin-temple-actions.ts  (★ 새 파일 2026-12-11, #98)
 * 하는 일: 등록 사찰 [운영 중지] 대화상자에서 보낸 값을 서버에서 검사하고 관리자 API 를 부르는 Server Action
 * ─────────────────────────────────────────────────────────────
 *
 * [작동 순서]
 * 1) 로그인 확인 (getAdminSession) — 없으면 "로그인이 만료되었습니다."
 * 2) 사찰 번호가 UUID 모양인지 (isAdminTempleUuid, #96) — 아니면 서버에 보내지 않음
 * 3) 중지 사유: 앞뒤 빈칸을 지우고 1~255자 (Swagger AdminChangeTempleStatusRequest.reason maxLength 255, 필수)
 * 4) suspendAdminTemple → PATCH /api/v1/admin/temples/{번호}/status { status: "INACTIVE", reason }
 * 5) 성공하면 /operators/temples 를 다시 그리게 함(revalidatePath) → 목록의 상태가 "비활성"으로 바뀜
 *
 * [왜 서버에서 다시 검사하나]
 * - 화면(대화상자)에도 maxLength · required 가 있지만, 브라우저 검사는 우회할 수 있어서 서버에서 한 번 더 막습니다.
 *   (AGENTS.md: Server Action 에서 인증과 권한을 검증)
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일의 함수들은 서버에서만 실행되는 Server Action
"use server";

// 저장 뒤 해당 주소를 다시 그리게 하는 Next.js 도구
import { revalidatePath } from "next/cache";

// 서버 결과 → 화면 안내 (로그인 만료 · 권한 없음 · 실패 문장)
import { fromApiResult, type AdminActionResult } from "../api/admin-action-result";
// 사찰 번호 모양 검사(#96) · 운영 중지 API(#98)
import { isAdminTempleUuid, suspendAdminTemple } from "../api/admin-program-temple-api";
// 지금 로그인한 관리자 세션
import { getAdminSession } from "../auth/session";
// 중지 사유 최대 글자 수 (255)
import { ADMIN_TEMPLE_STATUS_REASON_MAX_LENGTH } from "../types/admin-temple";

// templeUuid 는 대화상자가 bind 로 미리 넣어 줌, _previous 는 useActionState 가 넘기는 지난 결과(안 씀), formData 는 입력 칸 값
export async function suspendTempleAction(
  templeUuid: string,
  _previous: AdminActionResult | null,
  formData: FormData,
): Promise<AdminActionResult> {
  const failureMessage = "사찰 운영을 중지하지 못했습니다.";
  // 1) 로그인 확인
  if (!(await getAdminSession())) {
    return fromApiResult({ kind: "unauthorized" }, failureMessage);
  }
  // 2) 사찰 번호 모양
  if (!isAdminTempleUuid(templeUuid)) {
    return { ok: false, reason: "validation", message: "사찰 번호가 올바르지 않습니다." };
  }
  // 3) 중지 사유 (글자가 아니면 빈 글자로 보고 막음)
  const value = formData.get("reason");
  const reason = typeof value === "string" ? value.trim() : "";
  if (!reason || reason.length > ADMIN_TEMPLE_STATUS_REASON_MAX_LENGTH) {
    return {
      ok: false,
      reason: "validation",
      message: `중지 사유를 1~${ADMIN_TEMPLE_STATUS_REASON_MAX_LENGTH}자로 입력해 주세요.`,
    };
  }

  // 4) 관리자 API 호출
  const result = await suspendAdminTemple(templeUuid, reason);
  if (result.kind === "ok") {
    // 5) 목록 다시 그리기
    revalidatePath("/operators/temples");
    return { ok: true };
  }
  // 실패 이유별 안내 (401 → 로그인, 403 → 권한, 그 밖 → "사찰 운영을 중지하지 못했습니다.")
  return fromApiResult<void>(result, failureMessage);
}
