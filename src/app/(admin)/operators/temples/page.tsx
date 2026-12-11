/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/operators/temples/page.tsx
 * 화면: 관리자 운영자 및 사찰 관리 — [등록 사찰] 탭 (브라우저 주소 /operators/temples)
 *
 * ★ 변경 (2026-12-03, 검색·필터 실제 동작): 주소 뒤 검색 조건(searchParams, 예 ?status=…)을 await 로 꺼내
 *   utils/admin-list-search.ts 의 parseTempleSearch · filterTemples 로 정리·필터한 목록만 표에 넘기고, 조건은 검색줄 칸에 다시 채웁니다.
 *   Next.js 16 에서 searchParams 는 Promise (page.md "Handling filtering with searchParams"). 요약 카드 등 전체 숫자는 걸러지지 않은 목록 그대로.
 *   API 가 생기면 search 를 API 에 넘기고 filterTemples 만 빼면 됩니다.
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /operators/temples 에 들어왔을 때 보는 "등록 사찰" 페이지입니다. (Issue #37)
 * - 팀 규칙대로 이 파일은 "조립만" 합니다. (admin README 규칙 3)
 *     제목 + 탭 줄(AdminOperatorTabs, 지금 탭 = 등록 사찰) + 요약 카드(AdminTempleSummaryCards)
 *     + 검색줄(AdminTempleSearchBar) + 등록된 사찰 표(AdminTempleTable) 를 위에서 아래로 차례로 놓습니다.
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/operators/temples/page.tsx  →  /operators/temples
 *     (괄호 폴더 (admin) 는 주소에 나오지 않음, operators 폴더 안의 temples 폴더가 주소 뒷부분이 됨)
 * - 운영자 신청 페이지(operators/page.tsx)의 "아래 주소"라서, 사이드바 "운영자 및 사찰 관리" 메뉴가 그대로 강조됩니다.
 *   (#15 AdminSidebarLink: 메뉴 주소로 시작하는 주소면 강조)
 *
 * [작동 순서]
 * 1) 사용자가 [운영자 신청] 화면에서 [등록 사찰] 탭을 누르거나, /operators/temples 를 입력합니다.
 * 2) Next.js가 바깥 틀부터 조립합니다.
 *      src/app/layout.tsx (루트) → src/app/(admin)/layout.tsx (사이드바 틀) → 이 파일
 * 3) 이 파일이 임시 데이터 adminTemples(10곳)를 요약 카드와 표에 똑같이 넘겨줍니다.
 *      → 요약 카드 숫자와 표의 줄 수가 항상 맞습니다. (같은 목록을 씀)
 * 4) 탭 줄에는 current="temples" 를 넘겨 [등록 사찰] 탭을 진하게 표시합니다. [운영자 신청]을 누르면 /operators 로 돌아갑니다.
 * 5) 브라우저 탭 제목은 metadata 로 "등록 사찰 | NIRVANA" 가 됩니다.
 *
 * [연결점]
 * - 가져다 쓰는 것:
 *     AdminOperatorTabs (src/features/admin/components/molecules/AdminOperatorTabs.tsx — 탭 줄, #37 파일 3)
 *     AdminTempleSummaryCards (src/features/admin/components/organisms/AdminTempleSummaryCards.tsx — 요약 카드, 파일 4)
 *     AdminTempleSearchBar (src/features/admin/components/molecules/AdminTempleSearchBar.tsx — 검색줄, 파일 5)
 *     AdminTempleTable (src/features/admin/components/organisms/AdminTempleTable.tsx — 등록된 사찰 표, 파일 6)
 *     adminTemples (src/features/admin/data/admin-temples.ts — 임시 사찰 10곳, 파일 2. API 생기면 교체)
 * - 이 파일을 부르는 것: Next.js (주소 /operators/temples)
 * - 짝 페이지: src/app/(admin)/operators/page.tsx ([운영자 신청] 탭, #20) — 같은 제목·탭 줄·여백
 *
 * [Server Component]
 * - 'use client' 가 없습니다. 조립만 하고, 이 화면의 부품들도 모두 서버 부품입니다.
 *   (탭 이동은 Link 가 맡고, [상세]·검색은 아직 모양만이라 브라우저 코드가 필요 없음)
 * - 나중에 API 가 생기면, 이 서버 파일에서 사찰 목록을 받아 와서 넘겨주는 방식으로 바꿉니다. (임시 데이터 자리)
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입 (모양만 쓰므로 import type)
import type { Metadata } from "next";
// 탭 줄 [운영자 신청] [등록 사찰] (molecules — #37 파일 3, 진짜 링크)
import { AdminOperatorTabs } from "@/features/admin/components/molecules/AdminOperatorTabs";
// 요약 카드 4장 (organisms — 파일 4)
import { AdminTempleSummaryCards } from "@/features/admin/components/organisms/AdminTempleSummaryCards";
// 검색줄 (molecules — 파일 5, 모양만)
import { AdminTempleSearchBar } from "@/features/admin/components/molecules/AdminTempleSearchBar";
// 등록된 사찰 표 (organisms — 파일 6)
import { AdminTempleTable } from "@/features/admin/components/organisms/AdminTempleTable";
// ★ 변경 (API 2단계): 등록 사찰 목록 API, 실패 시 임시 10곳
import { adminApiFallbackNotice } from "@/features/admin/api/admin-api-notice";
import { getAdminTemples } from "@/features/admin/api/admin-program-temple-api";
// 임시 사찰 데이터 10곳 (파일 2)
import { adminTemples } from "@/features/admin/data/admin-temples";
// ★ 변경: 주소의 검색 조건 정리 + 목록 거르기 도우미
import { filterTemples, parseTempleSearch } from "@/features/admin/utils/admin-list-search";

// ★ 변경: 이 페이지가 받는 값 — 주소 뒤 검색 조건 (Next.js 16: Promise)
type PageProps = Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

// 브라우저 탭 제목: 루트의 template("%s | NIRVANA") 과 합쳐져 "등록 사찰 | NIRVANA"
// (운영자 신청 탭은 "운영자 및 사찰 관리 | NIRVANA" — 탭 제목만 보고도 어느 탭인지 알 수 있게 다르게 둠)
export const metadata: Metadata = {
  title: "등록 사찰",
};

// export default: page.tsx 의 대표 함수 = 이 주소의 화면
// 이름 AdminOperatorTemplesPage: Admin + 화면 이름(운영자 및 사찰 관리 → 등록 사찰) + Page (팀 이름 규칙)
// ★ 변경: async — searchParams(Promise)를 await 로 꺼내기 위해
export default async function AdminOperatorTemplesPage({ searchParams }: PageProps) {
  // ★ 변경: 주소의 검색 조건 → 정리된 조건 (모르는 값은 "전체")
  const search = parseTempleSearch(await searchParams);
  const listResult = await getAdminTemples();
  const temples = listResult.kind === "ok" ? listResult.data : adminTemples;
  const fallbackNotice = adminApiFallbackNotice(listResult, "등록 사찰");
  // ★ 변경: 조건에 맞는 것만 (조건이 없으면 전체 그대로)
  const rows = filterTemples(temples, search);

  return (
    // main: 본문 영역. p-8: 안쪽 여백 32px (운영자 신청 탭·회원 관리와 같음)
    // flex flex-col gap-6: 제목 → 탭 → 요약 카드 → 검색줄 → 표를 위에서 아래로, 사이 간격 24px
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 — 두 탭이 같은 메뉴라 제목도 같음 (Figma 글자 "운영자 및 사찰 관리") */}
      <h1 className="text-display-30 font-bold text-ink">운영자 및 사찰 관리</h1>

      {/* 탭 줄: current="temples" → [등록 사찰] 이 지금 탭(진한 글자 + 밑줄). [운영자 신청]을 누르면 /operators */}
      <AdminOperatorTabs current="temples" />

      {fallbackNotice ? (
        <p role="status" className="text-label-13 text-muted">
          {fallbackNotice}
        </p>
      ) : null}

      {/* 요약 카드 4장: 전체 사찰 / 운영 중 / 준비 중 / 비활성·폐쇄 */}
      <AdminTempleSummaryCards temples={temples} />

      {/* 검색줄 (★ 변경 2026-12-03: 실제로 거름) */}
      <AdminTempleSearchBar values={search} />

      {/* 등록된 사찰 표. 요약 카드와 같은 목록을 넘겨줌 → 숫자와 줄 수가 맞음 */}
      {/* ★ 변경: 걸러진 목록(rows)만. key: 조건이 바뀌면 새로 그려 고른 줄을 비움 */}
      <AdminTempleTable temples={rows} />
    </main>
  );
}
