/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/notices/new/page.tsx
 * 화면: 관리자 공지 작성 (브라우저 주소 /notices/new)
 *
 * ★ 변경 (2026-12-04, Admin #10 — 목록 복귀 때 검색 조건 유지): 목록에서 넘어온 검색 조건(?keyword=…&status=…&pinned=…)을
 *   받아 "돌아갈 목록 주소"(listHref)를 만듭니다. 위치 줄의 "공지 관리"와 [취소]가 그 주소로 가서 같은 검색 결과가 보입니다.
 *   조건 없이 /notices/new 를 직접 열면 listHref = /notices (전체 목록). 모르는 값은 parseNoticeSearch 가 버립니다.
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 공지 관리 목록의 [+ 공지 작성]을 눌렀을 때 새 탭에서 열리는 "공지 작성" 페이지입니다. (Figma "9-1. 공지 작성·수정 (새 탭)")
 * - "조립만" 합니다: 현재 위치 줄(AdminBreadcrumb) + 제목 + 입력 묶음(AdminNoticeEditorTemplate, 빈 칸으로 시작)
 * - 입력 반응은 있지만 저장은 없습니다. (API 확정 후 별도 Issue)
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/notices/new/page.tsx  →  /notices/new
 * - 폴더 이름 notices 아래의 new 폴더가 그대로 주소 뒷부분이 됩니다. (/notices 의 아래 단계)
 * - 사이드바는 주소가 "/notices/" 로 시작하면 "공지 관리"를 강조합니다. (AdminSidebarLink 의 startsWith 규칙)
 *
 * [작동 순서]
 * 1) 목록의 [+ 공지 작성]을 누르거나 /notices/new 를 입력합니다.
 * 2) 루트 틀 → 관리자 틀(사이드바, "공지 관리" 강조) → 이 파일 순서로 조립됩니다.
 * 3) 이 파일이 notice 를 넘기지 않으므로 입력 묶음이 빈 칸으로 시작하고, 버튼 글자는 "등록" 입니다.
 * 4) 탭 제목은 "공지 작성 | NIRVANA" 입니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminBreadcrumb (molecules), AdminNoticeEditorTemplate (templates)
 * - 이 파일을 부르는 것: Next.js (주소 /notices/new), 목록 표의 [+ 공지 작성] 링크 (organisms/AdminNoticeTable.tsx)
 * - 짝 화면: src/app/(admin)/notices/[id]/edit/page.tsx (같은 입력 묶음을 값이 채워진 채로 씀)
 *
 * [Server Component]
 * - 'use client' 없음. 클릭·입력 반응은 AdminNoticeEditorTemplate 안에서만.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 현재 위치 줄 ("관리자 > 공지 관리 > 공지 작성")
import { AdminBreadcrumb } from "@/features/admin/components/molecules/AdminBreadcrumb";
// 입력 묶음 (유일한 Client Component)
import { AdminNoticeEditorTemplate } from "@/features/admin/components/templates/AdminNoticeEditorTemplate";
// ★ 변경 (2026-12-04, Admin #10): 주소의 공지 검색 조건 정리(parse) + 주소 뒤 글자로 바꾸기(suffix)
import { noticeSearchSuffix, parseNoticeSearch } from "@/features/admin/utils/admin-list-search";
// ★ 변경 (2026-12-04, Admin #10): 주소 조건의 모양 (모양만 쓰므로 import type)
import type { AdminSearchParams } from "@/features/admin/utils/admin-search-params";

// 브라우저 탭 제목: "공지 작성 | NIRVANA"
export const metadata: Metadata = {
  title: "공지 작성",
};

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page
// ★ 변경 (2026-12-04, Admin #10): async + searchParams — 목록에서 넘어온 검색 조건을 await 로 꺼내기 위해 (Next.js 16: Promise)
export default async function AdminNoticeNewPage({
  searchParams,
}: Readonly<{ searchParams: Promise<AdminSearchParams> }>) {
  // ★ 변경 (2026-12-04, Admin #10): 돌아갈 목록 주소 — 예 "/notices?keyword=환불&pinned=PINNED", 조건이 없으면 "/notices"
  const listHref = `/notices${noticeSearchSuffix(parseNoticeSearch(await searchParams))}`;

  return (
    // 본문: 안쪽 여백 32px, 위에서 아래로(사이 24px) — 다른 관리자 화면과 같음
    <main className="flex flex-col gap-6 p-8">
      {/* 현재 위치 (Figma 글자 "관리자 > 공지 관리 > 공지 작성") */}
      <AdminBreadcrumb
        items={[
          { label: "관리자", href: "/" },
          // ★ 변경 (2026-12-04, Admin #10): "/notices" → listHref (검색 조건을 지닌 목록으로)
          { label: "공지 관리", href: listHref },
          { label: "공지 작성" },
        ]}
      />

      {/* 페이지 큰 제목 (Figma 글자 "공지 작성·수정" 중 작성) */}
      <h1 className="text-display-30 font-bold text-ink">공지 작성</h1>

      {/* 입력 묶음: notice 를 안 넘김 = 빈 칸으로 시작 */}
      {/* ★ 변경 (2026-12-04, Admin #10): listHref — [취소]가 돌아갈 목록 주소 */}
      <AdminNoticeEditorTemplate listHref={listHref} />
    </main>
  );
}
