/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-faq-form.ts
 * 화면: 관리자 FAQ 등록·수정 (/faqs/new, /faqs/[id]/edit) 입력칸들이 들고 있는 "입력값"의 모양
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 자주 묻는 질문(FAQ)을 새로 쓰거나 고칠 때, 입력칸 여러 개에 적은 값을 한 상자(values)에 담아 두는데
 *   그 상자의 "모양(타입)"만 정하는 파일입니다. (붕어빵 틀)
 * - 게시 상태(게시 / 숨김) 고르기 칸에 보일 한글 이름표 목록도 함께 둡니다.
 * - 화면 코드는 없습니다. 입력값을 기억하는 곳은 templates/AdminFaqEditorTemplate.tsx 한 곳입니다.
 *
 * [값의 출처 — 기준: DDL로 데이터, Figma로 배치 (03_AI_RULES.md 8-7)]
 * - DDL 후보 nirvana_all.sql: FAQ 는 따로 표가 없고 posts 표의 글 중 게시판 종류가 FAQ 인 것 (boardTypes.code = 'FAQ')
 *     질문 = posts.title (VARCHAR 200, 비면 안 됨) / 답변 = posts.content (MEDIUMTEXT, 비면 안 됨, "정제된 HTML")
 *     게시 상태 = posts.hidden (FALSE = 게시, TRUE = 숨김) / 상단 고정 = postPins (글당 하나), 종료일 = postPins.pinnedUntil
 * - 칸 이름 글자: Figma "11-1. 자주 묻는 질문 작성·수정 (새 탭)" (refs\11-1. 자주 묻는 질문 작성·수정 (새 탭).png)
 *
 * [DDL 과 Figma 를 맞춘 곳] — 발표 때 짚을 점
 * - Figma "게시 상태" 는 이름표만 있고 고르는 칸이 비어 있습니다.
 *   FAQ 목록 화면(#54)의 "게시 상태" 칸이 posts.hidden 으로 게시 / 숨김 을 보여 주므로, 여기서도 같은 값(hidden)을 고르게 했습니다. (판단, 팀 확인 필요)
 * - posts.status (DRAFT 임시저장 · SCHEDULED 예약 · PUBLISHED 게시) 는 Figma 에 칸이 없고,
 *   FAQ 게시판이 예약 공개를 쓰는지는 boardTypes.allowScheduledPublish (기본 FALSE) 설정에 달려 있어 칸을 만들지 않았습니다.
 *   → 저장할 때는 DDL 기본값 PUBLISHED 로 본다는 뜻입니다. (팀 확인 필요)
 * - 상단 고정 종료일(postPins.pinnedUntil)은 Figma 에 칸이 없지만 DDL 에 있으므로 넣었습니다. (규칙 8-7: DDL 에 있고 Figma 에 없으면 DDL대로 + 주석)
 *   비워 두면 NULL = "계속 고정" 입니다. 공지 작성·수정(#51)과 같은 방식입니다.
 * - 답변: DDL 은 "정제된 HTML" 이지만 Figma 는 큰 글자 칸 하나라 지금은 보통 글자 입력칸입니다. (서식 편집기 여부 팀 확인 필요 — #51 과 같음)
 * - 이미지(postMedia)·카테고리(boardCategories)는 Figma 에 칸이 없어 만들지 않았습니다.
 *
 * [작동 순서]
 * 1) 이 파일이 입력값 한 상자의 모양, 질문 최대 글자 수, 게시 상태 이름표 목록을 내보냅니다.
 * 2) templates/AdminFaqEditorTemplate.tsx 가 이 모양의 상자를 기억하고(useState) 입력칸이 바뀔 때마다 새로 만듭니다.
 * 3) 입력칸 묶음(organisms/AdminFaqEditorFields.tsx)·미리보기(organisms/AdminFaqPreview.tsx)가 이 상자의 값을 읽어 그립니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: 게시 상태 글자 (types/admin-faq.ts 의 adminFaqVisibilityLabels — 목록 배지와 같은 글자를 쓰려고)
 * - 이 모양을 쓸 곳: templates/AdminFaqEditorTemplate.tsx, organisms/AdminFaqEditorFields.tsx, organisms/AdminFaqPreview.tsx
 * - 본보기: types/admin-notice-form.ts (#51 공지 작성·수정 — 같은 posts·postPins 구조)
 *
 * [Server/Client Component]
 * - 해당 없음. "모양"과 "글자 목록"만 있는 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

// FAQ 목록 배지와 같은 글자("게시", "숨김")를 가져옵니다 → 목록과 입력 화면 글자가 항상 같게
import { adminFaqVisibilityLabels } from "@/features/admin/types/admin-faq";

/** 질문 최대 글자 수. DDL posts.title VARCHAR(200) */
export const ADMIN_FAQ_QUESTION_MAX_LENGTH = 200;

/**
 * 게시 상태 고르기 칸의 값 2가지 (화면용 이름)
 * - "visible" = posts.hidden FALSE (게시) / "hidden" = posts.hidden TRUE (숨김)
 * - 라디오(동그라미) 칸의 value 는 글자여야 해서 참/거짓 대신 이 두 글자를 씁니다. 저장할 때는 hidden 참/거짓으로 바꿉니다.
 */
// | 는 "또는". 이 두 값 말고 다른 글자를 넣으면 TypeScript가 오류로 알려 줍니다.
export type AdminFaqVisibility = "visible" | "hidden";

/** 입력칸 전체의 값 (한 상자) */
export type AdminFaqFormValues = {
  /** 질문. Figma 칸 이름 "질문". DDL posts.title */
  title: string;
  /** 답변. Figma 칸 이름 "답변". DDL posts.content (DDL 은 정제된 HTML, 지금은 보통 글자) */
  content: string;
  /** 게시 상태. Figma 칸 이름 "게시 상태". DDL posts.hidden (visible = FALSE, hidden = TRUE) */
  visibility: AdminFaqVisibility;
  /** 상단 고정 여부. Figma "상단 고정 (목록 맨 위에 노출)". 켜면 DDL postPins 에 줄이 생깁니다 (글당 하나) */
  pinned: boolean;
  /**
   * 상단 고정 종료일. "2026-12-31" 처럼 브라우저 날짜 칸 글자 그대로. 빈 글자 "" = 계속 고정
   * DDL postPins.pinnedUntil (NULL = 계속 고정). Figma 에는 칸이 없지만 DDL 에 있어서 넣음 (위 설명 참고)
   */
  pinnedUntil: string;
};

/**
 * 게시 상태 → 화면 글자 (Figma 에 선택지 글자가 없어 목록 배지 글자 "게시"·"숨김" 을 그대로 씀)
 * Record<A, B> = "A의 값 하나하나마다 B 하나씩 짝지은 목록". 하나라도 빠뜨리면 TypeScript가 알려 줍니다.
 * 목록이 위에서 아래로 적힌 순서 그대로 라디오 칸이 왼쪽부터 그려집니다.
 */
export const adminFaqVisibilityOptionLabels: Record<AdminFaqVisibility, string> = {
  // hidden = FALSE → 사용자 화면 FAQ 목록에 보임
  visible: adminFaqVisibilityLabels.visible,
  // hidden = TRUE → 사용자 화면에서 감춤 (관리자 목록의 "숨김 목록"으로 감)
  hidden: adminFaqVisibilityLabels.hidden,
};
