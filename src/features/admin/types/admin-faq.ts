/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-faq.ts
 * 화면: 관리자 FAQ 관리 (/faqs) 에서 쓰는 "자주 묻는 질문 한 개"의 데이터 모양
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 자주 묻는 질문(FAQ) 한 개가 관리자 목록에서 어떤 정보를 갖는지 "모양(타입)"만 정하는 파일입니다. (붕어빵 틀)
 *
 * [값의 출처 — 기준: DDL로 데이터, Figma로 배치 (03_AI_RULES.md 8-7)]
 * - DDL 후보 nirvana_all.sql: FAQ 는 따로 표가 없고 **posts** 표의 글 중 게시판 종류가 FAQ 인 것 (boardTypes.code = 'FAQ')
 *     질문 = posts.title, 답변 = posts.content, 숨김 = posts.hidden, 작성일 = posts.createdAt
 * - 상단 고정: **postPins** 표 (글당 하나)
 * - 화면 글자: Figma "11. QnA 관리 (자주 묻는 질문)" — 메뉴 이름은 사이드바 "FAQ 관리"
 * - Figma 의 "QnA 답변" 탭(10·10-1)은 DDL 에 표가 없어 만들지 않음 (팀 확인 필요)
 * - ★ 변경 (FAQ 등록·수정 화면 추가, 2026-12-01): 답변(content) 칸을 더함. [수정]을 눌렀을 때 답변 칸에 처음 채워 줄 글 (DDL posts.content)
 *
 * [작동 순서]
 * 1) 이 파일이 FAQ 한 개의 모양을 내보냅니다.
 * 2) data/admin-faqs.ts 가 이 모양대로 임시 FAQ 를 만듭니다.
 * 3) 표·묶음 부품이 이 모양을 보고 그립니다.
 *
 * [연결점]
 * - 이 모양을 쓸 곳: data/admin-faqs.ts, organisms/AdminFaqTable.tsx, templates/AdminFaqsTemplate.tsx
 *   ★ 변경: templates/AdminFaqEditorTemplate.tsx (수정 화면 처음 값), types/admin-faq-form.ts (게시 상태 글자)
 * - 본보기: types/admin-notice.ts (#48 — 같은 posts·postPins 구조)
 *
 * [Server/Client Component]
 * - 해당 없음. "모양"만 있는 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

/** 자주 묻는 질문 한 개 (표의 한 줄) */
export type AdminFaq = {
  /** FAQ 를 구분하는 값. 표 key 와 숨김 버튼에 씀. DDL posts.uuid (임시 글자) */
  id: string;
  /** 질문. 표 1번째 칸. DDL posts.title (200자) */
  question: string;
  /** 상단 고정 여부. DDL postPins 에 이 글의 줄이 있으면 고정 */
  pinned: boolean;
  /** 작성일. "2026.11.30" 처럼 화면 글자 그대로 (임시). DDL posts.createdAt */
  createdAt: string;
  /** 숨김 여부. DDL posts.hidden — TRUE 면 "숨김 목록"에, FALSE 면 "자주 묻는 질문 목록"에 */
  hidden: boolean;
  /**
   * ★ 변경 (FAQ 등록·수정 화면 추가): 답변. [수정]을 눌렀을 때 답변 칸에 처음 채워 줄 글. DDL posts.content
   * - 목록 표는 쓰지 않는 값이라 없어도 됩니다 (?). DDL 은 정제된 HTML 이지만 지금은 보통 글자 (types/admin-faq-form.ts 참고)
   */
  content?: string;
};

/** 게시 상태 배지 글자 (Figma: 보이는 FAQ = "게시", 숨긴 FAQ = "숨김") — DDL hidden 칸 값으로 고름 */
export const adminFaqVisibilityLabels = {
  // hidden = false
  visible: "게시",
  // hidden = true
  hidden: "숨김",
} as const;
