/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/bookings/page.tsx
 * 화면: 관리자 예약 관리 (브라우저 주소 /bookings)
 *
 * ★ 변경 (2026-12-03, 검색·필터 실제 동작): 주소 뒤 검색 조건(searchParams, 예 ?status=…)을 await 로 꺼내
 *   utils/admin-list-search.ts 의 parseBookingSearch · filterBookings 로 정리·필터한 목록만 표에 넘기고, 조건은 검색줄 칸에 다시 채웁니다.
 *   Next.js 16 에서 searchParams 는 Promise (page.md "Handling filtering with searchParams"). 요약 카드 등 전체 숫자는 걸러지지 않은 목록 그대로.
 *   API 가 생기면 search 를 API 에 넘기고 filterBookings 만 빼면 됩니다.
 *
 * ★ 변경 (2026-12-10, Issue #80 — 관리자 API 연결 4단계): 서버 예약 목록을 먼저 받습니다.
 *   - 검색 조건을 서버(GET /api/v1/admin/bookings)에 넘기고, 받은 목록에도 같은 조건을 한 번 더 적용합니다.
 *     (서버가 어떤 조건을 무시해도 화면 결과가 검색줄과 어긋나지 않게)
 *   - 서버가 실패하면(401 로그인 만료 · 403 권한 없음 · 그 밖) 예전처럼 임시 예약 10건 + 안내 문장을 보여 줍니다.
 *   - 모양이 다른 줄은 api 파일에서 건너뛰고, 건너뛴 수를 안내합니다.
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /bookings 에 들어왔을 때 보는 "예약 관리" 페이지입니다.
 * - 팀 규칙대로 "조립만" 합니다: 제목 + 검색줄(AdminBookingSearchBar) + 전체 예약 표(AdminBookingTable)
 * - 관리자는 예약을 **조회만** 합니다. (Figma 메모: 승인 단계 없음, 결제 성공 시 바로 확정, 기한 초과 시 자동 취소)
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/bookings/page.tsx  →  /bookings
 * - 사이드바 "예약 관리" 메뉴 주소와 같습니다. 이 파일이 생기기 전에는 그 메뉴가 404 였습니다.
 *
 * [작동 순서]
 * 1) 사이드바 "예약 관리"를 누르거나 /bookings 를 입력합니다.
 * 2) 루트 틀 → 관리자 틀(사이드바) → 이 파일 순서로 조립되고, 사이드바가 "예약 관리"를 강조합니다.
 * 3) ★ 변경 (#80): 서버 예약 목록을 받아 표에 넘깁니다. 못 받으면 임시 예약 10건(adminBookings) + 안내 문장.
 * 4) 탭 제목은 "예약 관리 | NIRVANA" 입니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminBookingSearchBar (molecules), AdminBookingTable (organisms), getAdminBookings (api — ★ 변경 #80),
 *   adminBookings (data — ★ 변경 #80: 서버 목록을 못 받았을 때만)
 * - 이 파일을 부르는 것: Next.js (주소 /bookings)
 * - 본보기: src/app/(admin)/operators/temples/page.tsx (#37, 조회만 하는 서버 화면)
 *
 * [Server Component]
 * - 'use client' 없음. 이 화면은 고르기·클릭 반응이 없어서 모든 부품이 서버 부품입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 검색줄 (★ 변경 2026-12-03: 실제로 거름)
import { AdminBookingSearchBar } from "@/features/admin/components/molecules/AdminBookingSearchBar";
// 전체 예약 표
import { AdminBookingTable } from "@/features/admin/components/organisms/AdminBookingTable";
// ★ 변경 (#80): 서버 예약 목록을 받는 서버 전용 함수
import { getAdminBookings } from "@/features/admin/api/admin-booking-api";
// 임시 예약 데이터 10건 (★ 변경 #80: 서버 목록을 못 받았을 때만 씀)
import { adminBookings } from "@/features/admin/data/admin-bookings";
// ★ 변경: 주소의 검색 조건 정리 + 목록 거르기 도우미
import { filterBookings, parseBookingSearch } from "@/features/admin/utils/admin-list-search";

// ★ 변경: 이 페이지가 받는 값 — 주소 뒤 검색 조건 (Next.js 16: Promise)
type PageProps = Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

// 브라우저 탭 제목: "예약 관리 | NIRVANA"
export const metadata: Metadata = {
  title: "예약 관리",
};

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page
// ★ 변경: async — searchParams(Promise)를 await 로 꺼내기 위해
export default async function AdminBookingsPage({ searchParams }: PageProps) {
  // ★ 변경: 주소의 검색 조건 → 정리된 조건 (모르는 값은 "전체")
  const search = parseBookingSearch(await searchParams);
  // ★ 변경 (#80): 서버 예약 목록을 먼저 받음 (검색 조건을 함께 넘김)
  const result = await getAdminBookings(search);
  // ★ 변경 (#80): 받았으면 서버 목록, 못 받았으면 임시 10건 — 둘 다 같은 조건으로 한 번 더 거름
  const source = result.kind === "ok" ? result.data.bookings : adminBookings;
  // ★ 변경: 조건에 맞는 것만 (조건이 없으면 전체 그대로)
  const rows = filterBookings(source, search);
  // ★ 변경 (#80): 서버 목록을 못 받았을 때 안내 — 401 · 403 · 그 밖을 나눔 (커뮤니티 화면 #24 · PR #65 리뷰와 같은 문장 방식)
  const fallbackNotice =
    result.kind === "ok"
      ? null
      : result.kind === "unauthorized"
        ? "로그인이 만료되어 서버 예약 목록을 불러오지 못했습니다. 다시 로그인해 주세요. 아래는 임시 목록입니다."
        : // 403 = 관리자 권한 부족. 다시 로그인해도 풀리지 않으므로 로그인 안내를 하지 않음
          result.kind === "forbidden"
          ? "이 계정에는 예약 목록을 조회할 권한이 없어 서버에서 불러오지 못했습니다. 아래는 임시 목록입니다."
          : "서버 예약 목록을 불러오지 못했습니다. 아래는 임시 목록입니다.";
  // ★ 변경 (#80): 서버 목록 중 모양이 달라 건너뛴 줄이 있으면 몇 줄인지 알림 (없으면 null)
  const skippedNotice =
    result.kind === "ok" && result.data.skipped > 0
      ? `서버 예약 ${result.data.skipped}건은 형식이 달라 표에서 뺐습니다.`
      : null;

  return (
    // 본문: 안쪽 여백 32px, 위에서 아래로(사이 24px) — 다른 관리자 화면과 같음
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (Figma 글자 "예약 관리") */}
      <h1 className="text-display-30 font-bold text-ink">예약 관리</h1>

      {/* ★ 변경 (#80): 서버 목록을 못 받았거나 건너뛴 줄이 있을 때만 안내 (커뮤니티 화면과 같은 글자 모양) */}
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

      {/* 검색줄 (★ 변경 2026-12-03: 실제로 거름) */}
      <AdminBookingSearchBar values={search} />

      {/* 전체 예약 표. ★ 변경 (#80): 서버 목록(못 받으면 임시 10건)을 넘김 */}
      {/* ★ 변경: 걸러진 목록(rows)만. key: 조건이 바뀌면 새로 그려 고른 줄을 비움 */}
      <AdminBookingTable bookings={rows} />
    </main>
  );
}
