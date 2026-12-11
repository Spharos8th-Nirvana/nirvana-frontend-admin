/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/molecules/AdminBookingSearchBar.tsx
 * 화면: 관리자 예약 관리 (/bookings) 맨 위의 "검색줄"
 *
 * ★ 변경 (2026-12-03, 검색·필터 실제 동작): "모양만"이던 검색줄이 이제 실제로 표를 거릅니다.
 *   - 바깥 div → <form method="get" action="/bookings">. 칸마다 name 을 붙여 [검색]을 누르면 주소 뒤에 ?조건=값 이 붙고,
 *     page.tsx(서버)가 utils/admin-list-search.ts 로 걸러 표에 넘깁니다. 받은 조건(values)은 칸에 다시 채웁니다.
 *   - [검색] 에 type="submit" (공용 Button 기본이 "button"), 조건이 있으면 [초기화] 링크.
 *   - ★ 변경 (2026-12-06, 옛 #77 품질 정리 옮김): 아래 본문의 "모양만" 옛 설명을 지금 동작에 맞게 고쳤습니다.
 * ─────────────────────────────────────────────────────────────
 *
 * ★ 변경 (2026-12-04, 새 Admin #32 — [초기화] 뒤 검색칸 맞추기):
 *   [초기화]는 주소만 바꾸는 이동(Next.js Link)이라, 이미 화면에 있는 칸은 처음 값(defaultValue)을
 *   다시 넣지 않아 표는 전체인데 선택칸은 예전 값으로 남았습니다. 그 상태로 [검색]하면 지운 조건이 다시 걸렸습니다.
 *   검색 조건으로 만든 이름표(key)를 form 에 붙여, 조건이 바뀌면 검색줄을 새로 그리게 했습니다.
 *
 * [이 파일은 무엇인가]
 * - 예약을 찾을 때 쓰는 검색줄입니다. (예약 번호 / 사찰 / 사용자 입력칸 + 예약 상태 선택칸 + 검색 버튼)
 * - [검색]을 누르면 주소의 검색 조건이 바뀌고 표가 걸러집니다. (지금은 임시 데이터를 거름 — API 확정 후 서버 검색으로)  ★ 변경 (2026-12-06, 옛 #77 품질 정리 옮김)
 *
 * [왜 molecules 인가]
 * - 입력칸·선택칸·버튼을 "검색"이라는 하나의 역할로 묶은 작은 부품이라 molecules 에 둡니다.
 *
 * [화면 배치 — Figma "6. 예약 관리"]
 * - 흰 카드 안에 [예약 번호] [사찰] [사용자] [예약 상태] [검색 버튼] 이 가로로 놓입니다. (Figma 순서·글자 그대로)
 * - Figma 는 예약 상태도 빈 칸으로 그렸지만, 값이 5가지로 정해져 있어 선택칸(▼)으로 만들었습니다. (판단)
 *
 * [값의 출처]
 * - 예약 상태 ▼: 전체 + DDL bookings.status 5가지. 글자는 types/admin-booking.ts 의 이름표 목록 → 표 배지와 항상 같음
 *
 * [작동 순서]
 * 1) 페이지가 제목 아래에 이 부품을 놓습니다.
 * 2) 입력칸 3개는 아래 textFields 목록을 .map() 으로 그리고, 예약 상태 선택지는 이름표 목록으로 만듭니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: SelectField, Button (팀 공용, 쓰기만), adminBookingStatusLabels·AdminBookingStatus (types/admin-booking.ts)
 * - 이 부품을 부르는 곳: src/app/(admin)/bookings/page.tsx
 * - 본보기: molecules/AdminProgramSearchBar.tsx (#40)
 *
 * [Server Component]
 * - 'use client' 없음. 클릭·입력에 반응하는 코드가 없습니다.
 * ─────────────────────────────────────────────────────────────
 */

// 팀 공용 선택칸 부품
// ★ 변경: [초기화] 링크
import Link from "next/link";
// ★ 변경: 검색 조건 모양 (모양만 쓰므로 import type)
import type { AdminBookingSearch } from "@/features/admin/utils/admin-list-search";
import SelectField from "@/shared/components/ui/SelectField";
// 팀 공용 라임색 버튼 부품
import Button from "@/shared/components/ui/Button";
// 예약 상태 한글 이름표 목록
import { adminBookingStatusLabels } from "@/features/admin/types/admin-booking";
// 예약 상태 값 종류(타입)
import type { AdminBookingStatus } from "@/features/admin/types/admin-booking";

// 글자 입력칸 3개 (Figma 순서). id = 이름표와 칸을 잇는 값, label = 칸 이름(Figma 글자), placeholder = 안내 글자(임시)
const textFields = [
  // 예약 번호로 찾기 (DDL bookingNumber)
  {
    id: "admin-booking-number",
    // ★ 변경: 주소 조건 이름
    name: "number" as const,
    label: "예약 번호",
    placeholder: "예: R-0001",
  },
  // 사찰 이름으로 찾기
  {
    id: "admin-booking-temple",
    // ★ 변경: 주소 조건 이름
    name: "temple" as const,
    label: "사찰",
    placeholder: "사찰명",
  },
  // 예약자 이름으로 찾기 (DDL contactName)
  {
    id: "admin-booking-user",
    // ★ 변경: 주소 조건 이름
    name: "user" as const,
    label: "사용자",
    placeholder: "예약자 이름",
  },
];

// 예약 상태 선택지: [전체, 결제 대기, 예약 확정, 이용 완료, 취소, 노쇼]
// Object.keys(...) as AdminBookingStatus[]: 이름표 목록의 왼쪽 값만 꺼내 타입을 알려 줌
const statusOptions = [
  { value: "", label: "전체" },
  ...(Object.keys(adminBookingStatusLabels) as AdminBookingStatus[]).map((status) => ({
    value: status,
    label: adminBookingStatusLabels[status],
  })),
];

// 입력칸 공통 모양 (다른 검색줄과 같음)
const inputClassName =
  "h-12 w-full rounded-md border border-border bg-white px-3 text-sm text-ink outline-none focus:border-primary";

// 이름 붙여 내보내기
// ★ 변경: values = 지금 주소의 검색 조건 (칸에 다시 채울 값)
export function AdminBookingSearchBar({ values }: Readonly<{ values: AdminBookingSearch }>) {
  // ★ 변경: 조건이 하나라도 있으면 [초기화]를 보여 줌 (정렬은 기본값 latest 라 빼고 셈)
  const hasCondition = Object.entries(values).some(
    ([key, value]) => value !== "" && !(key === "sort" && value === "latest"),
  );
  // ★ 변경 (2026-12-04, 새 Admin #32 — [초기화] 뒤 검색칸 맞추기): 검색 조건 전체를 글자 하나로 만든 이름표.
  //   조건이 바뀌면(검색 · [초기화] · 뒤로 가기) 이름표가 달라져 React 가 검색줄을 새로 그림 → 칸이 주소의 조건과 같아짐
  const formKey = JSON.stringify(values);

  return (
    // 흰 카드 상자: 칸들을 가로로, 좁으면 다음 줄로, 아래쪽 맞춤, 사이 16px
    // ★ 변경: div → form. method="get": 칸 값을 주소 뒤에 붙여 같은 화면으로 이동
    <form
      key={formKey}
      method="get"
      action="/bookings"
      role="search"
      aria-label="예약 검색"
      className="flex flex-wrap items-end gap-4 rounded-xl border border-border bg-surface p-5"
    >
      {/* ── 글자 입력칸 3개 ── .map() 으로 같은 모양을 세 번 그림 */}
      {/* flex-1 min-w-44: 남는 너비를 나눠 갖고 최소 176px */}
      {textFields.map((field) => (
        <div key={field.id} className="flex min-w-44 flex-1 flex-col gap-2">
          {/* 칸 이름표. htmlFor ↔ input id */}
          <label htmlFor={field.id} className="text-label-13 text-muted">
            {field.label}
          </label>
          {/* 검색용 입력칸 */}
          <input
            id={field.id}
            name={field.name}
            defaultValue={values[field.name]}
            type="search"
            placeholder={field.placeholder}
            className={inputClassName}
          />
        </div>
      ))}

      {/* ── 예약 상태 선택칸 ── w-40: 160px */}
      <div className="flex w-40 flex-col gap-2">
        {/* 칸 이름표 (Figma 글자 "예약 상태") */}
        <label htmlFor="admin-booking-status" className="text-label-13 text-muted">
          예약 상태
        </label>
        {/* 처음에는 "전체" */}
        <SelectField id="admin-booking-status" name="status" defaultValue={values.status}>
          {statusOptions.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>

      {/* ── 검색 버튼 ── type="submit": 누르면 form 의 칸 값으로 주소를 바꿔 표를 거름. h-12 py-0: 높이 48px 맞춤  ★ 변경 (2026-12-06, 옛 #77 품질 정리 옮김) */}
      {/* ★ 변경: type="submit" — 누르면 form 이 주소 이동 */}
      <Button type="submit" className="h-12 py-0">
        검색
      </Button>
      {/* ★ 변경: [초기화] — 조건이 있을 때만, 조건 없는 주소로 */}
      {hasCondition && (
        <Link
          href="/bookings"
          className="flex h-12 shrink-0 items-center rounded-md border border-border px-4 text-label-14 text-ink hover:bg-subtle"
        >
          초기화
        </Link>
      )}
    </form>
  );
}
