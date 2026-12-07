/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/reports/page.tsx
 * 화면: 관리자 신고 관리 (브라우저 주소 /reports)
 *
 * ★ 변경 (2026-12-03, 검색·필터 실제 동작): 주소 뒤 검색 조건(searchParams, 예 ?status=…)을 await 로 꺼내
 *   utils/admin-list-search.ts 의 parseReportSearch · filterReportTargets 로 정리·필터한 목록만 표에 넘기고, 조건은 검색줄 칸에 다시 채웁니다.
 *   Next.js 16 에서 searchParams 는 Promise (page.md "Handling filtering with searchParams"). 요약 카드 등 전체 숫자는 걸러지지 않은 목록 그대로.
 *   API 가 생기면 search 를 API 에 넘기고 filterReportTargets 만 빼면 됩니다.
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /reports 에 들어왔을 때 보는 "신고 관리" 페이지입니다.
 * - "조립만" 합니다: 제목 + 검색줄 + 묶음 부품(대상별 표 · 신고 내역) + 최근 신고 표(묶음 부품의 children) + 규칙 안내
 * - 승인 과정이 없습니다: 누적 신고가 기준을 넘으면 자동 숨김, 관리자는 조회만 (Figma 메모)
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/reports/page.tsx  →  /reports
 * - 사이드바 "신고 관리" 메뉴 주소와 같습니다. 이 파일이 생기기 전에는 404 였습니다.
 *
 * [작동 순서]
 * 1) 사이드바 "신고 관리" → 루트 틀 → 관리자 틀(사이드바 강조) → 이 파일
 * 2) 임시 대상 6개와 숨김 기준을 묶음 부품에, 같은 대상 목록을 최근 신고 표에 넘김
 * 3) 탭 제목 "신고 관리 | NIRVANA"
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminReportSearchBar (molecules), AdminReportsTemplate (templates), AdminRecentReportTable (organisms),
 *   adminReportTargets · adminReportThresholds (data — 임시, API 생기면 교체)
 * - 이 파일을 부르는 것: Next.js (주소 /reports)
 * - 본보기: src/app/(admin)/payments/page.tsx (#44)
 *
 * [Server Component]
 * - 'use client' 없음. 클릭 반응은 AdminReportsTemplate 안에서만.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 검색줄 (★ 변경 2026-12-03: 실제로 거름)
import { AdminReportSearchBar } from "@/features/admin/components/molecules/AdminReportSearchBar";
// 대상별 표 + 신고 내역 묶음 (유일한 Client Component)
import { AdminReportsTemplate } from "@/features/admin/components/templates/AdminReportsTemplate";
// 최근 접수·처리된 신고 표 (서버 부품)
import { AdminRecentReportTable } from "@/features/admin/components/organisms/AdminRecentReportTable";
// 임시 데이터: 신고된 대상 6개, 유형별 숨김 기준
import { adminReportTargets, adminReportThresholds } from "@/features/admin/data/admin-reports";
// ★ 변경: 주소의 검색 조건 정리 + 목록 거르기 도우미
import { filterReportTargets, parseReportSearch } from "@/features/admin/utils/admin-list-search";

// ★ 변경: 이 페이지가 받는 값 — 주소 뒤 검색 조건 (Next.js 16: Promise)
type PageProps = Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

// 탭 제목: "신고 관리 | NIRVANA"
export const metadata: Metadata = {
  title: "신고 관리",
};

// ★ 변경 (2026-12-07 — 화면 메모 정리): 개발 · 검토용 메모(DB 표 이름 · Figma · 팀 확인 · 임시 상태)를 화면에서 빼고,
//   관리자에게 필요한 안내만 짧게 남김. 뺀 메모는 아래 주석에 그대로 보관 (화면에는 안 보임)
// 아래 규칙 안내 (관리자용)
const ruleNotes = [
  "대상별 신고 수가 숨김 기준(정책 관리)에 닿으면 자동으로 숨겨집니다.",
  "신고 유형 6가지: 스팸·광고 / 욕설·비방 / 음란·선정적 내용 / 개인정보 노출 / 허위 정보 / 기타(직접 입력 사유 표시)",
  "신고 당시 내용은 작성자가 고치거나 지워도 그대로 남습니다.",
];
// [화면에서 뺀 개발 메모 — 보관]
// - "승인 과정 없음" (Figma 회색 메모)
// - 신고 당시 내용 = 스냅샷. "전체 내용은 원문 보기로 확인" — [원문 보기] 버튼이 아직 꺼져 있어 뺌

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page
// ★ 변경: async — searchParams(Promise)를 await 로 꺼내기 위해
export default async function AdminReportsPage({ searchParams }: PageProps) {
  // ★ 변경: 주소의 검색 조건 → 정리된 조건 (모르는 값은 "전체")
  const search = parseReportSearch(await searchParams);
  // ★ 변경: 조건에 맞는 것만 (조건이 없으면 전체 그대로)
  const rows = filterReportTargets(adminReportTargets, search);

  return (
    // 본문: 여백 32px, 위에서 아래로(사이 24px)
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (Figma 글자 "신고 관리") */}
      <h1 className="text-display-30 font-bold text-ink">신고 관리</h1>

      {/* 검색줄 (★ 변경 2026-12-03: 실제로 거름) */}
      <AdminReportSearchBar values={search} />

      {/* 대상별 표 + 신고 내역. 최근 신고 표는 children 으로 왼쪽 아래에 */}
      {/* ★ 변경: 걸러진 목록(rows)만. key: 조건이 바뀌면 새로 그려 고른 줄을 비움 */}
      <AdminReportsTemplate
        key={JSON.stringify(search)}
        targets={rows}
        thresholds={adminReportThresholds}
      >
        <AdminRecentReportTable targets={adminReportTargets} />
      </AdminReportsTemplate>

      {/* 규칙 안내 (관리자용) */}
      <ul className="flex flex-col gap-1 text-label-12 text-muted">
        {ruleNotes.map((note) => (
          <li key={note}>· {note}</li>
        ))}
      </ul>
    </main>
  );
}
