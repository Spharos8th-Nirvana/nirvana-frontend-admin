/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-notice-form.ts
 * 화면: 관리자 공지 작성·수정 (/notices/new, /notices/[id]/edit) 입력칸들이 들고 있는 "입력값"의 모양
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 공지를 쓰거나 고칠 때 입력칸 여러 개에 적은 값을 한 상자(values)에 담아 두는데, 그 상자의 "모양(타입)"만 정하는 파일입니다. (붕어빵 틀)
 * - 게시 방식 칸(▼)에 보일 한글 이름표 목록도 함께 둡니다.
 * - 화면 코드는 없습니다. 입력값을 기억하는 곳은 templates/AdminNoticeEditorTemplate.tsx 한 곳입니다.
 *
 * [값의 출처 — 기준: DDL로 데이터, Figma로 배치 (03_AI_RULES.md 8-7)]
 * - 입력칸 이름과 값: DDL 후보 nirvana_all.sql 의 posts(title, status, scheduledAt, content), postPins(pinnedUntil), postMedia(이미지)
 * - 칸 이름 글자: Figma "9-1. 공지 작성·수정 (새 탭)" (refs\9-1. 공지 작성·수정 (새 탭).png)
 *
 * [DDL 과 Figma 를 맞춘 곳] — 발표 때 짚을 점
 * - Figma "게시 방식" 칸은 빈 칸이라 선택지 글자가 없습니다. DDL posts.status 3가지(PUBLISHED·SCHEDULED·DRAFT)를
 *   "즉시 게시 · 예약 공개 · 임시저장" 으로 이름 붙였습니다. (판단 — 글자는 팀 확인 필요)
 *   · 목록 표 배지 글자("게시·예약·임시저장")와는 다른 이름표입니다. 목록은 "지금 상태", 여기는 "어떻게 올릴지" 라서 따로 둡니다.
 * - 예약 공개 일시는 "예약 공개"를 골랐을 때만 입력합니다. (Figma 라벨 "예약 공개 일시 (예약 공개 선택 시)", DDL scheduledAt: DRAFT 는 NULL)
 * - 상단 고정 종료일은 "상단 고정"을 켰을 때만 입력합니다. 비워 두면 "계속 고정". (Figma 라벨 "상단 고정 종료일 (고정 선택 시)", DDL pinnedUntil NULL = 계속 고정)
 * - 제목 길이: DDL posts.title VARCHAR(200) → 200자까지
 * - 내용: DDL posts.content 는 "정제된 HTML" (MEDIUMTEXT, 비어 있으면 안 됨). Figma 는 큰 글자 칸 하나라 지금은 **보통 글자 입력칸**으로 만듭니다.
 *   서식(굵게·링크 등)이 필요한지, 어떤 편집기를 쓸지는 팀 확인 필요
 * - 숨김(posts.hidden)은 Figma 작성·수정 화면에 칸이 없어 만들지 않았습니다. (목록 화면에만 배지로 나옴)
 * - 이미지: DDL postMedia(mediaUuid) 는 업로드가 끝난 이미지의 번호만 저장하고, 대표 이미지는 posts.thumbnailMediaUuid 입니다.
 *   업로드 API 가 없어서 지금은 **고른 파일을 이 화면 안에서 미리 보기만** 합니다. (서버로 보내지 않음)
 *
 * [작동 순서]
 * 1) 이 파일이 입력값 한 상자의 모양과 이름표 목록을 내보냅니다.
 * 2) templates/AdminNoticeEditorTemplate.tsx 가 이 모양의 상자를 기억하고(useState) 입력칸이 바뀔 때마다 새로 만듭니다.
 * 3) 입력칸·이미지 칸·미리보기가 이 상자의 값을 읽어 그립니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminNoticeStatus 타입 (types/admin-notice.ts)
 * - 이 모양을 쓸 곳: templates/AdminNoticeEditorTemplate.tsx, organisms/AdminNoticeEditorFields.tsx,
 *   organisms/AdminNoticeImageField.tsx, organisms/AdminNoticePreview.tsx
 * - 본보기: types/admin-notice.ts (#48)
 *
 * [Server/Client Component]
 * - 해당 없음. "모양"과 "글자 목록"만 있는 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 게시 상태 종류(DRAFT·SCHEDULED·PUBLISHED)를 그대로 "게시 방식"의 종류로 씁니다
import type { AdminNoticeStatus } from "@/features/admin/types/admin-notice";

/** 제목 최대 글자 수. DDL posts.title VARCHAR(200) */
export const ADMIN_NOTICE_TITLE_MAX_LENGTH = 200;

/** 고른 이미지 한 장 (화면 안에서만 미리 보는 용도, 서버에 보내지 않음) */
export type AdminNoticeFormImage = {
  /** 이미지를 구분하는 값. 칸의 key 와 "대표로 지정·지우기" 에 씁니다 (화면에서 만든 임시 값) */
  id: string;
  /** 파일 이름 (읽어 주는 이름·안내에 씀) */
  name: string;
  /** 브라우저가 이 파일을 미리 보여 주려고 만든 임시 주소 (blob:…). 서버 주소가 아닙니다 */
  previewUrl: string;
};

/**
 * 입력칸 전체의 값 (한 상자)
 * - 날짜·시각은 브라우저 날짜 입력칸이 쓰는 글자 모양 그대로 담습니다: 날짜 "2026-12-31", 날짜+시각 "2026-12-01T09:00"
 */
export type AdminNoticeFormValues = {
  /** 제목. DDL posts.title */
  title: string;
  /** 게시 방식. DDL posts.status (PUBLISHED 즉시 / SCHEDULED 예약 / DRAFT 임시저장) */
  status: AdminNoticeStatus;
  /** 예약 공개 일시. "예약 공개"일 때만 씁니다. 없으면 빈 글자 "". DDL posts.scheduledAt */
  scheduledAt: string;
  /** 상단 고정 여부. 켜면 DDL postPins 에 줄이 생깁니다 (글당 하나) */
  pinned: boolean;
  /** 상단 고정 종료일. 고정일 때만 씁니다. 빈 글자 "" = 계속 고정. DDL postPins.pinnedUntil (NULL = 계속 고정) */
  pinnedUntil: string;
  /** 내용. DDL posts.content (DDL 은 정제된 HTML, 지금은 보통 글자) */
  content: string;
  /** 첨부한 이미지들. 맨 앞이 대표 이미지 (DDL posts.thumbnailMediaUuid 자리). 실제 저장은 DDL postMedia */
  images: AdminNoticeFormImage[];
};

/**
 * 게시 방식 → 화면 글자 (Figma "게시 방식" 칸의 선택지. 글자는 판단 — 위 설명 참고)
 * Record<A, B> = "A의 값 하나하나마다 B 하나씩 짝지은 목록". 하나라도 빠뜨리면 TypeScript가 알려 줍니다.
 * 목록이 위에서 아래로 보이는 순서 그대로 선택지가 됩니다.
 */
export const adminNoticePublishModeLabels: Record<AdminNoticeStatus, string> = {
  // 저장하자마자 공개
  PUBLISHED: "즉시 게시",
  // 정한 일시에 공개 (예약 공개 일시 입력칸이 열림)
  SCHEDULED: "예약 공개",
  // 저장만 하고 공개하지 않음
  DRAFT: "임시저장",
};
