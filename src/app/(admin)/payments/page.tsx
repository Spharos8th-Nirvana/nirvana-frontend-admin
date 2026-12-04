/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/payments/page.tsx
 * 화면: 관리자 결제·환불 (브라우저 주소 /payments)
 *
 * ★ 변경 (2026-12-03, 검색·필터 실제 동작): 주소 뒤 검색 조건(searchParams, 예 ?status=…)을 await 로 꺼내
 *   utils/admin-list-search.ts 의 parsePaymentSearch · filterPayments 로 정리·필터한 목록만 표에 넘기고, 조건은 검색줄 칸에 다시 채웁니다.
 *   Next.js 16 에서 searchParams 는 Promise (page.md "Handling filtering with searchParams"). 요약 카드 등 전체 숫자는 걸러지지 않은 목록 그대로.
 *   API 가 생기면 search 를 API 에 넘기고 filterPayments 만 빼면 됩니다.
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /payments 에 들어왔을 때 보는 "결제·환불" 페이지입니다.
 * - "조립만" 합니다: 제목 + 요약 카드(AdminPaymentSummaryCards) + 검색줄(AdminPaymentSearchBar)
 *   + 내역 표·거래 상세 묶음(AdminPaymentsTemplate)
 * - 관리자는 결제·환불 현황을 **조회만** 합니다. (Figma 메모 "결제·환불 현황 조회 (중)")
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/payments/page.tsx  →  /payments
 * - 사이드바 "결제·환불" 메뉴 주소와 같습니다. 이 파일이 생기기 전에는 404 였습니다.
 *
 * [작동 순서]
 * 1) 사이드바 "결제·환불" → 루트 틀 → 관리자 틀(사이드바 강조) → 이 파일
 * 2) 임시 거래 8건(adminPayments)을 요약 카드와 묶음 부품에 똑같이 넘김 → 카드 숫자와 표가 항상 맞음
 * 3) 탭 제목 "결제·환불 | NIRVANA"
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminPaymentSummaryCards (organisms), AdminPaymentSearchBar (molecules),
 *   AdminPaymentsTemplate (templates), adminPayments (data — 임시, API 생기면 교체)
 * - 이 파일을 부르는 것: Next.js (주소 /payments)
 * - 본보기: src/app/(admin)/operators/temples/page.tsx (#37 — 요약 카드 + 검색줄 + 표)
 *
 * [Server Component]
 * - 'use client' 없음. 클릭 반응은 AdminPaymentsTemplate 안에서만.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 요약 카드 4장
import { AdminPaymentSummaryCards } from "@/features/admin/components/organisms/AdminPaymentSummaryCards";
// 검색줄 (★ 변경 2026-12-03: 실제로 거름)
import { AdminPaymentSearchBar } from "@/features/admin/components/molecules/AdminPaymentSearchBar";
// 내역 표 + 거래 상세 묶음 (유일한 Client Component)
import { AdminPaymentsTemplate } from "@/features/admin/components/templates/AdminPaymentsTemplate";
// 임시 거래 8건
import { adminPayments } from "@/features/admin/data/admin-payments";
// ★ 변경: 주소의 검색 조건 정리 + 목록 거르기 도우미
import { filterPayments, parsePaymentSearch } from "@/features/admin/utils/admin-list-search";

// ★ 변경: 이 페이지가 받는 값 — 주소 뒤 검색 조건 (Next.js 16: Promise)
type PageProps = Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

// 탭 제목: "결제·환불 | NIRVANA"
export const metadata: Metadata = {
  title: "결제·환불",
};

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page
// ★ 변경: async — searchParams(Promise)를 await 로 꺼내기 위해
export default async function AdminPaymentsPage({ searchParams }: PageProps) {
  // ★ 변경: 주소의 검색 조건 → 정리된 조건 (모르는 값은 "전체")
  const search = parsePaymentSearch(await searchParams);
  // ★ 변경: 조건에 맞는 것만 (조건이 없으면 전체 그대로)
  const rows = filterPayments(adminPayments, search);

  return (
    // 본문: 여백 32px, 위에서 아래로(사이 24px)
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (Figma 글자 "결제·환불") */}
      <h1 className="text-display-30 font-bold text-ink">결제·환불</h1>

      {/* 요약 카드 4장 (임시 데이터에서 셈) */}
      <AdminPaymentSummaryCards payments={adminPayments} />

      {/* 검색줄 (★ 변경 2026-12-03: 실제로 거름) */}
      <AdminPaymentSearchBar values={search} />

      {/* 내역 표 + 거래 상세. 같은 목록을 넘겨 카드와 숫자가 맞음 */}
      {/* ★ 변경: 걸러진 목록(rows)만. key: 조건이 바뀌면 새로 그려 고른 줄을 비움 */}
      <AdminPaymentsTemplate key={JSON.stringify(search)} payments={rows} />
    </main>
  );
}
