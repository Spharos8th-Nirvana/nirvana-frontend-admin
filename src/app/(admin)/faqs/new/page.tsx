/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/faqs/new/page.tsx
 * 화면: 관리자 FAQ 등록 (브라우저 주소 /faqs/new)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - FAQ 관리 목록의 [+ FAQ 등록]을 눌렀을 때 새 탭에서 열리는 "자주 묻는 질문 작성" 페이지입니다.
 *   (Figma "11-1. 자주 묻는 질문 작성·수정 (새 탭)")
 * - "조립만" 합니다: 현재 위치 줄(AdminBreadcrumb) + 제목 + 입력 묶음(AdminFaqEditorTemplate, 빈 칸으로 시작)
 * - 입력 반응은 있지만 저장은 없습니다. (API 확정 후 별도 Issue)
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/faqs/new/page.tsx  →  /faqs/new
 * - 폴더 faqs 아래의 new 폴더가 그대로 주소 뒷부분이 됩니다. (/faqs 의 아래 단계)
 * - 사이드바는 주소가 "/faqs/" 로 시작하면 "FAQ 관리"를 강조합니다. (AdminSidebarLink 의 startsWith 규칙)
 *
 * [Figma 와 다르게 쓴 글자] — 판단
 * - 현재 위치: Figma "관리자 > QnA 관리 > 자주 묻는 질문 > 등록" → 우리 사이드바 메뉴 이름이 "FAQ 관리" 이고
 *   QnA 탭이 없어서(#54) "관리자 > FAQ 관리 > 등록" 으로 줄였습니다.
 * - 제목: Figma "자주 묻는 질문 작성・수정" 을 화면별로 나눠 "자주 묻는 질문 작성" (공지 #51 과 같은 방식)
 *
 * [작동 순서]
 * 1) 목록의 [+ FAQ 등록]을 누르거나 /faqs/new 를 입력합니다.
 * 2) 루트 틀 → 관리자 틀(사이드바, "FAQ 관리" 강조) → 이 파일 순서로 조립됩니다.
 * 3) 이 파일이 faq 를 넘기지 않으므로 입력 묶음이 빈 칸으로 시작하고, 버튼 글자는 "등록" 입니다.
 * 4) 탭 제목은 "자주 묻는 질문 작성 | NIRVANA" 입니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminBreadcrumb (molecules — #51 에서 만든 것을 그대로 씀), AdminFaqEditorTemplate (templates)
 * - 이 파일을 부르는 것: Next.js (주소 /faqs/new), 목록 표의 [+ FAQ 등록] 링크 (organisms/AdminFaqTable.tsx)
 * - 짝 화면: src/app/(admin)/faqs/[id]/edit/page.tsx (같은 입력 묶음을 값이 채워진 채로 씀)
 * - 본보기: src/app/(admin)/notices/new/page.tsx (#51)
 *
 * [Server Component]
 * - 'use client' 없음. 클릭·입력 반응은 AdminFaqEditorTemplate 안에서만.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 현재 위치 줄 ("관리자 > FAQ 관리 > 등록")
import { AdminBreadcrumb } from "@/features/admin/components/molecules/AdminBreadcrumb";
// 입력 묶음 (유일한 Client Component)
import { AdminFaqEditorTemplate } from "@/features/admin/components/templates/AdminFaqEditorTemplate";

// 브라우저 탭 제목: 루트 template("%s | NIRVANA") 과 합쳐져 "자주 묻는 질문 작성 | NIRVANA"
export const metadata: Metadata = {
  title: "자주 묻는 질문 작성",
};

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page
export default function AdminFaqNewPage() {
  return (
    // 본문: 안쪽 여백 32px, 위에서 아래로(사이 24px) — 다른 관리자 화면과 같음
    <main className="flex flex-col gap-6 p-8">
      {/* 현재 위치 (Figma 글자를 우리 메뉴 이름에 맞춤 — 위 설명 참고) */}
      <AdminBreadcrumb
        items={[
          { label: "관리자", href: "/" },
          { label: "FAQ 관리", href: "/faqs" },
          { label: "등록" },
        ]}
      />

      {/* 페이지 큰 제목 (Figma 글자 "자주 묻는 질문 작성・수정" 중 작성) */}
      <h1 className="text-display-30 font-bold text-ink">자주 묻는 질문 작성</h1>

      {/* 입력 묶음: faq 를 안 넘김 = 빈 칸으로 시작 */}
      <AdminFaqEditorTemplate />
    </main>
  );
}
