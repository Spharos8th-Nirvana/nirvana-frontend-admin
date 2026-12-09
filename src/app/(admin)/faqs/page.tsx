/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/faqs/page.tsx
 * 화면: 관리자 FAQ 관리 (브라우저 주소 /faqs)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /faqs 에 들어왔을 때 보는 "FAQ 관리" 목록 페이지입니다.
 * - "조립만" 합니다: 제목 + FAQ 묶음(AdminFaqsTemplate: 자주 묻는 질문 목록 + 숨김 목록)
 * - Figma 에는 위에 "QnA 답변 / 자주 묻는 질문 관리" 탭이 있지만, QnA 답변은 DDL 에 표가 없어 만들지 않습니다. (팀 확인 필요)
 *   그래서 탭 없이 자주 묻는 질문만 보여 줍니다. ~~FAQ 작성·수정(Figma 11-1, 새 탭)은 다음 Issue.~~
 * - ★ 변경 (2026-12-01): FAQ 등록·수정 화면(새 탭, Figma 11-1)이 생겨서, 목록 표의 [+ FAQ 등록]·[수정]이
 *   그 화면(/faqs/new, /faqs/<id>/edit)을 새 탭으로 엽니다. (이 파일은 코드가 바뀌지 않고 설명만 고침)
 * - Figma 에 검색줄이 없어 검색줄도 없습니다.
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/faqs/page.tsx  →  /faqs
 * - 사이드바 "FAQ 관리" 메뉴 주소와 같습니다. 이 파일이 생기기 전에는 404 였습니다.
 *
 * [작동 순서]
 * 1) 사이드바 "FAQ 관리" → 루트 틀 → 관리자 틀(사이드바 강조) → 이 파일
 * 2) 임시 FAQ 9개(adminFaqs)를 묶음 부품에 넘김
 * 3) 탭 제목 "FAQ 관리 | NIRVANA"
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminFaqsTemplate (templates), adminFaqs (data — 임시)
 * - 이 파일을 부르는 것: Next.js (주소 /faqs)
 * - 본보기: src/app/(admin)/notices/page.tsx (#48)
 *
 * [Server Component]
 * - 'use client' 없음. 클릭 반응은 AdminFaqsTemplate 안에서만.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// FAQ 묶음 (유일한 Client Component)
import { AdminFaqsTemplate } from "@/features/admin/components/templates/AdminFaqsTemplate";
// 임시 FAQ 9개
import { adminFaqs } from "@/features/admin/data/admin-faqs";

// 탭 제목: "FAQ 관리 | NIRVANA"
export const metadata: Metadata = {
  title: "FAQ 관리",
};

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page
export default function AdminFaqsPage() {
  return (
    // 본문: 여백 32px, 위에서 아래로(사이 24px)
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (Figma 글자 "FAQ 관리") */}
      <h1 className="text-display-30 font-bold text-ink">FAQ 관리</h1>

      {/* 자주 묻는 질문 목록 + 숨김 목록 ([숨김]/[게시] 는 화면 안에서 동작) */}
      <AdminFaqsTemplate faqs={adminFaqs} />

      {/* 안내 (관리자용) */}
      {/* ★ 변경 (2026-12-07 — 화면 메모 정리): 앞 문장 "QnA 답변 탭은 DB 설계에 저장할 곳이 없어 팀 확인 뒤 만듭니다" 는 개발 메모라 화면에서 뺌 */}
      {/*   (Figma 의 QnA 답변 탭은 DDL 에 표가 없어 만들지 않음 — 팀 확인 필요, 요청서 2판 4장) */}
      <p className="text-label-12 text-muted">· FAQ 등록·수정은 새 탭에서 열립니다.</p>
    </main>
  );
}
