"use server";

import { revalidatePath } from "next/cache";

import type { AdminBoardCategory } from "../types/admin-community";
import { fromApiResult, type AdminActionResult } from "../api/admin-action-result";
import {
  archiveAdminCommunityCategory,
  createAdminCommunityCategory,
  restoreAdminCommunityCategory,
  updateAdminCommunityCategory,
} from "../api/admin-community-api";

const PATH = "/community";
const FAIL = "커뮤니티 카테고리를 저장하지 못했습니다.";

export async function createCommunityCategoryAction(
  name: string,
  sortOrder: number,
): Promise<AdminActionResult<AdminBoardCategory>> {
  const result = await createAdminCommunityCategory(name, sortOrder);
  if (result.kind === "ok") revalidatePath(PATH);
  return fromApiResult(result, FAIL);
}

export async function renameCommunityCategoryAction(
  categoryUuid: string,
  name: string,
): Promise<AdminActionResult<AdminBoardCategory>> {
  const result = await updateAdminCommunityCategory(categoryUuid, { name });
  if (result.kind === "ok") revalidatePath(PATH);
  return fromApiResult(result, FAIL);
}

/** 일괄 순서 저장 API 가 생기기 전까지 화면에서 호출하지 않음 (PR #77 리뷰). */
export async function saveCommunityCategoryOrderAction(
  updates: ReadonlyArray<{ categoryUuid: string; sortOrder: number }>,
): Promise<AdminActionResult> {
  for (const item of updates) {
    const result = await updateAdminCommunityCategory(item.categoryUuid, {
      sortOrder: item.sortOrder,
    });
    if (result.kind !== "ok") return fromApiResult(result, FAIL);
  }
  revalidatePath(PATH);
  return { ok: true };
}

export async function archiveCommunityCategoryAction(
  categoryUuid: string,
): Promise<AdminActionResult> {
  const result = await archiveAdminCommunityCategory(categoryUuid);
  if (result.kind !== "ok") return fromApiResult(result, FAIL);
  revalidatePath(PATH);
  return { ok: true };
}

export async function restoreCommunityCategoryAction(
  categoryUuid: string,
): Promise<AdminActionResult> {
  const result = await restoreAdminCommunityCategory(categoryUuid);
  if (result.kind !== "ok") return fromApiResult(result, FAIL);
  revalidatePath(PATH);
  return { ok: true };
}
