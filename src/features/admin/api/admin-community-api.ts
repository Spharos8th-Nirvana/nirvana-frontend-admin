/**
 * 커뮤니티 게시판·카테고리 관리자 API 전체 (Swagger community-service)
 */
import "server-only";

import {
  boardFeatures,
  boardRoleLabels,
  type AdminBoard,
  type BoardPermission,
  type BoardSettings,
} from "../types/admin-board";
import type { AdminBoardCategory } from "../types/admin-community";
import {
  adminApiGet,
  adminApiPatch,
  adminApiPost,
  adminApiPut,
  type AdminApiResult,
} from "./admin-api";

const COMMUNITY_BOARD_CODE = "COMMUNITY";

function toCategory(item: unknown): AdminBoardCategory | null {
  if (!item || typeof item !== "object") return null;
  const { categoryUuid, name, sortOrder, active, postCount } = item as Record<string, unknown>;
  if (
    typeof categoryUuid !== "string" ||
    !categoryUuid ||
    typeof name !== "string" ||
    typeof sortOrder !== "number" ||
    !Number.isSafeInteger(sortOrder) ||
    typeof active !== "boolean"
  ) {
    return null;
  }
  return {
    id: categoryUuid,
    name,
    active,
    sortOrder,
    ...(typeof postCount === "number" && Number.isSafeInteger(postCount) ? { postCount } : {}),
  };
}

function parseCategoryResult(result: AdminApiResult<unknown>): AdminApiResult<AdminBoardCategory> {
  if (result.kind !== "ok") return result;
  const category = toCategory(result.data);
  if (!category) return { kind: "unavailable" };
  return { kind: "ok", data: category };
}

export async function getAdminCommunityCategories(): Promise<AdminApiResult<AdminBoardCategory[]>> {
  const result = await adminApiGet(`/api/v1/admin/boards/${COMMUNITY_BOARD_CODE}/categories`);
  if (result.kind !== "ok") return result;
  if (!Array.isArray(result.data)) return { kind: "unavailable" };
  const categories = result.data.map(toCategory);
  if (categories.some((item) => item === null)) return { kind: "unavailable" };
  return { kind: "ok", data: categories as AdminBoardCategory[] };
}

export function createAdminCommunityCategory(
  name: string,
  sortOrder: number,
): Promise<AdminApiResult<AdminBoardCategory>> {
  return adminApiPost(`/api/v1/admin/boards/${COMMUNITY_BOARD_CODE}/categories`, {
    name,
    sortOrder,
  }).then(parseCategoryResult);
}

export function updateAdminCommunityCategory(
  categoryUuid: string,
  body: { name?: string; sortOrder?: number },
): Promise<AdminApiResult<AdminBoardCategory>> {
  return adminApiPatch(`/api/v1/admin/categories/${categoryUuid}`, body).then(parseCategoryResult);
}

export function archiveAdminCommunityCategory(categoryUuid: string): Promise<AdminApiResult<null>> {
  return adminApiPost(`/api/v1/admin/categories/${categoryUuid}/archive`) as Promise<
    AdminApiResult<null>
  >;
}

export function restoreAdminCommunityCategory(categoryUuid: string): Promise<AdminApiResult<null>> {
  return adminApiPost(`/api/v1/admin/categories/${categoryUuid}/restore`) as Promise<
    AdminApiResult<null>
  >;
}

// ★ 변경 (2026-12-11, #104): 게시판 함수들을 Swagger 모양으로 고침
//   예전: 권한을 canRead · canWrite 하나만 받는 옛 모양이었고, 등록 · 수정 본문도 Swagger 와 달랐음 (쓰는 화면이 없었음)
//   지금: 역할 4개의 권한 목록 · 기능 스위치 7개 · 상단 고정 최대 개수, 응답 모양이 틀리면 실패로
// 권한 응답 = 게시판 코드 + 역할별 권한 목록 (Swagger BoardPermissionsResponse)
type BoardPermissions = { boardCode: string; permissions: BoardPermission[] };

// 게시판 한 개 모양 검사: 코드 · 이름 글자, 기능 스위치 7개 모두 true/false, 상단 고정 0~10 정수
function isBoard(item: unknown): item is AdminBoard {
  if (!item || typeof item !== "object") return false;
  const row = item as Record<string, unknown>;
  return (
    typeof row.code === "string" &&
    typeof row.name === "string" &&
    boardFeatures.every((feature) => typeof row[feature] === "boolean") &&
    typeof row.maxPinCount === "number" &&
    Number.isInteger(row.maxPinCount) &&
    row.maxPinCount >= 0 &&
    row.maxPinCount <= 10
  );
}

// 권한 한 줄 모양 검사: 아는 역할 · 열람/작성 true/false · 비회원은 작성 false (actions 에서도 씀)
//   Object.hasOwn: 이름표에 직접 있는 역할만 (toString 같은 글자가 통과하지 않게)
export function isBoardPermission(item: unknown): item is BoardPermission {
  if (!item || typeof item !== "object") return false;
  const row = item as Record<string, unknown>;
  return (
    typeof row.role === "string" &&
    Object.hasOwn(boardRoleLabels, row.role) &&
    typeof row.canRead === "boolean" &&
    typeof row.canWrite === "boolean" &&
    (row.role !== "GUEST" || !row.canWrite)
  );
}

// 등록 · 수정 응답 → 게시판 (보낸 코드와 다른 게시판이 오면 실패)
function parseBoard(result: AdminApiResult<unknown>, code: string): AdminApiResult<AdminBoard> {
  if (result.kind !== "ok") return result;
  return isBoard(result.data) && result.data.code === code
    ? { kind: "ok", data: result.data }
    : { kind: "unavailable" };
}

// 권한 응답 → 역할 4개가 하나씩 다 있어야 성공 (빠지거나 겹치면 실패)
function parsePermissions(
  result: AdminApiResult<unknown>,
  boardCode: string,
): AdminApiResult<BoardPermissions> {
  if (result.kind !== "ok") return result;
  if (!result.data || typeof result.data !== "object") return { kind: "unavailable" };
  const row = result.data as Record<string, unknown>;
  const permissions = row.permissions;
  if (
    row.boardCode !== boardCode ||
    !Array.isArray(permissions) ||
    !permissions.every(isBoardPermission) ||
    permissions.length !== Object.keys(boardRoleLabels).length ||
    new Set(permissions.map((entry) => entry.role)).size !== permissions.length
  ) {
    return { kind: "unavailable" };
  }
  return { kind: "ok", data: { boardCode, permissions } };
}

// 게시판 관리자 주소 (코드는 encodeURIComponent 로 주소에 안전하게)
const boardPath = (code: string) => `/api/v1/admin/boards/${encodeURIComponent(code)}`;

// 운영 중 게시판 목록 — 관리자 목록 주소가 따로 없어 공개 GET /api/v1/boards 를 씀 (비활성 게시판은 빠져 옴)
export async function getActiveAdminBoards(): Promise<AdminApiResult<AdminBoard[]>> {
  const result = await adminApiGet("/api/v1/boards");
  if (result.kind !== "ok") return result;
  return Array.isArray(result.data) && result.data.every(isBoard)
    ? { kind: "ok", data: result.data }
    : { kind: "unavailable" };
}

// 역할별 권한 조회 — GET /api/v1/admin/boards/{boardCode}/permissions
export async function getAdminBoardPermissions(boardCode: string) {
  return parsePermissions(await adminApiGet(`${boardPath(boardCode)}/permissions`), boardCode);
}

// 역할별 권한 저장 — PUT …/permissions { permissions } (보낸 역할만 저장, 응답은 역할 4개 전체)
export async function updateAdminBoardPermissions(
  boardCode: string,
  permissions: BoardPermission[],
) {
  const result = await adminApiPut(`${boardPath(boardCode)}/permissions`, { permissions });
  return parsePermissions(result, boardCode);
}

// 게시판 등록 — POST /api/v1/admin/boards (코드 중복이면 409)
export async function createAdminBoard(body: AdminBoard) {
  return parseBoard(await adminApiPost("/api/v1/admin/boards", body), body.code);
}

// 게시판 설정 수정 — PATCH /api/v1/admin/boards/{boardCode} (코드는 못 바꿈)
export async function updateAdminBoard(boardCode: string, body: BoardSettings) {
  return parseBoard(await adminApiPatch(boardPath(boardCode), body), boardCode);
}

// 게시판 비활성화 — POST …/deactivate (삭제가 아니라 끔 · 되돌리는 주소 없음)
export function deactivateAdminBoard(boardCode: string) {
  return adminApiPost(`${boardPath(boardCode)}/deactivate`);
}
