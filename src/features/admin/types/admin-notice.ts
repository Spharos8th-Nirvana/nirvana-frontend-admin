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
 * - 상단 고정: **postPins** 표 (pinnedUntil = 고정 종료일, NULL 이면 계속 고정)
 * - 화면 글자: Figma "9. 공지 관리" (refs\9. 공지관리.png)
 *
 * [게시 상태 — DDL 두 칸을 합쳐 화면 배지 하나로]
 * - posts.status: DRAFT(임시저장) / SCHEDULED(예약) / PUBLISHED(게시)
 * - posts.hidden: TRUE 면 숨김 (상태와 따로 있는 칸)
 * - Figma 배지는 게시 · 예약 · 임시저장 · 숨김 4가지 → hidden 이면 "숨김", 아니면 status 이름표로 보여 줍니다.
 *
 * [작동 순서]
 * 1) 이 파일이 값 종류, 공지 한 개의 모양, 이름표 목록을 내보냅니다.
 * 2) data/admin-notices.ts 가 이 모양대로 임시 공지를 만듭니다.
 * 3) 표가 코드 값을 이름표로 한글로 바꿔 그립니다.
 *
 * [연결점]
 * - 이 모양을 쓸 곳: data/admin-notices.ts, molecules/AdminNoticeSearchBar.tsx, organisms/AdminNoticeTable.tsx,
 *   templates/AdminNoticesTemplate.tsx
 * - 본보기: types/admin-program.ts (#40 — 표 안 버튼으로 화면 안에서 값이 바뀌는 구조)
 *
 * [Server/Client Component]
 * - 해당 없음. "모양"과 "글자 목록"만 있는 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

/** 게시 상태. DDL posts.status 3가지 — DRAFT: 임시저장 / SCHEDULED: 예약 공개 / PUBLISHED: 게시 */
// | 는 "또는". 이 값들 말고 다른 글자를 넣으면 TypeScript가 오류로 알려 줍니다.
export type AdminNoticeStatus = "DRAFT" | "SCHEDULED" | "PUBLISHED";

/** 공지 한 개 (공지 목록 표의 한 줄) */
export type AdminNotice = {
  /** 공지를 구분하는 값. 표 key 와 고정 버튼에 씀. DDL posts.uuid (임시 글자) */
  id: string;
  /** 제목. DDL posts.title (200자) */
  title: string;
  /** 게시 상태. DDL posts.status */
  status: AdminNoticeStatus;
  /** 숨김 여부. DDL posts.hidden — TRUE 면 상태와 상관없이 "숨김" 배지 */
  hidden: boolean;
  /** 상단 고정 여부. DDL postPins 에 이 글의 줄이 있으면 고정 (글당 하나) */
  pinned: boolean;
  /** 고정 종료일. 고정일 때만. 없으면 "계속 고정". DDL postPins.pinnedUntil (NULL 이면 계속 고정) */
  pinnedUntil?: string;
  /** 예약 공개 일시. 예약일 때만. DDL posts.scheduledAt */
  scheduledAt?: string;
  /** 작성일. "2026.11.30" 처럼 화면 글자 그대로 (임시). DDL posts.createdAt */
  createdAt: string;
  /**
   * ★ 변경 (공지 작성·수정 화면 추가): 공지 내용. [수정]을 눌렀을 때 내용 칸에 처음 채워 줄 글. DDL posts.content
   * - 목록 표는 쓰지 않는 값이라 없어도 됩니다 (?). DDL 은 정제된 HTML 이지만 지금은 보통 글자 (types/admin-notice-form.ts 참고)
   */
  content?: string;
};

/** 게시 상태 → 화면 글자 (Figma 배지 "게시", "예약", "임시저장") */
export const adminNoticeStatusLabels: Record<AdminNoticeStatus, string> = {
  // 저장만 하고 아직 공개 안 함
  DRAFT: "임시저장",
  // 정한 시각에 공개될 예정
  SCHEDULED: "예약",
  // 지금 공개 중
  PUBLISHED: "게시",
};

/** 숨김 배지 글자 (DDL hidden 칸 — 상태 이름표와 따로) */
export const ADMIN_NOTICE_HIDDEN_LABEL = "숨김";
