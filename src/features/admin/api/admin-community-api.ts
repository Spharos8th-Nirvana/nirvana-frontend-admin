/**
 * 커뮤니티 게시판·카테고리 관리자 API 전체 (Swagger community-service)
 */
import "server-only";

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

export type AdminBoardPermissions = Readonly<{
  boardCode: string;
  canRead: boolean;
  canWrite: boolean;
}>;

function toPermissions(item: unknown, boardCode: string): AdminBoardPermissions | null {
  if (!item || typeof item !== "object") return null;
  const row = item as Record<string, unknown>;
  if (typeof row.canRead !== "boolean" || typeof row.canWrite !== "boolean") return null;
  return { boardCode, canRead: row.canRead, canWrite: row.canWrite };
}

export async function getAdminBoardPermissions(
  boardCode: string,
): Promise<AdminApiResult<AdminBoardPermissions>> {
  const result = await adminApiGet(`/api/v1/admin/boards/${boardCode}/permissions`);
  if (result.kind !== "ok") return result;
  const permissions = toPermissions(result.data, boardCode);
  if (!permissions) return { kind: "unavailable" };
  return { kind: "ok", data: permissions };
}

export function updateAdminBoardPermissions(
  boardCode: string,
  body: { canRead: boolean; canWrite: boolean },
): Promise<AdminApiResult<AdminBoardPermissions>> {
  return adminApiPut(`/api/v1/admin/boards/${boardCode}/permissions`, body).then((result) => {
    if (result.kind !== "ok") return result;
    const permissions = toPermissions(result.data, boardCode);
    if (!permissions) return { kind: "unavailable" };
    return { kind: "ok", data: permissions };
  });
}

export function createAdminBoard(body: {
  boardCode: string;
  name: string;
  description?: string;
}): Promise<AdminApiResult<unknown>> {
  return adminApiPost("/api/v1/admin/boards", body);
}

export function updateAdminBoard(
  boardCode: string,
  body: { name?: string; description?: string },
): Promise<AdminApiResult<unknown>> {
  return adminApiPatch(`/api/v1/admin/boards/${boardCode}`, body);
}

export function deactivateAdminBoard(boardCode: string): Promise<AdminApiResult<null>> {
  return adminApiPost(`/api/v1/admin/boards/${boardCode}/deactivate`) as Promise<
    AdminApiResult<null>
  >;
}
