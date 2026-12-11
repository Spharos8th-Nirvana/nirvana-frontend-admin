/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/payments/page.tsx
 * 화면: 관리자 결제·환불 (브라우저 주소 /payments)
 *
 * ★ 변경 (2026-12-03, 검색·필터 실제 동작): 주소 뒤 검색 조건(searchParams, 예 ?status=…)을 await 로 꺼내
 *   utils/admin-list-search.ts 의 parsePaymentSearch · filterPayments 로 정리·필터한 목록만 표에 넘기고, 조건은 검색줄 칸에 다시 채웁니다.
 *   Next.js 16 에서 searchParams 는 Promise (page.md "Handling filtering with searchParams"). 요약 카드 등 전체 숫자는 걸러지지 않은 목록 그대로.
 *   API 가 생기면 search 를 API 에 넘기고 filterPayments 만 빼면 됩니다.
 *
 * ★ 변경 (2026-12-10 — 관리자 API 연결 ④-1, 상태 값은 서버 것 그대로 = A안): 서버 거래 목록을 먼저 받습니다.
 *   - 검색 조건을 서버(GET /api/v1/admin/payments)에 넘깁니다. 번호 검색은 서버가 처리하고, 나머지 조건은 받은 목록에도 적용합니다.
 *   - 요약 카드는 서버 목록이면 "불러온 목록(검색 조건 적용, 최대 100건)" 으로 세고, 그 기준을 카드 아래에 적습니다.
 *   - 실패하면(401 · 403 · 그 밖) 예전처럼 임시 거래 8건 + 공용 안내 문장(adminApiFallbackNotice — 다른 화면과 같은 문장).
 *   - 모양이 다른 줄은 api 파일에서 건너뛰고, 건너뛴 수를 안내합니다.
 *
 * ★ 변경 (2026-12-10 — 관리자 API 연결 4-2, Issue #86): 맨 아래 "확인이 필요한 환불" 표 (실패 · 확인 필요 환불의 재확인 · 재시도)
 *   - 거래 목록과 환불 목록을 Promise.all 로 동시에 불러옴 (팀 규칙 06 6.8 — 따로 기다리지 않음)
 *   - 환불 목록을 못 받으면 표 대신 공용 안내 문장 (임시 데이터는 없음 — 실제 돈과 관련된 목록이라 가짜를 보여 주지 않음)
 *
 * ★ 변경 (2026-12-11 — 환불 상세, Issue #106): 주소에 ?refund=<환불 번호> 가 있으면 "환불 상세" 칸을 환불 표 아래에 띄웁니다.
 *   - 표의 [상세] 링크가 이 주소를 만듦 (검색 조건은 그대로 붙여 둠)
 *   - 상세 API 는 기다리지 않고 약속(Promise)째 넘기고, Suspense 가 "불러오는 중" 을 대신 보여 줌 (목록은 먼저 보임)
 *   - [상세 닫기] 는 ?refund= 만 뺀 주소 (검색 조건 유지)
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
// ★ 변경 (#106): 환불 상세만 나중에 채우는 칸 ("불러오는 중" 대신 보여 주기)
import { Suspense } from "react";
// 요약 카드 4장
import { AdminPaymentSummaryCards } from "@/features/admin/components/organisms/AdminPaymentSummaryCards";
// 검색줄 (★ 변경 2026-12-03: 실제로 거름)
import { AdminPaymentSearchBar } from "@/features/admin/components/molecules/AdminPaymentSearchBar";
// 내역 표 + 거래 상세 묶음 (유일한 Client Component)
import { AdminPaymentsTemplate } from "@/features/admin/components/templates/AdminPaymentsTemplate";
// ★ 변경 (④-1): 서버 거래 목록을 받는 서버 전용 함수 + 실패 때 공용 안내 문장
import { getAdminPayments } from "@/features/admin/api/admin-payment-api";
import { adminApiFallbackNotice } from "@/features/admin/api/admin-api-notice";
// ★ 변경 (4-2): 확인이 필요한 환불 목록 (서버 전용) + 그 표 (재확인 · 재시도 — Client Component)
// ★ 변경 (#106): + getAdminRefundDetail (환불 한 건 상세)
import { getAdminRefundDetail, getAdminRefundIssues } from "@/features/admin/api/admin-refund-api";
import { AdminRefundRecoveryTable } from "@/features/admin/components/organisms/AdminRefundRecoveryTable";
// ★ 변경 (#106): 환불 상세 칸 (서버 부품)
import { AdminRefundDetailPanel } from "@/features/admin/components/organisms/AdminRefundDetailPanel";
// 임시 거래 8건 (★ 변경 ④-1: 서버 목록을 못 받았을 때만 씀)
import { adminPayments } from "@/features/admin/data/admin-payments";
// ★ 변경: 주소의 검색 조건 정리 + 목록 거르기 도우미
import { filterPayments, parsePaymentSearch } from "@/features/admin/utils/admin-list-search";
// ★ 변경 (#106): 주소의 값 하나 꺼내기 (?refund=)
import { readParam } from "@/features/admin/utils/admin-search-params";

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
  const params = await searchParams;
  const search = parsePaymentSearch(params);
  // ★ 변경 (#106): 값이 있는 검색 조건만 → [상세] · [상세 닫기] 주소에 그대로 붙여 검색 조건 유지
  const searchQuery = Object.fromEntries(Object.entries(search).filter(([, value]) => value));
  const searchSuffix = new URLSearchParams(searchQuery).toString();
  // ★ 변경 (#106): 고른 환불 번호 (소문자로 맞춤 — 표의 "고른 줄" 표시와 비교용)
  const selectedRefundId = readParam(params, "refund").toLowerCase();
  // ★ 변경 (#106): 기다리지 않고 약속(Promise)째 — 아래 Suspense 안의 상세 칸이 기다림 (번호 모양은 api 파일이 검사)
  const detail = selectedRefundId ? getAdminRefundDetail(selectedRefundId) : null;
  // ★ 변경 (④-1): 서버 거래 목록을 먼저 받음 (검색 조건을 함께 넘김)
  // ★ 변경 (4-2): 거래 목록과 확인이 필요한 환불 목록을 동시에 (Promise.all)
  const [result, refundResult] = await Promise.all([
    getAdminPayments(search),
    getAdminRefundIssues(),
  ]);
  const serverPayments = result.kind === "ok" ? result.data.payments : null;
  // 서버는 화면에 표시하지 않는 예약·거래 UUID로도 검색하므로 번호 조건을 다시 적용하지 않습니다.
  const rows = serverPayments
    ? filterPayments(serverPayments, { ...search, number: "" })
    : filterPayments(adminPayments, search);
  // ★ 변경 (④-1): 요약 카드 기준 — 서버 목록이면 불러온 목록(검색 조건 적용), 아니면 예전처럼 임시 전체
  const cardPayments = serverPayments ? rows : adminPayments;
  // ★ 변경 (④-1): 실패 안내 (공용 함수 — 401 · 403 · 그 밖 문장이 다른 화면과 같음)
  const fallbackNotice = adminApiFallbackNotice(result, "결제·환불");
  // ★ 변경 (④-1): 서버 목록 중 모양이 달라 건너뛴 줄 안내 (없으면 null)
  const skippedNotice =
    result.kind === "ok" && result.data.skipped > 0
      ? `서버 거래 ${result.data.skipped}건은 형식이 달라 표에서 뺐습니다.`
      : null;

  return (
    // 본문: 여백 32px, 위에서 아래로(사이 24px)
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (Figma 글자 "결제·환불") */}
      <h1 className="text-display-30 font-bold text-ink">결제·환불</h1>

      {/* ★ 변경 (④-1): 서버 목록을 못 받았거나 건너뛴 줄이 있을 때만 안내 (다른 화면과 같은 글자 모양) */}
      {fallbackNotice ? (
        <p role="status" className="text-label-13 text-muted">
          {fallbackNotice}
        </p>
      ) : null}
      {skippedNotice ? (
        <p role="status" className="text-label-13 text-muted">
          {skippedNotice}
        </p>
      ) : null}

      {/* 요약 카드 4장 (★ 변경 ④-1: 서버 목록이면 불러온 목록에서, 아니면 임시 데이터에서 셈) */}
      <div className="flex flex-col gap-2">
        <AdminPaymentSummaryCards payments={cardPayments} />
        {serverPayments ? (
          <p className="text-label-12 text-muted">
            요약은 지금 불러온 거래(검색 조건 적용, 최대 100건) 기준입니다.
          </p>
        ) : null}
      </div>

      {/* 검색줄 (★ 변경 2026-12-03: 실제로 거름) */}
      <AdminPaymentSearchBar values={search} />

      {/* 내역 표 + 거래 상세. 같은 목록을 넘겨 카드와 숫자가 맞음 */}
      {/* ★ 변경: 걸러진 목록(rows)만. key: 조건이 바뀌면 새로 그려 고른 줄을 비움 */}
      <AdminPaymentsTemplate key={JSON.stringify(search)} payments={rows} />

      {/* ★ 변경 (4-2): 확인이 필요한 환불 — 받았으면 표, 못 받았으면 공용 안내 (가짜 목록 없음) */}
      {refundResult.kind === "ok" ? (
        <AdminRefundRecoveryTable
          refunds={refundResult.data.refunds}
          selectedRefundId={selectedRefundId}
          searchQuery={searchQuery}
        />
      ) : (
        <p role="status" className="text-label-13 text-muted">
          {adminApiFallbackNotice(refundResult, "확인이 필요한 환불")?.replace(
            " 아래는 임시 목록입니다.",
            "",
          )}
        </p>
      )}
      {/* ★ 변경 (#106): 환불 상세 칸 — key 로 번호가 바뀔 때마다 "불러오는 중" 부터 다시 보여 줌 */}
      {detail && (
        <Suspense
          key={selectedRefundId}
          fallback={
            <p id="refund-detail" role="status" className="scroll-mt-24 text-label-13 text-muted">
              환불 상세를 불러오는 중입니다.
            </p>
          }
        >
          <AdminRefundDetailPanel
            detail={detail}
            closeHref={`/payments${searchSuffix ? `?${searchSuffix}` : ""}#admin-refund-recovery-title`}
          />
        </Suspense>
      )}
    </main>
  );
}
