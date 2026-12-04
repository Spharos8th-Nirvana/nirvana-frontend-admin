/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/data/admin-faqs.ts
 * 화면: 관리자 FAQ 관리 (/faqs) 두 표에 보여 줄 "임시" FAQ 데이터
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - API 가 아직 없어서 쓰는 가짜 FAQ 9개입니다. 모양은 types/admin-faq.ts 의 AdminFaq 를 따릅니다.
 * - 질문은 지어낸 예시입니다.
 * - ★ 변경 (FAQ 등록·수정 화면 추가, 2026-12-01): 각 FAQ 에 content(답변)를 넣었습니다.
 *   [수정] 화면(/faqs/<id>/edit)의 답변 칸에 처음 채워지는 글이며, 목록 표는 쓰지 않습니다. 답변도 지어낸 예시입니다.
 *
 * [어떻게 섞었나] — Figma 와 같은 비율
 * - 게시 7개 (그중 고정 2개) · 숨김 2개
 *
 * [작동 순서]
 * 1) 페이지가 adminFaqs 를 가져와 묶음 부품(AdminFaqsTemplate)에 넘겨줍니다.
 * 2) ★ 변경: 수정 페이지(faqs/[id]/edit/page.tsx)가 주소의 id 로 이 목록에서 FAQ 하나를 찾습니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminFaq 타입 (types/admin-faq.ts)
 * - 이 데이터를 쓰는 곳: src/app/(admin)/faqs/page.tsx
 *   ★ 변경: src/app/(admin)/faqs/[id]/edit/page.tsx
 *
 * [Server/Client Component]
 * - 해당 없음. 값만 담긴 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

// AdminFaq 모양만 가져옵니다
import type { AdminFaq } from "@/features/admin/types/admin-faq";

// FAQ 9개 (작성일이 늦은 것이 앞)
// ★ 변경: 줄마다 content(답변) 를 더함 (지어낸 예시, \n = 줄바꿈)
export const adminFaqs: AdminFaq[] = [
  // 고정 2개 (게시)
  {
    id: "faq-009",
    question: "예약은 언제까지 취소할 수 있나요?",
    pinned: true,
    createdAt: "2026.11.29",
    hidden: false,
    // ★ 변경: 수정 화면 답변 칸에 채워질 글
    content:
      "체험일 3일 전까지는 마이페이지에서 직접 취소할 수 있습니다.\n그 뒤에는 사찰별 취소 규정에 따라 처리됩니다.",
  },
  {
    id: "faq-008",
    question: "가상계좌 입금 기한은 얼마나 되나요?",
    pinned: true,
    createdAt: "2026.11.28",
    hidden: false,
    // ★ 변경
    content: "예약 신청 후 3시간 안에 입금해 주세요.\n기한이 지나면 예약이 자동으로 취소됩니다.",
  },
  // 게시 5개
  {
    id: "faq-007",
    question: "템플스테이에 준비물이 있나요?",
    pinned: false,
    createdAt: "2026.11.27",
    hidden: false,
    // ★ 변경
    content: "편한 옷과 세면도구를 챙겨 주세요. 수련복은 사찰에서 빌려 드립니다.",
  },
  {
    id: "faq-006",
    question: "아이와 함께 참여할 수 있나요?",
    pinned: false,
    createdAt: "2026.11.25",
    hidden: false,
    // ★ 변경
    content: "프로그램마다 참여 나이가 다릅니다. 프로그램 상세의 안내를 확인해 주세요.",
  },
  {
    id: "faq-005",
    question: "주차가 가능한가요?",
    pinned: false,
    createdAt: "2026.11.22",
    hidden: false,
    // ★ 변경
    content: "대부분의 사찰에 주차장이 있습니다. 사찰 상세의 오시는 길을 확인해 주세요.",
  },
  {
    id: "faq-004",
    question: "외국인도 예약할 수 있나요?",
    pinned: false,
    createdAt: "2026.11.20",
    hidden: false,
    // ★ 변경
    content: "네, 예약할 수 있습니다. 예약할 때 참가자 국적을 함께 적어 주세요.",
  },
  {
    id: "faq-003",
    question: "후기는 어디에서 쓰나요?",
    pinned: false,
    createdAt: "2026.11.18",
    hidden: false,
    // ★ 변경
    content: "체험을 마친 뒤 마이페이지 예약 내역에서 후기를 쓸 수 있습니다.",
  },
  // 숨김 2개 (예전 안내라 숨겨 둔 것)
  {
    id: "faq-002",
    question: "(지난 행사) 가을 이벤트 참여 방법",
    pinned: false,
    createdAt: "2026.10.30",
    hidden: true,
    // ★ 변경
    content: "가을 이벤트는 끝났습니다. (예시 글 — 숨김 처리된 FAQ)",
  },
  {
    id: "faq-001",
    question: "(바뀐 규정) 예전 환불 기준 안내",
    pinned: false,
    createdAt: "2026.10.15",
    hidden: true,
    // ★ 변경
    content: "예전 환불 기준입니다. 지금 기준은 다른 FAQ 를 확인해 주세요. (예시 글 — 숨김)",
  },
];
