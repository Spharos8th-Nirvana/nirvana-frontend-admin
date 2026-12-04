/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/members/page.tsx
 * 화면: 관리자 회원 관리 (브라우저 주소 /members)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /members 에 들어왔을 때 보는 "회원 관리" 페이지입니다.
 * - 팀 규칙대로 이 파일은 "조립만" 합니다. (admin README 규칙 3)
 *     제목 + 검색줄(AdminMemberSearchBar) + 회원 표·이용 제한 칸 묶음(AdminMembersTemplate) 을 차례로 놓습니다.
 * - ★ 변경: Issue #18 에서 회원 표 대신 "회원 표 + 이용 제한 칸" 묶음(AdminMembersTemplate)을 놓습니다.
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/members/page.tsx  →  /members
 *     (괄호 폴더 (admin) 는 주소에 나오지 않음, 폴더 이름 members 가 주소가 됨)
 *
 * [작동 순서]
 * 1) 사용자가 사이드바에서 "회원 관리"를 누르거나 /members 를 입력합니다.
 * 2) Next.js가 바깥 틀부터 조립합니다.
 *      src/app/layout.tsx (루트) → src/app/(admin)/layout.tsx (사이드바 틀) → 이 파일
 * 3) 사이드바의 AdminSidebarLink 가 지금 주소(/members)를 보고 "회원 관리" 메뉴를 강조합니다. (#15)
 * 4) ★ 변경: 이 파일이 임시 데이터 adminMembers 를 AdminMembersTemplate 에 넘겨줍니다.
 *      → 묶음 부품이 표와 이용 제한 칸을 나란히 그리고, "지금 고른 회원"을 기억합니다.
 * 5) 브라우저 탭 제목은 metadata 로 "회원 관리 | NIRVANA" 가 됩니다.
 * 6) ★ 변경 (2026-12-03, 검색·필터 실제 동작): 주소 뒤의 검색 조건(searchParams, 예 ?status=ACTIVE)을 읽어
 *      utils/admin-member-search.ts 로 정리·필터한 회원만 묶음 부품에 넘기고, 조건은 검색줄 칸에 다시 채웁니다.
 *      Next.js 16 에서 searchParams 는 Promise 라서 await 로 꺼냅니다 (page.md "Handling filtering with searchParams").
 *      API 가 생기면 search 를 API 에 넘기고 filterAdminMembers 만 빼면 됩니다.
 *
 * [연결점]
 * - 가져다 쓰는 것:
 *     AdminMemberSearchBar (src/features/admin/components/molecules/AdminMemberSearchBar.tsx — 검색줄)
 *     ★ 변경: AdminMembersTemplate (src/features/admin/components/templates/AdminMembersTemplate.tsx — 표 + 이용 제한 칸)
 *     adminMembers (src/features/admin/data/admin-members.ts — 임시 회원 8명, API 생기면 교체)
 * - 이 파일을 부르는 것: Next.js (주소 /members)
 * - 본보기: src/app/(admin)/page.tsx (대시보드, 같은 제목 모양)
 *
 * [Server Component]
 * - 'use client' 가 없습니다. 조립만 하고 클릭 동작이 없기 때문입니다.
 * - 클릭에 반응하는 부분(회원 고르기)은 AdminMembersTemplate 안에서만 브라우저로 동작합니다.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 검색줄 부품 (molecules)
import { AdminMemberSearchBar } from "@/features/admin/components/molecules/AdminMemberSearchBar";
// ★ 변경: 회원 표 대신, 회원 표 + 이용 제한 칸 묶음 부품 (templates)
import { AdminMembersTemplate } from "@/features/admin/components/templates/AdminMembersTemplate";
// 임시 회원 데이터 8명
import { adminMembers } from "@/features/admin/data/admin-members";
// ★ 변경: 주소의 검색 조건 정리 + 회원 거르기 도우미
import {
  filterAdminMembers,
  parseAdminMemberSearch,
} from "@/features/admin/utils/admin-member-search";

// ★ 변경: 이 페이지가 받는 값 — 주소 뒤 검색 조건 (Next.js 16: Promise)
type AdminMembersPageProps = Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

// 브라우저 탭 제목: 루트의 template("%s | NIRVANA") 과 합쳐져 "회원 관리 | NIRVANA"
export const metadata: Metadata = {
  title: "회원 관리",
};

// export default: page.tsx 의 대표 함수 = 이 주소의 화면
// 이름 AdminMembersPage: Admin + 화면 이름 + Page
// ★ 변경: async — searchParams(Promise)를 await 로 꺼내기 위해
export default async function AdminMembersPage({ searchParams }: AdminMembersPageProps) {
  // ★ 변경: 주소의 검색 조건 → 정리된 조건 (모르는 값은 "전체")
  const search = parseAdminMemberSearch(await searchParams);
  // ★ 변경: 조건에 맞는 회원만 (조건이 없으면 8명 그대로)
  const members = filterAdminMembers(adminMembers, search);

  return (
    // main: 본문 영역. p-8: 안쪽 여백 32px (대시보드와 같음)
    // flex flex-col gap-6: 제목 → 검색줄 → 표·이용 제한 칸을 위에서 아래로, 사이 간격 24px
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (대시보드와 같은 크기·굵기·색) */}
      <h1 className="text-display-30 font-bold text-ink">회원 관리</h1>

      {/* ★ 변경: 검색줄 — 지금 조건을 칸에 다시 채워 넣음 */}
      <AdminMemberSearchBar values={search} />

      {/* ★ 변경: 회원 표 + 이용 제한 칸 묶음. 걸러진 회원만 넘겨줌
          key: 조건이 바뀌면 묶음 부품을 새로 그려 "고른 회원"을 비움 (안 보이는 회원이 오른쪽 칸에 남지 않게) */}
      <AdminMembersTemplate key={JSON.stringify(search)} members={members} />
    </main>
  );
}
