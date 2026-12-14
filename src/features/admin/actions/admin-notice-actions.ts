/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/actions/admin-notice-actions.ts
 * 역할: 공지 작성·수정 화면의 [등록]/[수정] 저장 (#117)
 * ─────────────────────────────────────────────────────────────
 *
 * [작동 순서]
 * 1) 관리자 로그인 확인 → 입력값 검사 (제목 1~200자, 내용 필수, 게시 방식 DRAFT | PUBLISHED, 사진 10장까지)
 *    사진은 올리기 경로(/notices/images)가 돌려준 CDN 주소만 받고, 맨 앞 사진을 대표로 보냅니다.
 * 2) 새 공지: community NOTICE 게시판에 글 작성 (게시 방식 그대로)
 *    기존 공지: 제목·내용 수정 → "즉시 게시"를 고른 임시저장 글이면 이어서 공개
 * 3) 성공하면 공지 목록(/notices)을 새로 그리게 합니다.
 *
 * ★ 추가 (#120): 공지 목록의 [삭제] — deleteNoticeAction(공지 id). 다른 관리자가 쓴 공지도 지울 수 있음
 *
 * [실패 안내]
 * - 401/403 은 공용 문구 (fromApiResult), 404 는 "공지를 찾을 수 없음", 그 밖은 저장 실패 문구
 * ─────────────────────────────────────────────────────────────
 */
"use server";

import { revalidatePath } from "next/cache";
import { fromApiResult, type AdminActionResult } from "../api/admin-action-result";
import type { AdminApiResult } from "../api/admin-api";
import {
  createAdminNotice,
  deleteAdminNotice,
  isNoticeId,
  publishAdminNotice,
  updateAdminNotice,
} from "../api/admin-notice-api";
import { getAdminSession } from "../auth/session";
import type { AdminNoticeStatus } from "../types/admin-notice";
import { ADMIN_NOTICE_TITLE_MAX_LENGTH } from "../types/admin-notice-form";
import {
  mediaUuidFromUrl,
  noticeTextToHtml,
  type NoticeContentImage,
} from "../utils/admin-notice-content";

export type SaveNoticeInput = Readonly<{
  /** 수정할 공지 id. 없으면 새 공지 */
  postUuid?: string;
  title: string;
  content: string;
  status: AdminNoticeStatus;
  /** 본문 사진 (맨 앞이 대표) */
  images?: NoticeContentImage[];
}>;

const MAX_IMAGES = 10;

// 사진 목록 검사: 배열 · 10장 이하 · 주소의 UUID 와 mediaUuid 가 같음
function readImages(value: unknown): NoticeContentImage[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > MAX_IMAGES) return null;
  const images: NoticeContentImage[] = [];
  for (const item of value) {
    const { mediaUuid, mediaUrl } = (item ?? {}) as Record<string, unknown>;
    if (typeof mediaUuid !== "string" || typeof mediaUrl !== "string") return null;
    if (mediaUuidFromUrl(mediaUrl) !== mediaUuid.toLowerCase()) return null;
    images.push({ mediaUuid, mediaUrl });
  }
  return images;
}

const invalid = (message: string) => ({ ok: false, reason: "validation", message }) as const;

function failure(result: AdminApiResult<unknown>, fallback: string): AdminActionResult<string> {
  const message =
    result.kind === "unavailable" && result.httpStatus === 404
      ? "공지를 찾을 수 없습니다. 목록을 새로 고친 뒤 다시 시도해 주세요."
      : result.kind === "unavailable" && result.httpStatus === 400
        ? "입력한 내용을 서버가 받지 않았습니다. 제목과 내용을 확인해 주세요."
        : fallback;
  return fromApiResult<string>(result as AdminApiResult<string>, message);
}

export async function saveNoticeAction(input: SaveNoticeInput): Promise<AdminActionResult<string>> {
  const fallback = input?.postUuid ? "공지를 수정하지 못했습니다." : "공지를 등록하지 못했습니다.";
  if (!(await getAdminSession())) return fromApiResult<string>({ kind: "unauthorized" }, fallback);

  const title = typeof input?.title === "string" ? input.title.trim() : "";
  const text = typeof input?.content === "string" ? input.content.trim() : "";
  const status = input?.status;
  if (!title || title.length > ADMIN_NOTICE_TITLE_MAX_LENGTH)
    return invalid(`제목을 1~${ADMIN_NOTICE_TITLE_MAX_LENGTH}자로 입력해 주세요.`);
  if (!text) return invalid("내용을 입력해 주세요.");
  const images = readImages(input.images);
  if (!images) return invalid(`사진은 올린 사진만 ${MAX_IMAGES}장까지 넣을 수 있습니다.`);
  if (status !== "DRAFT" && status !== "PUBLISHED") return invalid("게시 방식을 골라 주세요.");
  if (input.postUuid !== undefined && !isNoticeId(input.postUuid))
    return invalid("공지를 찾을 수 없습니다.");

  const body = {
    title,
    content: noticeTextToHtml(text, images),
    thumbnailMediaUuid: images[0]?.mediaUuid ?? null,
  };

  if (input.postUuid === undefined) {
    const created = await createAdminNotice({ ...body, status });
    if (created.kind !== "ok") return failure(created, fallback);
    revalidatePath("/notices");
    return { ok: true, data: created.data };
  }

  const updated = await updateAdminNotice(input.postUuid, body);
  if (updated.kind !== "ok") return failure(updated, fallback);
  if (status === "PUBLISHED") {
    // 이미 공개된 글이면 409 — 수정은 끝났으니 성공으로 봄
    const published = await publishAdminNotice(input.postUuid);
    if (
      published.kind !== "ok" &&
      !(published.kind === "unavailable" && published.httpStatus === 409)
    ) {
      revalidatePath("/notices");
      return failure(published, "내용은 저장했지만 공개하지 못했습니다. 다시 시도해 주세요.");
    }
  }
  revalidatePath("/notices");
  return { ok: true, data: input.postUuid };
}

// ★ 추가 (#120): 공지 삭제 — 성공하면 목록을 새로 그림
export async function deleteNoticeAction(postUuid: string): Promise<AdminActionResult> {
  const fallback = "공지를 삭제하지 못했습니다.";
  if (!(await getAdminSession())) return fromApiResult({ kind: "unauthorized" }, fallback);
  if (!isNoticeId(postUuid)) return invalid("공지를 찾을 수 없습니다.");

  const result = await deleteAdminNotice(postUuid);
  if (result.kind !== "ok") {
    const message =
      result.kind === "unavailable" && result.httpStatus === 404
        ? "공지를 찾을 수 없습니다. 목록을 새로 고친 뒤 다시 시도해 주세요."
        : fallback;
    return fromApiResult(result, message) as AdminActionResult;
  }
  revalidatePath("/notices");
  return { ok: true };
}
