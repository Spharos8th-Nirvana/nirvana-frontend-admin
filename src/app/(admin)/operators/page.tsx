/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/operators/page.tsx
 * 화면: 관리자 운영자 및 사찰 관리 (브라우저 주소 /operators) — [운영자 신청] 탭
 *
 * ★ 변경 (2026-12-03, 검색·필터 실제 동작): 주소 뒤 검색 조건(searchParams, 예 ?status=…)을 await 로 꺼내
 *   utils/admin-list-search.ts 의 parseApplicationSearch · filterApplications 로 정리·필터한 목록만 표에 넘기고, 조건은 검색줄 칸에 다시 채웁니다.
 *   Next.js 16 에서 searchParams 는 Promise (page.md "Handling filtering with searchParams"). 요약 카드 등 전체 숫자는 걸러지지 않은 목록 그대로.
 *   API 가 생기면 search 를 API 에 넘기고 filterApplications 만 빼면 됩니다.
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /operators 에 들어왔을 때 보는 "운영자 및 사찰 관리" 페이지입니다.
 * - 팀 규칙대로 이 파일은 "조립만" 합니다. (admin README 규칙 3)
 *     제목 + 탭 줄(AdminOperatorTabs) + 검색줄(AdminOperatorApplicationSearchBar)
 *     + 신청 표·검토 칸 묶음(AdminOperatorsTemplate) 을 위에서 아래로 차례로 놓습니다.
 * - 이번 Issue #20 에서는 [운영자 신청] 탭 내용만 있습니다. [등록 사찰] 탭은 다음 Issue 에서 만듭니다.
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/operators/page.tsx  →  /operators
 *     (괄호 폴더 (admin) 는 주소에 나오지 않음, 폴더 이름 operators 가 주소가 됨)
 * - 이 주소는 사이드바 "운영자 및 사찰 관리" 메뉴의 주소와 같습니다. (AdminSidebar.tsx 61줄, #15 에서 정함)
 *   → 이 파일이 생기기 전에는 그 메뉴를 누르면 "페이지 없음(404)"이 나왔고, 이제는 이 화면이 나옵니다.
 *
 * [작동 순서]
 * 1) 사용자가 사이드바에서 "운영자 및 사찰 관리"를 누르거나 /operators 를 입력합니다.
 * 2) Next.js가 바깥 틀부터 조립합니다.
 *      src/app/layout.tsx (루트) → src/app/(admin)/layout.tsx (사이드바 틀) → 이 파일
 * 3) 사이드바의 AdminSidebarLink 가 지금 주소(/operators)를 보고 "운영자 및 사찰 관리" 메뉴를 강조합니다. (#15)
 * 4) 이 파일이 신청 목록(API, 실패하면 임시 6건)을 AdminOperatorsTemplate 에 넘겨줍니다.
 *      → 묶음 부품이 신청 표와 검토 칸을 나란히 그립니다.
 *    ★ 변경 (2026-12-11, #96): "지금 고른 신청"은 주소 ?application=<번호> 에 담기고, 이 파일이 그 번호로
 *      입점 신청 단건 조회(GET /api/v1/admin/temples/approval-requests/{번호})를 해서 검토 칸에 넘깁니다.
 * 5) 브라우저 탭 제목은 metadata 로 "운영자 및 사찰 관리 | NIRVANA" 가 됩니다.
 *
 * [연결점]
 * - 가져다 쓰는 것:
 *     AdminOperatorTabs (src/features/admin/components/molecules/AdminOperatorTabs.tsx — 탭 줄, 파일 3)
 *       ★ 변경 (Issue #37): current="applications" 를 넘겨 이 페이지가 [운영자 신청] 탭임을 알려 줌
 *     AdminOperatorApplicationSearchBar (src/features/admin/components/molecules/AdminOperatorApplicationSearchBar.tsx — 검색줄, 파일 4)
 *     AdminOperatorsTemplate (src/features/admin/components/templates/AdminOperatorsTemplate.tsx — 표 + 검토 칸, 파일 7)
 *     adminOperatorApplications (src/features/admin/data/admin-operator-applications.ts — 임시 신청 6건, 파일 2. API 생기면 교체)
 * - 이 파일을 부르는 것: Next.js (주소 /operators)
 * - 본보기: src/app/(admin)/members/page.tsx (회원 관리, 같은 제목 모양·여백)
 *
 * [Server Component]
 * - 'use client' 가 없습니다. 조립만 하고 클릭 동작이 없기 때문입니다.
 * - 클릭에 반응하는 부분(신청 고르기)은 AdminOperatorsTemplate 안에서만 브라우저로 동작합니다.
 * - 나중에 API 가 생기면, 이 서버 파일에서 신청 목록을 받아 와서 넘겨주는 방식으로 바꿉니다. (임시 데이터 자리)
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입 (모양만 쓰므로 import type)
import type { Metadata } from "next";
// 탭 줄 [운영자 신청] [등록 사찰] (molecules — 파일 3)
import { AdminOperatorTabs } from "@/features/admin/components/molecules/AdminOperatorTabs";
// 검색줄 (molecules — 파일 4, 모양만)
import { AdminOperatorApplicationSearchBar } from "@/features/admin/components/molecules/AdminOperatorApplicationSearchBar";
// 신청 표 + 입점 신청 검토 칸 묶음 (templates — 파일 7. ★ 변경 #96: 이제 Server Component, 검토 칸만 Client)
import { AdminOperatorsTemplate } from "@/features/admin/components/templates/AdminOperatorsTemplate";
// ★ 변경 (API 2단계): 입점 신청 목록 API, 실패 시 임시 6건
import {
  adminApiDetailNotice,
  adminApiFallbackNotice,
} from "@/features/admin/api/admin-api-notice";
// ★ 변경 (#115): 증빙 서류 파일 정보
import { getApplicationDocuments } from "@/features/admin/api/admin-media-api";
import {
  getAdminTempleApprovalRequest,
  getAdminTempleApprovalRequests,
} from "@/features/admin/api/admin-program-temple-api";
// 임시 입점 신청 데이터 6건 (파일 2)
import { adminOperatorApplications } from "@/features/admin/data/admin-operator-applications";
// ★ 변경: 주소의 검색 조건 정리 + 목록 거르기 도우미
import {
  filterApplications,
  parseApplicationSearch,
  parseListPage,
} from "@/features/admin/utils/admin-list-search";
import { readParam } from "@/features/admin/utils/admin-search-params";

// ★ 변경: 이 페이지가 받는 값 — 주소 뒤 검색 조건 (Next.js 16: Promise)
type PageProps = Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

// 브라우저 탭 제목: 루트의 template("%s | NIRVANA") 과 합쳐져 "운영자 및 사찰 관리 | NIRVANA"
export const metadata: Metadata = {
  title: "운영자 및 사찰 관리",
};

// export default: page.tsx 의 대표 함수 = 이 주소의 화면
// 이름 AdminOperatorsPage: Admin + 화면 이름 + Page (팀 이름 규칙, 회원 관리 AdminMembersPage 와 같은 방식)
// ★ 변경: async — searchParams(Promise)를 await 로 꺼내기 위해
export default async function AdminOperatorsPage({ searchParams }: PageProps) {
  // ★ 변경: 주소의 검색 조건 → 정리된 조건 (모르는 값은 "전체")
  const params = await searchParams;
  const search = parseApplicationSearch(params);
  // ★ 변경 (2026-12-11, #96): 주소 ?application=<번호> = [검토]로 고른 신청 (없으면 빈 글자)
  const requestedId = readParam(params, "application");
  const listResult = await getAdminTempleApprovalRequests();
  const applications = listResult.kind === "ok" ? listResult.data : adminOperatorApplications;
  const fallbackNotice = adminApiFallbackNotice(listResult, "운영자 입점 신청");
  // ★ 변경: 조건에 맞는 것만 (조건이 없으면 전체 그대로)
  const rows = filterApplications(applications, search);
  // ★ 변경 (#96): 고른 신청이 지금 보이는 목록에 있을 때만 고른 것으로 (검색으로 빠진 신청은 안 고름)
  const selectedRow = rows.find((row) => row.id === requestedId) ?? null;
  // ★ 변경 (#96): 서버 목록일 때만 단건 조회 API 로 최신 값을 다시 받음 (임시 목록이면 조회 안 함 → null)
  const detail =
    listResult.kind === "ok" && selectedRow
      ? await getAdminTempleApprovalRequest(selectedRow.id)
      : null;
  // 단건 조회 성공 → 그 값 / 실패 → null(안내만) / 조회 안 함(임시 목록) → 목록의 줄 그대로
  const detailApplication = detail ? (detail.kind === "ok" ? detail.data : null) : selectedRow;
  // ★ 변경 (#115): 서버에서 받은 신청이면 증빙 서류마다 파일 정보(이름 · 형식 · 크기)를 붙여 검토 칸에 넘김
  const selectedApplication =
    detail?.kind === "ok" && detailApplication?.fileUuids
      ? {
          ...detailApplication,
          documents: await getApplicationDocuments(detailApplication.fileUuids),
        }
      : detailApplication;
  // ★ 변경 (#96): [검토] 링크에 붙일 검색 조건 (빈 값은 빼서 주소를 짧게)
  const searchQuery = Object.fromEntries(
    Object.entries(search).filter(([, value]) => value !== ""),
  );
  // ★ 추가 (#122): 걸러진 목록을 한 쪽(size 건)씩 잘라 보여 줌. 없는 쪽 번호면 마지막 쪽으로
  const listPage = parseListPage(params);
  const pageCount = Math.max(1, Math.ceil(rows.length / listPage.size));
  const page = Math.min(listPage.page, pageCount - 1);
  const pageRows = rows.slice(page * listPage.size, (page + 1) * listPage.size);

  return (
    // main: 본문 영역. p-8: 안쪽 여백 32px (대시보드·회원 관리와 같음)
    // flex flex-col gap-6: 제목 → 탭 → 검색줄 → 표·검토 칸을 위에서 아래로, 사이 간격 24px
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (회원 관리와 같은 크기·굵기·색, Figma 글자 "운영자 및 사찰 관리") */}
      <h1 className="text-display-30 font-bold text-ink">운영자 및 사찰 관리</h1>

      {/* ★ 변경 (Issue #37): 탭 줄이 진짜 링크가 되어, "지금 탭"을 페이지가 알려 줍니다 */}
      {/* current="applications": 이 페이지는 [운영자 신청] 탭 → 진한 글자 + 밑줄. [등록 사찰]을 누르면 /operators/temples 로 이동 */}
      <AdminOperatorTabs current="applications" />

      {fallbackNotice ? (
        <p role="status" className="text-label-13 text-muted">
          {fallbackNotice}
        </p>
      ) : null}

      {/* 검색줄 (★ 변경 2026-12-03: 실제로 거름) */}
      <AdminOperatorApplicationSearchBar values={search} />

      {/* 신청 표 + 입점 신청 검토 칸 묶음. applications 라는 이름으로 임시 데이터 6건을 넘겨줌 */}
      {/* ★ 변경: 걸러진 목록(rows)만 */}
      {/* ★ 변경 (2026-12-11, #96): 고른 신청 · 단건 조회 안내 · 검색 조건을 주소에서 받아 넘김 */}
      {/*   예전 key={검색 조건}(조건이 바뀌면 고른 줄을 비움)은 뺌 — 이제 고른 신청이 주소에 있어서 필요 없음 */}
      {/*   detailNotice: 단건 조회 실패 이유 안내 (#89 adminApiDetailNotice — 404 면 "…항목을 찾을 수 없습니다.") */}
      <AdminOperatorsTemplate
        applications={pageRows}
        totalCount={rows.length}
        page={page}
        pageCount={pageCount}
        pageSize={listPage.size}
        selectedId={selectedRow?.id ?? null}
        selectedApplication={selectedApplication}
        detailNotice={detail && adminApiDetailNotice(detail, "입점 신청 상세")}
        searchQuery={searchQuery}
        apiConnected={listResult.kind === "ok"}
      />
    </main>
  );
}
