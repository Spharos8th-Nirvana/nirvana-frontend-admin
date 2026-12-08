/**
 * 커뮤니티 카테고리 관리자 API (서버에서만 실행) — Issue #24
 *
 * GET /api/v1/admin/boards/{boardCode}/categories
 * 응답 data: { categoryUuid, name, sortOrder, active, postCount }[]  (Swagger community-service, 2026-12-07 확인)
 * boardCode: 커뮤니티 게시판 'COMMUNITY' (공개 API /api/v1/boards/COMMUNITY/categories 로 확인)
 */
import "server-only";

import type { AdminBoardCategory } from "../types/admin-community";
import { adminApiGet, type AdminApiResult } from "./admin-api";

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
    // 게시글 수는 응답에 없을 수도 있어 숫자일 때만 씁니다 (없으면 표에 "-")
    ...(typeof postCount === "number" && Number.isSafeInteger(postCount) ? { postCount } : {}),
  };
}

export async function getAdminCommunityCategories(): Promise<AdminApiResult<AdminBoardCategory[]>> {
  const result = await adminApiGet(`/api/v1/admin/boards/${COMMUNITY_BOARD_CODE}/categories`);
  if (result.kind !== "ok") return result;
  if (!Array.isArray(result.data)) return { kind: "unavailable" };

  const categories = result.data.map(toCategory);
  // 한 줄이라도 모양이 다르면 잘못된 목록을 보여 주지 않도록 전체를 실패로 봅니다.
  if (categories.some((item) => item === null)) return { kind: "unavailable" };
  return { kind: "ok", data: categories as AdminBoardCategory[] };
}
