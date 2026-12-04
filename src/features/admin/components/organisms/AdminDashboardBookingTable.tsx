/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminDashboardBookingTable.tsx
 * 화면: 관리자 대시보드 (/) 맨 아래 "최근 예약" 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 최근 예약 5건을 짧은 표로 보여 주고, 아래 "전체 예약 보기"로 예약 관리 화면에 갑니다.
 *
 * [화면 배치 — Figma 맨 아래 (전체 너비)]
 * - 칸: 예약 ID / 사찰 / 사용자 / 상태 / 일시
 * - "일시" 칸은 예약 관리(#41)와 같은 체험일을 보여 줍니다. 예약한 시각(bookings.createdAt)을 쓸지는 확인 필요
 *
 * [값의 출처]
 * - 예약 관리(#41)와 같은 임시 데이터 (data/admin-bookings.ts) — 예약 번호 R-0010 이 최근
 * - 상태 글자는 예약 관리 이름표 그대로 (DDL bookings.status 5가지)
 * - 사용자 = 예약자 이름 (#41 과 같은 판단, 확인 필요)
 *
 * [작동 순서]
 * 1) page.tsx 가 예약 목록을 넘겨줍니다. (이미 최근 예약이 위)
 * 2) 앞 5개만 그림 (Figma 줄 수)
 *
 * [연결점]
 * - 가져다 쓰는 것: Link, 예약 타입·상태 이름표 (types/admin-booking.ts)
 * - 이 부품을 부르는 곳: src/app/(admin)/page.tsx
 * - 본보기: organisms/AdminBookingTable.tsx (#41)
 *
 * [Server Component]
 * - 'use client' 없음.
 * ─────────────────────────────────────────────────────────────
 */

// 페이지 이동 링크
import Link from "next/link";
// 예약 모양(type)과 상태 이름표
import { adminBookingStatusLabels, type AdminBooking } from "@/features/admin/types/admin-booking";

// 받는 값: 예약 목록
type AdminDashboardBookingTableProps = Readonly<{
  bookings: AdminBooking[];
}>;

// 표 칸 이름 (Figma 순서)
const columnTitles = ["예약 ID", "사찰", "사용자", "상태", "일시"];

// 보여 줄 최대 줄 수 (Figma 5줄)
const MAX_ROWS = 5;

// 이름 붙여 내보내기
export function AdminDashboardBookingTable({ bookings }: AdminDashboardBookingTableProps) {
  return (
    // 흰 카드 상자 + 영역 이름
    <section
      aria-labelledby="admin-dashboard-booking-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자) */}
      <h2 id="admin-dashboard-booking-title" className="mb-4 text-body-15 font-bold text-ink">
        최근 예약
      </h2>

      {/* 넘치면 표만 옆으로 스크롤 */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-label-14 text-ink">
          <thead className="bg-subtle">
            <tr>
              {columnTitles.map((title) => (
                <th
                  key={title}
                  scope="col"
                  className="px-3 py-3 text-label-13 font-bold whitespace-nowrap"
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bookings.slice(0, MAX_ROWS).map((booking) => (
              <tr key={booking.id} className="border-b border-border">
                {/* 예약 번호 (Figma "R-0000" 모양) */}
                <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                  {booking.bookingNumber}
                </td>
                {/* 사찰명 */}
                <td className="px-3 py-3 whitespace-nowrap">{booking.templeName}</td>
                {/* 사용자: 굵게 (Figma 모양) */}
                <td className="px-3 py-3 font-bold whitespace-nowrap">{booking.contactName}</td>
                {/* 상태 글자 */}
                <td className="px-3 py-3 whitespace-nowrap">
                  {adminBookingStatusLabels[booking.status]}
                </td>
                {/* 일시 = 체험일 (위 설명 참고) */}
                <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                  {booking.experienceDate}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 아래 링크 (Figma 글자) */}
      <Link
        href="/bookings"
        className="mt-3 inline-block text-label-13 text-muted underline-offset-4 hover:underline"
      >
        전체 예약 보기
      </Link>
    </section>
  );
}
