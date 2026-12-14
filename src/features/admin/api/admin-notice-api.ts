/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/api/admin-notice-api.ts
 * 역할: 관리자 공지 = community NOTICE 게시판 글을 읽고 쓰는 서버 전용 요청 (#117)
 * ─────────────────────────────────────────────────────────────
 *
 * [왜 community 게시판인가]
 * - 사이트 전체 공지는 사용자 사이트 커뮤니티 페이지의 "공지사항"(boardCode NOTICE)에 올라갑니다.
 * - 따로 된 "관리자 공지 API"는 없고, community 게시글 API를 관리자 토큰으로 부릅니다.
 *
 * [쓰는 API]
 * - 목록: GET /api/v1/boards/NOTICE/posts — 공개된 공지 (모든 관리자 글)
 *         GET /api/v1/posts/me — 내가 쓴 글 (임시저장·숨김 포함). NOTICE 글만 골라 합칩니다.
 * - 상세: GET /api/v1/posts/{postUuid} — 임시저장 글은 작성자 본인만 볼 수 있음
 * - 작성: POST /api/v1/boards/NOTICE/posts (status DRAFT | PUBLISHED)
 * - 수정: PATCH /api/v1/posts/{postUuid} — 작성자 본인만 (다른 관리자 글은 403)
 * - 공개: POST /api/v1/posts/{postUuid}/publish — 임시저장 글을 지금 공개
 *
 * [뺀 것]
 * - 상단 고정: 팀 결정으로 쓰지 않음 (공지는 최신순)
 *
 * [사진]
 * - 본문 img(CDN 주소)로 넣고, 대표 사진은 thumbnailMediaUuid 로 보냄. 올리기는 api/s3-media-upload.ts
 * ─────────────────────────────────────────────────────────────
 */
import "server-only";

import type { AdminNotice, AdminNoticeStatus } from "../types/admin-notice";
import { noticeHtmlToImages, noticeHtmlToText } from "../utils/admin-notice-content";
import {
  adminApiDelete,
  adminApiGet,
  adminApiPatch,
  adminApiPost,
  type AdminApiResult,
} from "./admin-api";

/** 사용자 사이트 커뮤니티 공지사항 게시판 코드 */
export const NOTICE_BOARD_CODE = "NOTICE";

// 한 번에 받는 최대 개수 (서버 페이지 크기 상한 100). 목록 페이지 이동은 아직 모양만이라 한 쪽만 받음
const PAGE_QUERY = "page=0&size=100";

const UUID_PATTERN = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function isNoticeId(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

const SEOUL_DATE = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const HAS_OFFSET = /T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$/;
const PLAIN_DATE = /^(\d{4})-(\d{2})-(\d{2})/;

// 게시 시각 → "2026.12.14". 시간대가 붙어 있으면 한국 날짜로, 아니면 글자 그대로
function formatDate(value: unknown): string | undefined {
  if (typeof value !== "string" || !value) return undefined;
  if (HAS_OFFSET.test(value)) {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return undefined;
    const part = (type: Intl.DateTimeFormatPartTypes) =>
      SEOUL_DATE.formatToParts(parsed).find((p) => p.type === type)?.value ?? "";
    return `${part("year")}.${part("month")}.${part("day")}`;
  }
  const match = PLAIN_DATE.exec(value);
  return match ? `${match[1]}.${match[2]}.${match[3]}` : undefined;
}

function toStatus(value: unknown): AdminNoticeStatus | null {
  return value === "DRAFT" || value === "PUBLISHED" ? value : null;
}

function readContent(data: unknown): unknown[] | null {
  if (!data || typeof data !== "object") return null;
  const { content } = data as Record<string, unknown>;
  return Array.isArray(content) ? content : null;
}

// 공개 목록 한 줄 → 공지 (공개 목록에는 공개 글만 옴)
function toPublishedNotice(item: unknown): AdminNotice | null {
  if (!item || typeof item !== "object") return null;
  const { postUuid, title, publishedAt } = item as Record<string, unknown>;
  if (!isNoticeId(postUuid) || typeof title !== "string") return null;
  return {
    id: postUuid,
    title,
    status: "PUBLISHED",
    hidden: false,
    mine: false,
    publishedAt: formatDate(publishedAt),
  };
}

// 내가 쓴 글 한 줄 → 공지 (NOTICE 게시판 글만, 예약 글은 이 화면에서 다루지 않음)
function toMyNotice(item: unknown): AdminNotice | null {
  if (!item || typeof item !== "object") return null;
  const { postUuid, boardCode, status, hidden, title, publishedAt } = item as Record<
    string,
    unknown
  >;
  const noticeStatus = toStatus(status);
  if (
    boardCode !== NOTICE_BOARD_CODE ||
    !isNoticeId(postUuid) ||
    typeof title !== "string" ||
    !noticeStatus
  ) {
    return null;
  }
  return {
    id: postUuid,
    title,
    status: noticeStatus,
    hidden: hidden === true,
    mine: true,
    publishedAt: formatDate(publishedAt),
  };
}

async function getMyNotices(): Promise<AdminApiResult<AdminNotice[]>> {
  const result = await adminApiGet(`/api/v1/posts/me?${PAGE_QUERY}`);
  if (result.kind !== "ok") return result;
  const rows = readContent(result.data);
  if (!rows) return { kind: "unavailable" };
  return {
    kind: "ok",
    data: rows.map(toMyNotice).filter((row): row is AdminNotice => row !== null),
  };
}

/**
 * 공지 목록 = 공개 공지 + 내 공지(임시저장·숨김 포함). 같은 글은 내 글 정보(상태·숨김)를 씀.
 * 최근 순(게시일 없는 임시저장 글은 맨 위)으로 정렬합니다.
 */
export async function getAdminNotices(): Promise<AdminApiResult<AdminNotice[]>> {
  const [published, mine] = await Promise.all([
    adminApiGet(`/api/v1/boards/${NOTICE_BOARD_CODE}/posts?${PAGE_QUERY}&sortBy=LATEST`),
    getMyNotices(),
  ]);
  if (published.kind !== "ok") return published;
  if (mine.kind !== "ok") return mine;
  const publishedRows = readContent(published.data);
  if (!publishedRows) return { kind: "unavailable" };

  const byId = new Map<string, AdminNotice>();
  for (const row of publishedRows.map(toPublishedNotice)) if (row) byId.set(row.id, row);
  for (const row of mine.data) byId.set(row.id, row);

  const notices = [...byId.values()].sort((a, b) => {
    if (!a.publishedAt || !b.publishedAt) return a.publishedAt ? 1 : b.publishedAt ? -1 : 0;
    return b.publishedAt.localeCompare(a.publishedAt);
  });
  return { kind: "ok", data: notices };
}

/**
 * 수정 화면용 공지 한 개. 내 공지만 수정할 수 있어 내 글 목록에서 찾고, 내용은 상세에서 받습니다.
 * 내 공지가 아니거나 숨김 글이면 404 로 돌려줍니다.
 */
export async function getAdminNotice(postUuid: string): Promise<AdminApiResult<AdminNotice>> {
  if (!isNoticeId(postUuid)) return { kind: "unavailable", httpStatus: 404 };
  const [mine, detail] = await Promise.all([
    getMyNotices(),
    adminApiGet(`/api/v1/posts/${encodeURIComponent(postUuid)}`),
  ]);
  if (mine.kind !== "ok") return mine;
  const notice = mine.data.find((row) => row.id === postUuid);
  if (!notice) return { kind: "unavailable", httpStatus: 404 };
  if (detail.kind !== "ok") return detail;

  // 숨김 글은 상세가 viewable=false 에 내용 null 이라 수정할 수 없음 (빈 내용으로 덮어쓰지 않게)
  const { boardCode, title, content, thumbnailMediaUuid } = (detail.data ?? {}) as Record<
    string,
    unknown
  >;
  if (boardCode !== NOTICE_BOARD_CODE || typeof title !== "string" || typeof content !== "string") {
    return { kind: "unavailable", httpStatus: 404 };
  }
  // 대표 사진을 맨 앞으로 (화면의 "맨 앞 = 대표" 규칙)
  const images = noticeHtmlToImages(content);
  const coverIndex = images.findIndex((image) => image.mediaUuid === thumbnailMediaUuid);
  if (coverIndex > 0) images.unshift(...images.splice(coverIndex, 1));
  return {
    kind: "ok",
    data: { ...notice, title, content: noticeHtmlToText(content), images },
  };
}

/** 저장 본문. content 는 HTML, thumbnailMediaUuid 는 본문 사진 중 대표 (없으면 null) */
export type AdminNoticeBody = Readonly<{
  title: string;
  content: string;
  thumbnailMediaUuid: string | null;
}>;

/** 공지 등록. 성공하면 새 글의 postUuid */
export async function createAdminNotice(
  body: AdminNoticeBody & { status: AdminNoticeStatus },
): Promise<AdminApiResult<string>> {
  const result = await adminApiPost(`/api/v1/boards/${NOTICE_BOARD_CODE}/posts`, body);
  if (result.kind !== "ok") return result;
  const { postUuid } = (result.data ?? {}) as Record<string, unknown>;
  return isNoticeId(postUuid) ? { kind: "ok", data: postUuid } : { kind: "unavailable" };
}

/** 공지 제목·내용 수정 (작성자 본인만) */
export function updateAdminNotice(postUuid: string, body: AdminNoticeBody) {
  return adminApiPatch(`/api/v1/posts/${encodeURIComponent(postUuid)}`, body);
}

/** 임시저장 공지를 지금 공개 */
export function publishAdminNotice(postUuid: string) {
  return adminApiPost(`/api/v1/posts/${encodeURIComponent(postUuid)}/publish`);
}

// ★ 추가 (#120): 공지 삭제 — community 는 작성자 본인과 ADMIN 이 지울 수 있음 (삭제 표시만, 다시 요청해도 204)
export function deleteAdminNotice(postUuid: string) {
  return adminApiDelete(`/api/v1/posts/${encodeURIComponent(postUuid)}`);
}
