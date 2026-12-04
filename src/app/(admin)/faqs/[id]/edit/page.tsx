/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/faqs/[id]/edit/page.tsx
 * 화면: 관리자 FAQ 수정 (브라우저 주소 /faqs/FAQ번호/edit, 예: /faqs/faq-009/edit)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - FAQ 관리 목록의 [수정]을 눌렀을 때 새 탭에서 열리는 "자주 묻는 질문 수정" 페이지입니다.
 *   (Figma "11-1. 자주 묻는 질문 작성·수정 (새 탭)")
 * - "조립만" 합니다: 현재 위치 줄 + 제목 + 입력 묶음(AdminFaqEditorTemplate, 그 FAQ 의 값이 채워진 채로 시작)
 * - FAQ 번호로 임시 데이터(adminFaqs)에서 FAQ 를 찾습니다. 없는 번호면 "페이지를 찾을 수 없음" 화면(404)을 보여 줍니다.
 * - 입력 반응은 있지만 저장은 없습니다. (API 확정 후 별도 Issue — 그때 이 파일이 서버에서 FAQ 한 건을 조회하게 됩니다)
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/faqs/[id]/edit/page.tsx  →  /faqs/<아무 값>/edit
 * - 폴더 이름을 [id] 처럼 대괄호로 감싸면 "그 자리에 오는 글자가 id 에 담긴다"는 뜻입니다. (동적 경로)
 *   예: /faqs/faq-009/edit 로 들어오면 id = "faq-009"
 * - Next.js 16 에서는 이 값이 바로 오지 않고 params 라는 "약속(Promise)"으로 옵니다. 그래서 async 함수로 만들고 await params 로 꺼냅니다.
 *   (node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/dynamic-routes.md)
 * - 사이드바는 주소가 "/faqs/" 로 시작하면 "FAQ 관리"를 강조합니다.
 *
 * [작동 순서]
 * 1) 목록 표 한 줄의 [수정]을 누릅니다 (그 FAQ 의 id 가 주소에 들어감).
 * 2) 루트 틀 → 관리자 틀(사이드바) → 이 파일 순서로 조립됩니다.
 * 3) await params 로 id 를 꺼내 adminFaqs 에서 같은 id 의 FAQ 를 찾습니다. 없으면 notFound() 로 404.
 * 4) 찾은 FAQ 를 입력 묶음에 넘겨, 칸이 그 값으로 채워지고 버튼 글자가 "수정" 이 됩니다.
 * 5) 탭 제목은 "자주 묻는 질문 수정 | NIRVANA" 입니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminBreadcrumb (molecules), AdminFaqEditorTemplate (templates), adminFaqs (data — 임시, API 생기면 교체)
 * - 이 파일을 부르는 것: Next.js (주소 /faqs/<id>/edit), 목록 표의 [수정] 링크 (organisms/AdminFaqTable.tsx)
 * - 짝 화면: src/app/(admin)/faqs/new/page.tsx
 * - 본보기: src/app/(admin)/notices/[id]/edit/page.tsx (#51)
 *
 * [Server Component]
 * - 'use client' 없음. FAQ 를 찾는 일은 서버에서 합니다. 입력 반응은 AdminFaqEditorTemplate 안에서만.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// "페이지를 찾을 수 없음"(404) 화면을 보여 주는 Next.js 함수
import { notFound } from "next/navigation";
// 현재 위치 줄 ("관리자 > FAQ 관리 > 수정")
import { AdminBreadcrumb } from "@/features/admin/components/molecules/AdminBreadcrumb";
// 입력 묶음 (유일한 Client Component)
import { AdminFaqEditorTemplate } from "@/features/admin/components/templates/AdminFaqEditorTemplate";
// 임시 FAQ 9개
import { adminFaqs } from "@/features/admin/data/admin-faqs";

// 브라우저 탭 제목: "자주 묻는 질문 수정 | NIRVANA"
export const metadata: Metadata = {
  title: "자주 묻는 질문 수정",
};

// 이 페이지가 받는 값: params = 주소의 [id] 자리 글자가 담긴 약속(Promise)
type AdminFaqEditPageProps = Readonly<{
  params: Promise<{ id: string }>;
}>;

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page. async: 아래에서 await 를 쓰려고
export default async function AdminFaqEditPage({ params }: AdminFaqEditPageProps) {
  // 주소의 [id] 자리 글자를 꺼냄 (예: "faq-009")
  const { id } = await params;
  // 임시 데이터에서 같은 id 의 FAQ 찾기 (없으면 undefined)
  const faq = adminFaqs.find((item) => item.id === id);
  // 없는 번호면 404 화면
  if (faq === undefined) notFound();

  return (
    // 본문: 안쪽 여백 32px, 위에서 아래로(사이 24px) — 다른 관리자 화면과 같음
    <main className="flex flex-col gap-6 p-8">
      {/* 현재 위치 (수정 화면은 마지막 칸만 "수정") */}
      <AdminBreadcrumb
        items={[
          { label: "관리자", href: "/" },
          { label: "FAQ 관리", href: "/faqs" },
          { label: "수정" },
        ]}
      />

      {/* 페이지 큰 제목 (Figma 글자 "자주 묻는 질문 작성・수정" 중 수정) */}
      <h1 className="text-display-30 font-bold text-ink">자주 묻는 질문 수정</h1>

      {/* 입력 묶음: 찾은 FAQ 를 넘김 = 칸이 그 값으로 채워짐 */}
      <AdminFaqEditorTemplate faq={faq} />
    </main>
  );
}
