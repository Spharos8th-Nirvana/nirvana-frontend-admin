/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-notice.ts
 * 화면: 관리자 공지 관리 (/notices) 에서 쓰는 "공지 한 개"의 데이터 모양
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 플랫폼 공지 한 개가 관리자 목록에서 어떤 정보를 갖는지 "모양(타입)"만 정하는 파일입니다. (붕어빵 틀)
 * - 화면 글자를 정한 "이름표 목록"(DDL 영어 코드 → 한글)도 함께 둡니다.
 *
 * [값의 출처 — 기준: DDL로 데이터, Figma로 배치 (03_AI_RULES.md 8-7)]
 * - DDL 후보 nirvana_all.sql 커뮤니티: 공지는 따로 표가 없고 **posts** 표의 글 중 게시판 종류가 공지인 것
 *     (boardTypes.code = 'NOTICE', templeBoardId = NULL 이면 플랫폼 글)
 * - 상단 고정: **postPins** 표 — ★ 변경 (#117): 고정 여부를 읽는 API가 없어 1차에서 뺌
 * - 화면 글자: Figma "9. 공지 관리" (refs\9. 공지관리.png)
 *
 * [게시 상태 — DDL 두 칸을 합쳐 화면 배지 하나로]
 * - posts.status: DRAFT(임시저장) / PUBLISHED(게시) (★ 변경 #117: 예약은 API가 받지 않아 뺌)
 * - posts.hidden: TRUE 면 숨김 (상태와 따로 있는 칸)
 * - 배지는 게시 · 임시저장 · 숨김 3가지 → hidden 이면 "숨김", 아니면 status 이름표로 보여 줍니다.
 *
 * [작동 순서]
 * 1) 이 파일이 값 종류, 공지 한 개의 모양, 이름표 목록을 내보냅니다.
 * 2) api/admin-notice-api.ts 가 community 응답을 이 모양으로 바꿉니다. (★ 변경 #117: 임시 데이터 대신)
 * 3) 표가 코드 값을 이름표로 한글로 바꿔 그립니다.
 *
 * [연결점]
 * - 이 모양을 쓸 곳: api/admin-notice-api.ts, molecules/AdminNoticeSearchBar.tsx, organisms/AdminNoticeTable.tsx,
 *   templates/AdminNoticesTemplate.tsx
 * - 본보기: types/admin-program.ts (#40 — 표 안 버튼으로 화면 안에서 값이 바뀌는 구조)
 *
 * [Server/Client Component]
 * - 해당 없음. "모양"과 "글자 목록"만 있는 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

/**
 * 게시 상태. DDL posts.status — DRAFT: 임시저장 / PUBLISHED: 게시
 * ★ 변경 (#117): SCHEDULED(예약 공개)를 뺌 — community 게시글 작성 API가 DRAFT·PUBLISHED만 받음
 */
// | 는 "또는". 이 값들 말고 다른 글자를 넣으면 TypeScript가 오류로 알려 줍니다.
export type AdminNoticeStatus = "DRAFT" | "PUBLISHED";

/** 공지 한 개 (공지 목록 표의 한 줄) */
// ★ 변경 (#117): 임시 데이터 → community NOTICE 게시판 API 값. 상단 고정(pinned·pinnedUntil)·예약(scheduledAt)은 1차에서 뺌
//   (고정 여부를 읽는 API가 없음), 작성일(createdAt) → 게시일(publishedAt), 내 글 여부(mine) 추가
export type AdminNotice = {
  /** 공지를 구분하는 값. 수정 주소에 씀. community postUuid */
  id: string;
  /** 제목. DDL posts.title (200자) */
  title: string;
  /** 게시 상태. DDL posts.status */
  status: AdminNoticeStatus;
  /** 숨김 여부. DDL posts.hidden — TRUE 면 상태와 상관없이 "숨김" 배지 (내 글만 알 수 있음) */
  hidden: boolean;
  /** 내가 쓴 공지인지. community 수정 API는 작성자 본인만 허용 (다른 관리자 글은 403) */
  mine: boolean;
  /** 게시일. "2026.12.14" 처럼 화면 글자. 임시저장 글은 없음 */
  publishedAt?: string;
  /** 공지 내용 (보통 글자). 수정 화면에서 내용 칸에 처음 채워 줄 글 */
  content?: string;
  /** 본문 사진 (맨 앞이 대표). 수정 화면에서만 채움 */
  images?: { mediaUuid: string; mediaUrl: string }[];
};

/** 게시 상태 → 화면 글자 (Figma 배지 "게시", "임시저장") */
export const adminNoticeStatusLabels: Record<AdminNoticeStatus, string> = {
  // 저장만 하고 아직 공개 안 함
  DRAFT: "임시저장",
  // 지금 공개 중
  PUBLISHED: "게시",
};

/** 숨김 배지 글자 (DDL hidden 칸 — 상태 이름표와 따로) */
export const ADMIN_NOTICE_HIDDEN_LABEL = "숨김";
