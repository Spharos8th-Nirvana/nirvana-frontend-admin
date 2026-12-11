/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminBookingTable.tsx
 * 화면: 관리자 예약 관리 (/bookings) 의 "전체 예약" 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 플랫폼 전체 예약을 표로 보여 주는 부품입니다. 관리자는 **조회만** 합니다. (Figma 메모 "전체 예약 조회 (중) · 조회 전용")
 * - 줄마다 [상세] 버튼이 있지만 "모양만"입니다. 예약 상세 화면은 Figma 에 없습니다. (온보딩 가이드의 "예약 관리 → 상세 탭"도 Figma 에 없음)
 *
 * [왜 organisms 인가]
 * - 제목 + 표 + 배지 + 버튼 + 페이지 번호가 모여 "전체 예약"이라는 큰 덩어리를 이루므로 organisms 에 둡니다.
 *
 * [화면 배치 — Figma "6. 예약 관리"]
 * - 흰 카드 안 제목 "전체 예약", 표 칸: 예약 번호 / 사찰 / 사용자 / 프로그램 / 체험일 / 예약 상태 / 관리([상세])
 * - 사용자 이름은 굵게 (Figma 와 같음)
 * - 표 아래: 총 N건, 페이지 번호, "20개씩"
 *
 * [★ 변경 — 2026-12-04 좁은 화면의 관리 칸]
 * - 폭이 768px 보다 좁으면 표가 카드보다 넓어 오른쪽 [상세]가 잘렸습니다.
 * - 관리 칸만 오른쪽에 붙여 두고, 앞 칸은 표를 옆으로 밀어 봅니다. 넓은 화면에서는 안내 글을 숨깁니다.
 *
 * [★ 변경 — 2026-12-04 접근성 2번]
 * - [상세] 가 꺼진 이유를 표 위에 보여 주고, 버튼은 aria-describedby 로 같은 글자를 연결합니다 (aria-description 제거).
 *
 * [예약 상태 배지 — Figma 기준]
 * - 결제 대기 · 예약 확정 · 이용 완료 = 테두리만 / 취소 · 노쇼 = 진하게 (관리자가 눈여겨볼 예약)
 *
 * [작동 순서]
 * 1) 페이지가 예약 목록을 bookings 로 넘겨줍니다.
 * 2) 한 건씩 .map() 으로 줄을 그리고, 상태 코드를 이름표 목록으로 한글로 바꿔 배지로 그립니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminBooking 타입, adminBookingStatusLabels (types/admin-booking.ts), SelectField (팀 공용)
 * - 이 부품을 부르는 곳: src/app/(admin)/bookings/page.tsx
 * - 본보기: organisms/AdminTempleTable.tsx (#37, 고르기 없는 조회 표)
 *
 * [Server Component]
 * - 'use client' 없음. 고르기 기능이 없고 버튼은 모양만이라, 서버 페이지가 바로 부를 수 있습니다.
 * ─────────────────────────────────────────────────────────────
 */

// 예약 한 건의 모양
import type { AdminBooking } from "@/features/admin/types/admin-booking";
// 예약 상태 한글 이름표
import { adminBookingStatusLabels } from "@/features/admin/types/admin-booking";
// 팀 공용 선택칸 ("20개씩")
import SelectField from "@/shared/components/ui/SelectField";

// 이 부품이 받는 값: bookings = 표에 보여 줄 예약 목록
type AdminBookingTableProps = Readonly<{
  bookings: AdminBooking[];
}>;

// 표 칸 이름 (Figma 순서). 마지막 "관리"는 [상세] 버튼 칸 (Figma 는 비어 있지만 화면 읽기 프로그램용으로 이름을 둠)
const columnTitles = ["예약 번호", "사찰", "사용자", "프로그램", "체험일", "예약 상태", "관리"];

// 배지 공통 모양
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
// 진한 배지 (취소·노쇼)
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
// 테두리 배지 (결제 대기·예약 확정·이용 완료)
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;

// 표 안 작은 버튼 모양
const smallButtonClassName =
  "rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-60";
// 좁은 화면에서도 오른쪽 관리 칸이 카드 안에 남도록 붙임
const actionHeaderClassName =
  "sticky right-0 z-20 bg-subtle px-3 py-3 text-label-13 font-bold whitespace-nowrap shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";
const actionCellClassName =
  "sticky right-0 z-10 bg-surface px-3 py-3 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";
// ★ 변경 (2026-12-03): [상세] 를 눌러도 아무 일이 없어 "누를 수 있는 것처럼" 보이던 문제 → 누를 수 없게(disabled) + 이유
// ★ 변경 (2026-12-08 — 화면 메모 정리 #60): 원래 "예약 상세 화면은 아직 없어요 (Figma 에 없음, 팀 확인 필요)"
const DETAIL_NOT_READY = "예약 상세 화면은 준비 중이에요.";

// 이름 붙여 내보내기
export function AdminBookingTable({ bookings }: AdminBookingTableProps) {
  return (
    // 흰 카드 상자 + 영역 이름(아래 h2)
    <section
      aria-labelledby="admin-booking-table-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자 "전체 예약") */}
      <h2 id="admin-booking-table-title" className="mb-4 text-body-15 font-bold text-ink">
        전체 예약
      </h2>

      <p id="admin-booking-detail-note" className="mb-2 text-label-12 text-muted">
        {DETAIL_NOT_READY}
      </p>

      {/* 768px 미만에서만. 넓은 화면은 관리 칸이 이미 보이므로 안내를 숨김 */}
      <p className="mb-2 text-label-12 text-muted md:hidden">
        오른쪽 관리 칸은 화면에 고정되어 있어요. 앞쪽 칸은 표를 옆으로 밀면 볼 수 있어요.
      </p>
      {/* 표가 넘치면 표만 옆으로 스크롤. 관리 칸은 sticky 로 오른쪽에 남음 */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-label-14 text-ink">
          <thead className="bg-subtle">
            <tr>
              {/* 칸 이름마다 th 하나. 관리만 오른쪽에 붙임 */}
              {columnTitles.map((title) => (
                <th
                  key={title}
                  scope="col"
                  className={
                    title === "관리"
                      ? actionHeaderClassName
                      : "px-3 py-3 text-label-13 font-bold whitespace-nowrap"
                  }
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* ★ 변경 (2026-12-03, 검색·필터): 검색 결과가 없으면 한 줄 안내 (표 칸 전체를 합침) */}
            {bookings.length === 0 && (
              <tr>
                <td
                  colSpan={columnTitles.length}
                  className="px-3 py-6 text-center text-label-13 text-muted"
                >
                  조건에 맞는 예약이 없습니다.
                </td>
              </tr>
            )}
            {/* 예약 한 건마다 줄 하나. key = 예약마다 다른 id */}
            {bookings.map((booking) => (
              <tr key={booking.id} className="border-b border-border">
                {/* 예약 번호: tabular-nums 로 숫자 폭을 맞춤 */}
                <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                  {booking.bookingNumber}
                </td>
                {/* 사찰명 */}
                <td className="px-3 py-3 whitespace-nowrap">{booking.templeName}</td>
                {/* 사용자(예약자 이름): 굵게 (Figma) */}
                <td className="px-3 py-3 font-bold whitespace-nowrap">{booking.contactName}</td>
                {/* 프로그램명 (예약 당시 이름) */}
                <td className="px-3 py-3 whitespace-nowrap">{booking.programTitle}</td>
                {/* 체험일 */}
                <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                  {booking.experienceDate}
                </td>
                <td className="px-3 py-3">
                  {/* 예약 상태 배지: 취소·노쇼는 진하게, 나머지는 테두리 */}
                  <span
                    className={
                      booking.status === "CANCELED" || booking.status === "NOSHOW"
                        ? badgeStrongClassName
                        : badgeNormalClassName
                    }
                  >
                    {adminBookingStatusLabels[booking.status]}
                  </span>
                </td>
                <td className={actionCellClassName}>
                  {/* [상세]: 모양만 (예약 상세 화면은 Figma 에 없음). 좁은 화면에서는 오른쪽에 붙어 있음 */}
                  {/* ★ 변경: disabled + title + aria-describedby(표 위 안내 글과 연결) */}
                  <button
                    type="button"
                    disabled
                    title={DETAIL_NOT_READY}
                    aria-label={`예약 ${booking.bookingNumber} 상세`}
                    aria-describedby="admin-booking-detail-note"
                    className={smallButtonClassName}
                  >
                    상세
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── 표 아래: 총 건수 / 페이지 번호 / 20개씩 (모양만) ── */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        {/* 총 건수 = 목록에 든 예약 수 */}
        <p className="text-label-13 text-muted">총 {bookings.length}건</p>
        {/* 페이지 번호 (1쪽뿐) */}
        <nav aria-label="전체 예약 목록 페이지" className="flex items-center gap-1">
          <button
            type="button"
            disabled
            aria-label="이전 페이지"
            className="size-8 rounded-md border border-border text-label-13 disabled:opacity-40"
          >
            &lt;
          </button>
          <button
            type="button"
            aria-current="page"
            className="size-8 rounded-md bg-primary text-label-13 font-bold text-white"
          >
            1
          </button>
          <button
            type="button"
            disabled
            aria-label="다음 페이지"
            className="size-8 rounded-md border border-border text-label-13 disabled:opacity-40"
          >
            &gt;
          </button>
        </nav>
        {/* 한 쪽에 몇 건씩 (모양만) */}
        <SelectField aria-label="한 쪽에 보여 줄 예약 수" defaultValue="20" wrapperClassName="w-28">
          <option value="20">20개씩</option>
          <option value="50">50개씩</option>
          <option value="100">100개씩</option>
        </SelectField>
      </div>
    </section>
  );
}
