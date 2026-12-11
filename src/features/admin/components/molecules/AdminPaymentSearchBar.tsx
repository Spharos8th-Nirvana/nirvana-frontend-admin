/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/molecules/AdminPaymentSearchBar.tsx
 * 화면: 관리자 결제·환불 (/payments) 요약 카드 아래의 "검색줄"
 *
 * ★ 변경 (2026-12-03, 검색·필터 실제 동작): "모양만"이던 검색줄이 이제 실제로 표를 거릅니다.
 *   - 바깥 div → <form method="get" action="/payments">. 칸마다 name 을 붙여 [검색]을 누르면 주소 뒤에 ?조건=값 이 붙고,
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
 * - 거래를 찾는 검색줄입니다: 결제·예약 번호 / 거래 유형 ▼ / 거래 상태 ▼ / 결제 수단 ▼ / [검색]
 * - [검색]을 누르면 주소의 검색 조건이 바뀌고 표가 걸러집니다. (지금은 임시 데이터를 거름 — API 확정 후 서버 검색으로)  ★ 변경 (2026-12-06, 옛 #77 품질 정리 옮김)
 *
 * [화면 배치 — Figma "7. 결제·환불"]
 * - 흰 카드 안에 Figma 순서·글자 그대로. Figma 는 빈 칸으로 그렸지만 값이 정해진 세 칸은 선택칸(▼)으로 (판단)
 *
 * [값의 출처]
 * - 선택지 글자는 types/admin-payment.ts 의 이름표 목록에서 만듦 → 표 배지와 항상 같음
 * - 거래 상태 선택지는 임시 값 (DDL 에 목록 없음)
 *
 * [작동 순서]
 * - ★ 변경 (2026-12-01): 규칙 8-2 에 빠졌던 [작동 순서]를 채움. 코드 줄은 그대로.
 * 1) 결제·환불 페이지가 요약 카드 아래에 이 검색줄을 놓습니다.
 * 2) 번호 입력칸과 선택칸(거래 유형, 거래 상태, 결제 수단)을 그립니다.
 * 3) [검색]을 눌러도 표는 바뀌지 않습니다. 거르는 동작은 API 확정 후입니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: SelectField, Button (팀 공용, 쓰기만), 이름표 목록 3개와 그 타입 (types/admin-payment.ts)
 * - 이 부품을 부르는 곳: src/app/(admin)/payments/page.tsx
 * - 본보기: molecules/AdminBookingSearchBar.tsx (#41)
 *
 * [Server Component]
 * - 'use client' 없음.
 * ─────────────────────────────────────────────────────────────
 */

// 팀 공용 선택칸·버튼
// ★ 변경: [초기화] 링크
import Link from "next/link";
// ★ 변경: 검색 조건 모양 (모양만 쓰므로 import type)
import type { AdminPaymentSearch } from "@/features/admin/utils/admin-list-search";
import SelectField from "@/shared/components/ui/SelectField";
import Button from "@/shared/components/ui/Button";
// 이름표 목록 3개 (거래 유형·거래 상태·결제 수단)
import {
  adminPaymentMethodLabels,
  adminPaymentStatusLabels,
  adminTransactionTypeLabels,
} from "@/features/admin/types/admin-payment";

// 이름표 목록(Record) 하나를 [전체, …] 선택지 목록으로 바꾸는 작은 함수
// Object.entries: { PAID: "결제 완료", … } → [["PAID", "결제 완료"], …] 처럼 짝 목록으로 바꿔 줌
const toOptions = (labels: Record<string, string>) => [
  { value: "", label: "전체" },
  ...Object.entries(labels).map(([value, label]) => ({ value, label })),
];

// 선택칸 3개 (Figma 순서). id = 이름표와 칸을 잇는 값, label = 칸 이름, options = 선택지
const selectFields = [
  // 거래 유형: 전체 / 결제 / 환불
  {
    id: "admin-payment-type",
    // ★ 변경: 주소 조건 이름
    name: "type" as const,
    label: "거래 유형",
    options: toOptions(adminTransactionTypeLabels),
  },
  // 거래 상태: 전체 / 결제 완료 / 입금 대기 / 환불 완료 / 결제 실패 / 중복 환불 (임시)
  {
    id: "admin-payment-status",
    // ★ 변경: 주소 조건 이름
    name: "status" as const,
    label: "거래 상태",
    options: toOptions(adminPaymentStatusLabels),
  },
  // 결제 수단: 전체 / 카드 / 가상계좌
  {
    id: "admin-payment-method",
    // ★ 변경: 주소 조건 이름
    name: "method" as const,
    label: "결제 수단",
    options: toOptions(adminPaymentMethodLabels),
  },
];

// 이름 붙여 내보내기
// ★ 변경: values = 지금 주소의 검색 조건 (칸에 다시 채울 값)
export function AdminPaymentSearchBar({ values }: Readonly<{ values: AdminPaymentSearch }>) {
  // ★ 변경: 조건이 하나라도 있으면 [초기화]를 보여 줌 (정렬은 기본값 latest 라 빼고 셈)
  const hasCondition = Object.entries(values).some(
    ([key, value]) => value !== "" && !(key === "sort" && value === "latest"),
  );
  // ★ 변경 (2026-12-04, 새 Admin #32 — [초기화] 뒤 검색칸 맞추기): 검색 조건 전체를 글자 하나로 만든 이름표.
  //   조건이 바뀌면(검색 · [초기화] · 뒤로 가기) 이름표가 달라져 React 가 검색줄을 새로 그림 → 칸이 주소의 조건과 같아짐
  const formKey = JSON.stringify(values);

  return (
    // 흰 카드 상자: 가로로, 좁으면 다음 줄로, 아래쪽 맞춤, 사이 16px
    // ★ 변경: div → form. method="get": 칸 값을 주소 뒤에 붙여 같은 화면으로 이동
    <form
      key={formKey}
      method="get"
      action="/payments"
      role="search"
      aria-label="결제 검색"
      className="flex flex-wrap items-end gap-4 rounded-xl border border-border bg-surface p-5"
    >
      {/* ── 결제·예약 번호 입력칸 ── 남는 너비를 가장 많이, 최소 176px */}
      <div className="flex min-w-44 flex-1 flex-col gap-2">
        {/* 칸 이름표 (Figma 글자 "결제·예약 번호") */}
        {/* ★ 변경 (2026-12-10 ④-1): 서버는 주문 번호 · 예약 번호를 "완전 일치" 로 찾음 → 이름 "주문·예약 번호" + 안내 */}
        <label htmlFor="admin-payment-number" className="text-label-13 text-muted">
          주문·예약 번호
        </label>
        {/* 검색용 입력칸 */}
        <input
          id="admin-payment-number"
          name="number"
          defaultValue={values.number}
          type="search"
          placeholder="번호 전체를 정확히 입력"
          className="h-12 rounded-md border border-border bg-white px-3 text-sm text-ink outline-none focus:border-primary"
        />
      </div>

      {/* ── 선택칸 3개 ── 같은 모양이라 목록 하나를 .map() 으로 그림, 각 160px */}
      {selectFields.map((field) => (
        <div key={field.id} className="flex w-40 flex-col gap-2">
          {/* 칸 이름표 */}
          <label htmlFor={field.id} className="text-label-13 text-muted">
            {field.label}
          </label>
          {/* 처음에는 "전체" */}
          <SelectField id={field.id} name={field.name} defaultValue={values[field.name]}>
            {field.options.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectField>
        </div>
      ))}

      {/* ── 검색 버튼 ── type="submit": 누르면 form 의 칸 값으로 주소를 바꿔 표를 거름  ★ 변경 (2026-12-06, 옛 #77 품질 정리 옮김) */}
      {/* ★ 변경: type="submit" — 누르면 form 이 주소 이동 */}
      <Button type="submit" className="h-12 py-0">
        검색
      </Button>
      {/* ★ 변경: [초기화] — 조건이 있을 때만, 조건 없는 주소로 */}
      {hasCondition && (
        <Link
          href="/payments"
          className="flex h-12 shrink-0 items-center rounded-md border border-border px-4 text-label-14 text-ink hover:bg-subtle"
        >
          초기화
        </Link>
      )}
    </form>
  );
}
