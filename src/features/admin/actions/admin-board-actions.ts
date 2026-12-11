/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/actions/admin-board-actions.ts  (★ 새 파일 2026-12-11, #104)
 * 하는 일: 게시판 관리 화면의 등록 · 설정 저장 · 권한 저장 · 비활성화 Server Action
 * ─────────────────────────────────────────────────────────────
 * [작동 순서 — 네 함수 모두 같음]
 * 1) 로그인 확인 (getAdminSession) → 없으면 "로그인이 만료되었습니다."
 * 2) 입력 검사 (화면에도 있지만 우회할 수 있어 서버에서 다시) — Swagger 규칙과 같음
 * 3) api/admin-community-api.ts 의 함수로 관리자 API 호출
 * 4) 성공 → /community/boards 다시 그리기, 실패 → 404 · 409 · 401 · 403 을 나눠 안내 (#89 httpStatus)
 * ─────────────────────────────────────────────────────────────
 */

"use server";

import { revalidatePath } from "next/cache";
// 서버 결과 → 화면 안내
import { fromApiResult, type AdminActionResult } from "../api/admin-action-result";
import type { AdminApiResult } from "../api/admin-api";
import {
  createAdminBoard,
  deactivateAdminBoard,
  isBoardPermission,
  updateAdminBoard,
  updateAdminBoardPermissions,
} from "../api/admin-community-api";
import {
  boardFeatures,
  type BoardFeature,
  type BoardPermission,
  type BoardSettings,
} from "../types/admin-board";
// ★ 변경 (#104): 서버 호출 전에 로그인 확인 (Codex 원본에는 없어 더함 — 팀 규칙: Server Action 에서 인증 검증)
import { getAdminSession } from "../auth/session";

// 로그인이 없을 때 (fromApiResult 와 같은 안내)
const notLoggedIn = (fallback: string) => fromApiResult<void>({ kind: "unauthorized" }, fallback);

// 게시판 코드: 영문 대문자로 시작 + 대문자 · 숫자 · 밑줄, 30자까지 (Swagger pattern ^[A-Z][A-Z0-9_]*$ · maxLength 30)
const boardCodePattern = /^[A-Z][A-Z0-9_]{0,29}$/;
const isBoardCode = (code: unknown): code is string =>
  typeof code === "string" && boardCodePattern.test(code);
// 입력이 틀렸을 때 돌려줄 결과
const invalid = (message: string) => ({ ok: false, reason: "validation", message }) as const;

// 폼 → 설정. 이름 1~50자(앞뒤 빈칸 제거) · 상단 고정 0~10 정수 · 체크박스는 체크되면 "on" → true. 틀리면 null
function readSettings(form: FormData): BoardSettings | null {
  const name = form.get("name");
  const count = form.get("maxPinCount");
  if (typeof name !== "string" || !name.trim() || name.trim().length > 50) return null;
  if (typeof count !== "string" || !/^(?:[0-9]|10)$/.test(count)) return null;
  const features = Object.fromEntries(
    boardFeatures.map((feature) => [feature, form.get(feature) === "on"]),
  ) as Record<BoardFeature, boolean>;
  return { ...features, name: name.trim(), maxPinCount: Number(count) };
}

// 서버 결과 마무리: 성공이면 /community/boards 를 다시 그리게 하고, 404 면 "게시판을 찾을 수 없습니다."
function finish(result: AdminApiResult<unknown>, fallback: string): AdminActionResult {
  if (result.kind === "ok") {
    revalidatePath("/community/boards");
    return { ok: true };
  }
  const message =
    result.kind === "unavailable" && result.httpStatus === 404
      ? "게시판을 찾을 수 없습니다."
      : fallback;
  return fromApiResult<void>(result, message);
}

// 게시판 등록 (409 = 코드 중복)
export async function createBoardAction(form: FormData): Promise<AdminActionResult> {
  if (!(await getAdminSession())) return notLoggedIn("게시판을 등록하지 못했습니다.");
  const code = form.get("code");
  const settings = readSettings(form);
  if (!isBoardCode(code))
    return invalid("게시판 코드는 영문 대문자로 시작하며 대문자·숫자·밑줄만 입력할 수 있습니다.");
  if (!settings) return invalid("게시판 이름과 상단 고정 최대 개수(0~10)를 확인해 주세요.");
  const result = await createAdminBoard({ code, ...settings });
  return finish(
    result,
    result.kind === "unavailable" && result.httpStatus === 409
      ? "이미 사용 중인 게시판 코드입니다."
      : "게시판을 등록하지 못했습니다.",
  );
}

// 게시판 설정 저장 (code 는 폼이 bind 로 미리 넣어 줌)
export async function updateBoardAction(code: string, form: FormData): Promise<AdminActionResult> {
  if (!(await getAdminSession())) return notLoggedIn("게시판 설정을 저장하지 못했습니다.");
  const settings = readSettings(form);
  if (!isBoardCode(code) || !settings)
    return invalid("게시판 이름과 상단 고정 최대 개수(0~10)를 확인해 주세요.");
  return finish(await updateAdminBoard(code, settings), "게시판 설정을 저장하지 못했습니다.");
}

export async function saveBoardPermissionsAction(
  code: string,
  permissions: BoardPermission[],
): Promise<AdminActionResult> {
  if (!(await getAdminSession())) return notLoggedIn("게시판 권한을 저장하지 못했습니다.");
  // 브라우저에서 온 목록을 다시 검사: 아는 역할 · 비회원 작성 금지 · 같은 역할 두 번 금지 (백엔드 규칙과 같음)
  if (
    !isBoardCode(code) ||
    !Array.isArray(permissions) ||
    !permissions.length ||
    !permissions.every(isBoardPermission) ||
    new Set(permissions.map((permission) => permission.role)).size !== permissions.length
  ) {
    return invalid("역할별 권한을 확인해 주세요. 비회원에게는 작성 권한을 줄 수 없습니다.");
  }
  // 필요한 칸만 골라 보냄 (다른 칸이 섞여 와도 서버로 넘기지 않음)
  const changes = permissions.map(({ role, canRead, canWrite }) => ({ role, canRead, canWrite }));
  return finish(
    await updateAdminBoardPermissions(code, changes),
    "게시판 권한을 저장하지 못했습니다.",
  );
}

// 게시판 비활성화 (화면에서 확인 창을 거친 뒤에만 불림)
export async function deactivateBoardAction(code: string): Promise<AdminActionResult> {
  if (!(await getAdminSession())) return notLoggedIn("게시판을 비활성화하지 못했습니다.");
  if (!isBoardCode(code)) return invalid("게시판 코드를 확인해 주세요.");
  return finish(await deactivateAdminBoard(code), "게시판을 비활성화하지 못했습니다.");
}
