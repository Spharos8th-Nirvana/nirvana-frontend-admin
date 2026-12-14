/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/notices/[id]/edit/page.tsx
 * 화면: 관리자 공지 수정 (브라우저 주소 /notices/공지번호/edit, 예: /notices/notice-005/edit)
 *
 * ★ 변경 (2026-12-04, Admin #10 — 목록 복귀 때 검색 조건 유지): 목록에서 넘어온 검색 조건(?keyword=…&status=…&pinned=…)을
 *   받아 "돌아갈 목록 주소"(listHref)를 만듭니다. 위치 줄의 "공지 관리"와 [취소]가 그 주소로 가서 같은 검색 결과가 보입니다.
 *   조건 없이 직접 열면 listHref = /notices (전체 목록). 모르는 값은 parseNoticeSearch 가 버립니다.
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 공지 관리 목록의 [수정]을 눌렀을 때 새 탭에서 열리는 "공지 수정" 페이지입니다. (Figma "9-1. 공지 작성·수정 (새 탭)")
 * - "조립만" 합니다: 현재 위치 줄 + 제목 + 입력 묶음(AdminNoticeEditorTemplate, 그 공지의 값이 채워진 채로 시작)
 * - ★ 변경 (#117): 공지 id(postUuid)로 서버에서 내 공지를 받습니다. 없거나 내 공지가 아니면 "페이지를 찾을 수 없음" 화면(404)을 보여 줍니다.
 * - 입력 반응은 있지만 저장은 없습니다. (API 확정 후 별도 Issue — 그때 이 파일이 서버에서 공지 한 건을 조회하게 됩니다)
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/notices/[id]/edit/page.tsx  →  /notices/<아무 값>/edit
 * - 폴더 이름을 [id] 처럼 대괄호로 감싸면 "그 자리에 오는 글자가 id 에 담긴다"는 뜻입니다. (동적 경로)
 *   예: /notices/notice-005/edit 로 들어오면 id = "notice-005"
 * - Next.js 16 에서는 이 값이 바로 오지 않고 params 라는 "약속(Promise)"으로 옵니다. 그래서 async 함수로 만들고 await params 로 꺼냅니다.
 *   (node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/dynamic-routes.md)
 * - 사이드바는 주소가 "/notices/" 로 시작하면 "공지 관리"를 강조합니다.
 *
 * [작동 순서]
 * 1) 목록 표 한 줄의 [수정]을 누릅니다 (그 공지의 id 가 주소에 들어감).
 * 2) 루트 틀 → 관리자 틀(사이드바) → 이 파일 순서로 조립됩니다.
 * 3) await params 로 id 를 꺼내 getAdminNotice 로 공지를 받습니다. 없으면 notFound() 로 404. (★ 변경 #117)
 * 4) 찾은 공지를 입력 묶음에 넘겨, 칸이 그 값으로 채워지고 버튼 글자가 "수정" 이 됩니다.
 * 5) 탭 제목은 "공지 수정 | NIRVANA" 입니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminBreadcrumb (molecules), AdminNoticeEditorTemplate (templates), getAdminNotice (api — #117)
 * - 이 파일을 부르는 것: Next.js (주소 /notices/<id>/edit), 목록 표의 [수정] 링크 (organisms/AdminNoticeTable.tsx)
 * - 짝 화면: src/app/(admin)/notices/new/page.tsx
 *
 * [Server Component]
 * - 'use client' 없음. 공지를 찾는 일은 서버에서 합니다. 입력 반응은 AdminNoticeEditorTemplate 안에서만.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// "페이지를 찾을 수 없음"(404) 화면을 보여 주는 Next.js 함수
import { notFound } from "next/navigation";
// 현재 위치 줄 ("관리자 > 공지 관리 > 공지 수정")
import { AdminBreadcrumb } from "@/features/admin/components/molecules/AdminBreadcrumb";
// 입력 묶음 (유일한 Client Component)
import { AdminNoticeEditorTemplate } from "@/features/admin/components/templates/AdminNoticeEditorTemplate";
// ★ 변경 (#117): 임시 공지 → 서버에서 내 공지 한 개 / 실패 이유 안내
import { getAdminNotice } from "@/features/admin/api/admin-notice-api";
import { adminApiDetailNotice } from "@/features/admin/api/admin-api-notice";
// ★ 변경 (2026-12-04, Admin #10): 주소의 공지 검색 조건 정리(parse) + 주소 뒤 글자로 바꾸기(suffix)
import { noticeSearchSuffix, parseNoticeSearch } from "@/features/admin/utils/admin-list-search";
// ★ 변경 (2026-12-04, Admin #10): 주소 조건의 모양 (모양만 쓰므로 import type)
import type { AdminSearchParams } from "@/features/admin/utils/admin-search-params";

// 브라우저 탭 제목: "공지 수정 | NIRVANA"
export const metadata: Metadata = {
  title: "공지 수정",
};

// 이 페이지가 받는 값: params = 주소의 [id] 자리 글자가 담긴 약속(Promise)
type AdminNoticeEditPageProps = Readonly<{
  params: Promise<{ id: string }>;
  // ★ 변경 (2026-12-04, Admin #10): searchParams = 주소 뒤 검색 조건이 담긴 약속(Promise) — 목록에서 넘어온 조건
  searchParams: Promise<AdminSearchParams>;
}>;

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page. async: 아래에서 await 를 쓰려고
export default async function AdminNoticeEditPage({
  params,
  searchParams,
}: AdminNoticeEditPageProps) {
  // 주소의 [id] 자리 글자를 꺼냄 (예: "notice-005")
  const { id } = await params;
  // ★ 변경 (#117): 서버에서 내 공지를 받음 (내 공지가 아니거나 없으면 404)
  const result = await getAdminNotice(id);
  if (result.kind === "unavailable" && result.httpStatus === 404) notFound();

  // ★ 변경 (2026-12-04, Admin #10): 돌아갈 목록 주소 — 예 "/notices?status=PUBLISHED", 조건이 없으면 "/notices"
  const listHref = `/notices${noticeSearchSuffix(parseNoticeSearch(await searchParams))}`;

  return (
    // 본문: 안쪽 여백 32px, 위에서 아래로(사이 24px) — 다른 관리자 화면과 같음
    <main className="flex flex-col gap-6 p-8">
      {/* 현재 위치 (수정 화면은 마지막 칸만 "공지 수정") */}
      <AdminBreadcrumb
        items={[
          { label: "관리자", href: "/" },
          // ★ 변경 (2026-12-04, Admin #10): "/notices" → listHref (검색 조건을 지닌 목록으로)
          { label: "공지 관리", href: listHref },
          { label: "공지 수정" },
        ]}
      />

      {/* 페이지 큰 제목 (Figma 글자 "공지 작성·수정" 중 수정) */}
      <h1 className="text-display-30 font-bold text-ink">공지 수정</h1>

      {/* 입력 묶음: 찾은 공지를 넘김 = 칸이 그 값으로 채워짐 */}
      {/* ★ 변경 (2026-12-04, Admin #10): listHref — [취소]가 돌아갈 목록 주소 */}
      {/* ★ 변경 (#117): 공지를 못 받으면 이유 안내 */}
      {result.kind === "ok" ? (
        <AdminNoticeEditorTemplate listHref={listHref} notice={result.data} />
      ) : (
        <p role="alert" className="text-label-14 text-error">
          {adminApiDetailNotice(result, "공지")}
        </p>
      )}
    </main>
  );
}
