/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/molecules/AdminReportSearchBar.tsx
 * 화면: 관리자 신고 관리 (/reports) 맨 위 "검색줄"
 *
 * ★ 변경 (2026-12-03, 검색·필터 실제 동작): "모양만"이던 검색줄이 이제 실제로 표를 거릅니다.
 *   - 바깥 div → <form method="get" action="/reports">. 칸마다 name 을 붙여 [검색]을 누르면 주소 뒤에 ?조건=값 이 붙고,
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
 * - 신고된 콘텐츠를 찾는 검색줄입니다: 대상 유형 ▼ / 신고 유형 ▼ / 상태 ▼ / 기간 / [검색]
 * - [검색]을 누르면 주소의 검색 조건이 바뀌고 표가 걸러집니다. (지금은 임시 데이터를 거름 — API 확정 후 서버 검색으로)  ★ 변경 (2026-12-06, 옛 #77 품질 정리 옮김)
 *
 * [화면 배치 — Figma "8. 신고 관리"]
 * - 흰 카드 안에 Figma 순서·글자 그대로. 값이 정해진 세 칸은 선택칸(▼)으로 (판단), 기간은 글자 입력칸
 *
 * [값의 출처]
 * - 선택지 글자는 types/admin-report.ts 의 이름표 목록에서 만듦 → 표 배지와 항상 같음
 * - 상태(노출·자동 숨김)는 DDL hiddenAt 으로 화면에서 계산하는 값
 *
 * [작동 순서]
 * - ★ 변경 (2026-12-01): 규칙 8-2 에 빠졌던 [작동 순서]를 채움. 코드 줄은 그대로.
 * 1) 신고 관리 페이지가 맨 위에 이 검색줄을 놓습니다.
 * 2) 선택칸(대상 유형, 신고 유형, 상태)과 기간 입력칸을 그립니다.
 * 3) [검색]을 눌러도 표는 바뀌지 않습니다. 거르는 동작은 API 확정 후입니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: SelectField, Button (팀 공용, 쓰기만), 이름표 목록 3개 (types/admin-report.ts)
 * - 이 부품을 부르는 곳: src/app/(admin)/reports/page.tsx
 * - 본보기: molecules/AdminPaymentSearchBar.tsx (#44)
 *
 * [Server Component]
 * - 'use client' 없음.
 * ─────────────────────────────────────────────────────────────
 */

// 팀 공용 선택칸·버튼
// ★ 변경: [초기화] 링크
import Link from "next/link";
// ★ 변경: 검색 조건 모양 (모양만 쓰므로 import type)
import type { AdminReportSearch } from "@/features/admin/utils/admin-list-search";
import SelectField from "@/shared/components/ui/SelectField";
import Button from "@/shared/components/ui/Button";
// 이름표 목록 3개 (대상 유형·신고 유형·상태)
import {
  adminReportReasonLabels,
  adminReportTargetStatusLabels,
  adminReportTargetTypeLabels,
} from "@/features/admin/types/admin-report";

// 이름표 목록(Record) 하나를 [전체, …] 선택지 목록으로 바꾸는 작은 함수
// Object.entries: { POST: "게시글", … } → [["POST", "게시글"], …] 처럼 짝 목록으로 바꿔 줌
const toOptions = (labels: Record<string, string>) => [
  { value: "", label: "전체" },
  ...Object.entries(labels).map(([value, label]) => ({ value, label })),
];

// 선택칸 3개 (Figma 순서). id = 이름표와 칸을 잇는 값, label = 칸 이름, options = 선택지
const selectFields = [
  // 대상 유형: 전체 / 게시글 / 댓글 / 후기
  {
    id: "admin-report-target-type",
    // ★ 변경: 주소 조건 이름
    name: "target" as const,
    label: "대상 유형",
    options: toOptions(adminReportTargetTypeLabels),
  },
  // 신고 유형: 전체 / 6가지
  {
    id: "admin-report-reason",
    // ★ 변경: 주소 조건 이름
    name: "reason" as const,
    label: "신고 유형",
    options: toOptions(adminReportReasonLabels),
  },
  // 상태: 전체 / 노출 / 자동 숨김
  {
    id: "admin-report-status",
    // ★ 변경: 주소 조건 이름
    name: "status" as const,
    label: "상태",
    options: toOptions(adminReportTargetStatusLabels),
  },
];

// 이름 붙여 내보내기
// ★ 변경: values = 지금 주소의 검색 조건 (칸에 다시 채울 값)
export function AdminReportSearchBar({ values }: Readonly<{ values: AdminReportSearch }>) {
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
      action="/reports"
      role="search"
      aria-label="신고 검색"
      className="flex min-w-0 max-w-full flex-col gap-4 rounded-xl border border-border bg-surface p-5 sm:flex-row sm:flex-wrap sm:items-end"
    >
      {/* ── 선택칸 3개 ── 같은 모양이라 목록 하나를 .map() 으로 그림, 각 176px */}
      {selectFields.map((field) => (
        <div
          key={field.id}
          className="flex w-full min-w-0 basis-[calc(50%-0.5rem)] flex-col gap-2 sm:w-44 sm:basis-auto"
        >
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

      {/* ── 기간 입력칸 ── 남는 너비를 가장 많이, 최소 176px (Figma 빈 칸 하나) */}
      {/* ★ 변경 (2026-12-03): 글자 칸 하나 → 날짜 칸 두 개(시작일 ~ 끝일). 최종 신고일로 거름 */}
      <fieldset className="flex min-w-0 w-full basis-full flex-col gap-2">
        <legend className="mb-2 text-label-13 text-muted">기간 (최종 신고일)</legend>
        <div className="flex min-w-0 items-center gap-2">
          <input
            type="date"
            name="from"
            defaultValue={values.from}
            aria-label="기간 시작일"
            className="h-12 min-w-0 flex-1 basis-[7.5rem] rounded-md border border-border bg-white px-2 text-sm text-ink outline-none focus:border-primary"
          />
          <span aria-hidden="true" className="text-muted">
            ~
          </span>
          <input
            type="date"
            name="to"
            defaultValue={values.to}
            aria-label="기간 끝일"
            className="h-12 min-w-0 flex-1 basis-[7.5rem] rounded-md border border-border bg-white px-2 text-sm text-ink outline-none focus:border-primary"
          />
        </div>
      </fieldset>

      {/* ── 검색 버튼 ── type="submit": 누르면 form 의 칸 값으로 주소를 바꿔 표를 거름  ★ 변경 (2026-12-06, 옛 #77 품질 정리 옮김) */}
      {/* ★ 변경: type="submit" — 누르면 form 이 주소 이동 */}
      <Button type="submit" className="h-12 py-0">
        검색
      </Button>
      {/* ★ 변경: [초기화] — 조건이 있을 때만, 조건 없는 주소로 */}
      {hasCondition && (
        <Link
          href="/reports"
          className="flex h-12 shrink-0 items-center rounded-md border border-border px-4 text-label-14 text-ink hover:bg-subtle"
        >
          초기화
        </Link>
      )}
    </form>
  );
}
