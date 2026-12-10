/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/programs/page.tsx
 * 화면: 관리자 프로그램 관리 (브라우저 주소 /programs)
 *
 * ★ 변경 (2026-12-03, 검색·필터 실제 동작): 주소 뒤 검색 조건(searchParams, 예 ?status=…)을 await 로 꺼내
 *   utils/admin-list-search.ts 의 parseProgramSearch · filterPrograms 로 정리·필터한 목록만 표에 넘기고, 조건은 검색줄 칸에 다시 채웁니다.
 *   Next.js 16 에서 searchParams 는 Promise (page.md "Handling filtering with searchParams"). 요약 카드 등 전체 숫자는 걸러지지 않은 목록 그대로.
 *   API 가 생기면 search 를 API 에 넘기고 filterPrograms 만 빼면 됩니다.
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /programs 에 들어왔을 때 보는 "프로그램 관리" 페이지입니다. (Issue #40)
 * - 팀 규칙대로 "조립만" 합니다. (admin README 규칙 3)
 *     제목 + 검색줄(AdminProgramSearchBar) + 목록·조치·회차 묶음(AdminProgramsTemplate)
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/programs/page.tsx  →  /programs
 * - 사이드바 "프로그램 관리" 메뉴의 주소와 같습니다 (AdminSidebar.tsx). 이 파일이 생기기 전에는 그 메뉴가 404 였습니다.
 *
 * [작동 순서]
 * 1) 사용자가 사이드바 "프로그램 관리"를 누르거나 /programs 를 입력합니다.
 * 2) Next.js 가 루트 틀 → 관리자 틀(사이드바) → 이 파일 순서로 조립합니다.
 * 3) 사이드바가 지금 주소를 보고 "프로그램 관리"를 강조합니다. (#15)
 * 4) 이 파일이 임시 데이터 adminPrograms(8개)를 묶음 부품에 넘깁니다.
 * 5) 탭 제목은 "프로그램 관리 | NIRVANA" 입니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminProgramSearchBar (molecules), AdminProgramsTemplate (templates),
 *   adminPrograms (data/admin-programs.ts — 임시 데이터, API 생기면 교체)
 * - 이 파일을 부르는 것: Next.js (주소 /programs)
 * - 본보기: src/app/(admin)/members/page.tsx (같은 제목 모양·여백)
 *
 * [Server Component]
 * - 'use client' 없음. 조립만 합니다. 클릭 반응은 AdminProgramsTemplate 안에서만 브라우저로 동작합니다.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 검색줄 (★ 변경 2026-12-03: 실제로 거름)
import { AdminProgramSearchBar } from "@/features/admin/components/molecules/AdminProgramSearchBar";
// 목록 + 운영 상태 조치 + 회차 현황 묶음 (유일한 Client Component)
import { AdminProgramsTemplate } from "@/features/admin/components/templates/AdminProgramsTemplate";
// ★ 변경 (API 2단계): 프로그램 목록 API, 실패 시 임시 8개
import { adminApiFallbackNotice } from "@/features/admin/api/admin-api-notice";
import { getAdminPrograms } from "@/features/admin/api/admin-program-temple-api";
// 임시 프로그램 데이터 8개
import { adminPrograms } from "@/features/admin/data/admin-programs";
// ★ 변경: 주소의 검색 조건 정리 + 목록 거르기 도우미
import { filterPrograms, parseProgramSearch } from "@/features/admin/utils/admin-list-search";

// ★ 변경: 이 페이지가 받는 값 — 주소 뒤 검색 조건 (Next.js 16: Promise)
type PageProps = Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

// 브라우저 탭 제목: 루트 template("%s | NIRVANA") 과 합쳐져 "프로그램 관리 | NIRVANA"
export const metadata: Metadata = {
  title: "프로그램 관리",
};

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page
// ★ 변경: async — searchParams(Promise)를 await 로 꺼내기 위해
export default async function AdminProgramsPage({ searchParams }: PageProps) {
  // ★ 변경: 주소의 검색 조건 → 정리된 조건 (모르는 값은 "전체")
  const search = parseProgramSearch(await searchParams);
  const listResult = await getAdminPrograms();
  const programs = listResult.kind === "ok" ? listResult.data : adminPrograms;
  const fallbackNotice = adminApiFallbackNotice(listResult, "프로그램");
  // ★ 변경: 조건에 맞는 것만 (조건이 없으면 전체 그대로)
  const rows = filterPrograms(programs, search);

  return (
    // 본문: 안쪽 여백 32px, 위에서 아래로 쌓기(사이 24px) — 다른 관리자 화면과 같음
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (Figma 글자 "프로그램 관리") */}
      <h1 className="text-display-30 font-bold text-ink">프로그램 관리</h1>

      {fallbackNotice ? (
        <p role="status" className="text-label-13 text-muted">
          {fallbackNotice}
        </p>
      ) : null}

      {/* 검색줄 (★ 변경 2026-12-03: 실제로 거름) */}
      <AdminProgramSearchBar values={search} />

      {/* 목록·조치·회차 묶음. 임시 데이터 8개를 넘김 */}
      {/* ★ 변경: 걸러진 목록(rows)만. key: 조건이 바뀌면 새로 그려 고른 줄을 비움 */}
      <AdminProgramsTemplate
        key={JSON.stringify(search)}
        programs={rows}
        apiConnected={listResult.kind === "ok"}
      />
    </main>
  );
}
