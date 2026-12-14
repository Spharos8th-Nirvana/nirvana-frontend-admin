/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/page.tsx
 * 화면: 관리자 대시보드 (브라우저 주소 /)
 * ─────────────────────────────────────────────────────────────
 *
 * ★ 변경 (2026-12-01, 대시보드 내용): #15 에서 만든 "제목만 있는 빈 틀"에 Figma 2 내용을 채웠습니다.
 *   - 바뀐 곳: 설명 블록, import 줄, ruleNotes, 화면(main 안) — 탭 제목(metadata)과 함수 이름은 그대로
 *
 * [이 파일은 무엇인가]
 * - 관리자가 / 에 들어왔을 때 가장 먼저 보는 "대시보드" 페이지입니다. (Figma "2. 대시보드 · 서비스 운영 현황")
 * - "조립만" 합니다: 제목 + 요약 카드 5장 + 예약·결제 추이 + 처리 대기 + 사찰 운영자 신청 + 최근 자동 숨김
 *   + 최근 예약 + 아래 규칙 안내  ★ 변경
 * - 숫자와 목록은 **다른 관리자 화면의 임시 데이터**를 세거나 앞에서 잘라 씁니다. (data/admin-dashboard.ts)  ★ 변경
 * - ★ 변경 (2026-12-14, #111): "사찰 운영자 신청" 카드만 관리자 API(입점 신청 목록)에서 받은 실제 신청을 보여 줍니다.
 *   [검토]를 누르면 그 신청의 검토 칸(/operators?application=번호)으로 바로 갑니다.
 *   서버에서 못 받으면 다른 화면과 같은 공용 안내 + 임시 목록 (이때 [검토]는 /operators 첫 화면)
 *
 * [주소가 정해지는 원리 — Next.js App Router 폴더 규칙]
 * - Next.js는 src/app 아래 "폴더 이름"을 그대로 주소로 씁니다.
 *     src/app/(admin)/page.tsx  →  주소 /
 * - 괄호로 감싼 폴더 (admin) 는 "묶음 폴더"라서 주소에 나오지 않습니다.
 * - 폴더 안의 page.tsx 라는 이름의 파일만 "페이지"로 인정됩니다.
 *
 * [화면 배치]  ★ 변경
 * - 맨 위: 요약 카드 5장 (전체 너비)
 * - 가운데: 넓은 화면(xl, 1280px~)에서 왼쪽(예약·결제 추이 + 사찰 운영자 신청) · 오른쪽 360px(처리 대기 + 최근 자동 숨김)
 *   좁으면 위아래로 쌓임. 다른 관리자 화면과 같은 grid-cols-[minmax(0,1fr)_360px] 방식
 * - 맨 아래: 최근 예약 (전체 너비)
 *
 * [작동 순서]
 * 1) 사용자가 / 에 들어옴 (사이드바 "대시보드" 또는 로고)
 * 2) 루트 틀 → 관리자 틀(사이드바 강조) → 이 파일
 * 3) data/admin-dashboard.ts 가 센 숫자, 다른 화면 임시 데이터를 부품에 넘김  ★ 변경
 * 4) 탭 제목 "대시보드 | NIRVANA" (아래 metadata + 루트 template "%s | NIRVANA")
 *
 * [연결점]  ★ 변경
 * - 가져다 쓰는 것: organisms 의 AdminDashboard* 부품 6개,
 *   data/admin-dashboard.ts (카드·처리 대기·최근 숨김), data/admin-operator-applications.ts, data/admin-bookings.ts
 * - 이 파일을 부르는 것: Next.js (주소 /)
 * - [보기]·[검토]·아래 링크가 가는 곳: /operators, /payments, /reports, /bookings
 *
 * [Server Component]
 * - 맨 위에 'use client' 가 없으므로 서버에서만 실행되는 Server Component 입니다.
 * - 대시보드에는 기억해야 할 클릭 동작이 없어 묶음 부품(template)도 'use client' 도 쓰지 않습니다.  ★ 변경
 *   (기간 버튼은 7일만 켜져 있고 30일·90일은 누를 수 없음 — 집계 API 가 없음. 이동은 Link)  ★ 변경 (2026-12-06, 옛 #77 품질 정리 옮김)
 * ─────────────────────────────────────────────────────────────
 */

// "next" 패키지에서 Metadata 라는 "모양(타입)"만 가져옵니다. (탭 제목 설정용)
import type { Metadata } from "next";
// ★ 변경: 대시보드 부품 6개 (모두 Server Component)
import { AdminDashboardStatCards } from "@/features/admin/components/organisms/AdminDashboardStatCards";
import { AdminDashboardTrendPanel } from "@/features/admin/components/organisms/AdminDashboardTrendPanel";
import { AdminDashboardPendingPanel } from "@/features/admin/components/organisms/AdminDashboardPendingPanel";
import { AdminDashboardApplicationTable } from "@/features/admin/components/organisms/AdminDashboardApplicationTable";
import { AdminDashboardHiddenPanel } from "@/features/admin/components/organisms/AdminDashboardHiddenPanel";
import { AdminDashboardBookingTable } from "@/features/admin/components/organisms/AdminDashboardBookingTable";
// ★ 변경: 센 숫자·처리 대기·최근 7일 숨김 (다른 화면 임시 데이터를 셈)
import {
  adminDashboardPendingItems,
  adminDashboardRecentHidden,
  adminDashboardStats,
} from "@/features/admin/data/admin-dashboard";
// ★ 변경: 운영자 신청(#20)·예약(#41) 임시 데이터 — 앞에서 몇 개만 보여 줌
//   ★ 변경 (#111): 운영자 신청 임시 데이터는 서버에서 못 받았을 때만 씀
import { adminOperatorApplications } from "@/features/admin/data/admin-operator-applications";
// ★ 변경 (#111): 입점 신청 목록 관리자 API (운영자 및 사찰 관리 화면과 같은 함수) + 실패 안내 공용 문장
import { getAdminTempleApprovalRequests } from "@/features/admin/api/admin-program-temple-api";
import { adminApiFallbackNotice } from "@/features/admin/api/admin-api-notice";
import { adminBookings } from "@/features/admin/data/admin-bookings";

// 탭 제목. 루트 레이아웃의 template("%s | NIRVANA")과 합쳐져 "대시보드 | NIRVANA"로 보입니다.
export const metadata: Metadata = {
  title: "대시보드",
};

// ★ 변경 (2026-12-07 — 화면 메모 정리): 아래 규칙 안내 4줄은 모두 개발 · 검토용 메모(Figma · DB · 팀 확인 · 임시 데이터)라
//   화면에서 뺌. 관리자에게 필요한 "처리는 운영자 및 사찰 관리 화면에서" 는 위 표의 "전체 보기" 링크와 겹침.
// [화면에서 뺀 개발 메모 — 보관]
// - 서비스 운영 현황 조회 (중): 전체 회원 · 사찰 · 프로그램 · 예약 · 결제 현황. 숫자는 다른 관리자 화면의 임시 데이터를 센 값 (Figma 메모)
// - 사찰 운영자 신청: 등록번호를 API 로 확인한 결과를 보고 관리자가 검토 후 최종 승인. 처리는 운영자 및 사찰 관리 화면에서 (Figma 메모 · 손글씨)
// - 조회에 쓸 API 와 확인 결과 값 목록은 팀 확인 필요 (Figma 메모). 지금 확인 결과는 DB 값 2가지(조회 실패 · 고유번호 미지원)만 씀
// - Figma '전일 대비' 와 추이 차트는 날짜별 기록 · 집계 API 가 없어 비워 둠. '답변 대기 QnA' 는 DB 에 QnA 표가 없어 뺌 — 팀 확인 필요

// export default: 이 파일의 대표 함수. Next.js는 page.tsx 의 대표 함수를 화면으로 그립니다.
// 함수 이름 AdminDashboardPage: 팀 규칙대로 Admin + 화면 이름 + Page
// ★ 변경 (#111): async — 운영자 신청 목록을 서버에서 기다려 받음
export default async function AdminDashboardPage() {
  // ★ 변경 (#111): 실제 입점 신청 목록. 실패하면 임시 목록 + 안내
  const applicationResult = await getAdminTempleApprovalRequests();
  const applicationsConnected = applicationResult.kind === "ok";
  const applications = applicationsConnected ? applicationResult.data : adminOperatorApplications;
  const applicationNotice = adminApiFallbackNotice(applicationResult, "운영자 입점 신청");
  return (
    // ★ 변경: 본문 여백 32px, 위에서 아래로(사이 24px) — 다른 관리자 화면과 같음
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지에서 가장 큰 제목 (한 페이지에 하나). text-display-30 = 팀이 정한 30px 제목 */}
      <h1 className="text-display-30 font-bold text-ink">대시보드</h1>

      {/* ★ 변경: 요약 카드 5장 */}
      <AdminDashboardStatCards stats={adminDashboardStats} />

      {/* ★ 변경: 가운데 두 줄 배치 — 넓으면 왼쪽(남는 너비) · 오른쪽 360px, 좁으면 위아래 */}
      {/* minmax(0,1fr): 왼쪽 표가 길어도 칸이 밀려 넘치지 않게 (다른 관리자 화면과 같음) */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* 왼쪽: 추이 + 운영자 신청 */}
        <div className="flex min-w-0 flex-col gap-6">
          <AdminDashboardTrendPanel />
          {/* ★ 변경 (#111): 실제 신청 · 서버 목록인지(링크를 그 신청으로) · 실패 안내 */}
          <AdminDashboardApplicationTable
            applications={applications}
            apiConnected={applicationsConnected}
            notice={applicationNotice}
          />
        </div>
        {/* 오른쪽: 처리 대기 + 최근 자동 숨김 */}
        <div className="flex min-w-0 flex-col gap-6">
          <AdminDashboardPendingPanel items={adminDashboardPendingItems} />
          <AdminDashboardHiddenPanel targets={adminDashboardRecentHidden} />
        </div>
      </div>

      {/* ★ 변경: 최근 예약 (전체 너비) */}
      <AdminDashboardBookingTable bookings={adminBookings} />

      {/* ★ 변경 (2026-12-07 — 화면 메모 정리): 규칙 안내 목록은 남길 관리자용 문장이 없어 목록째 뺌 (내용은 파일 위쪽 주석에 보관) */}
    </main>
  );
}
