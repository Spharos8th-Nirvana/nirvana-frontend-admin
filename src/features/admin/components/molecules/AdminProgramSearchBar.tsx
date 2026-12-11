/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/molecules/AdminProgramSearchBar.tsx
 * 화면: 관리자 프로그램 관리 (/programs) 맨 위의 "검색줄"
 *
 * ★ 변경 (2026-12-03, 검색·필터 실제 동작): "모양만"이던 검색줄이 이제 실제로 표를 거릅니다.
 *   - 바깥 div → <form method="get" action="/programs">. 칸마다 name 을 붙여 [검색]을 누르면 주소 뒤에 ?조건=값 이 붙고,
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
 * - 프로그램을 찾을 때 쓰는 검색줄입니다. (검색어 칸 + 선택칸 2개 + 검색 버튼)
 * - [검색]을 누르면 주소의 검색 조건이 바뀌고 표가 걸러집니다. (지금은 임시 데이터를 거름 — API 확정 후 서버 검색으로)  ★ 변경 (2026-12-06, 옛 #77 품질 정리 옮김)
 *
 * [왜 molecules 인가]
 * - 입력칸·선택칸·버튼을 "검색"이라는 하나의 역할로 묶은 작은 부품이라 molecules 에 둡니다.
 *
 * [화면 배치 — Figma "5. 프로그램 관리"]
 * - 흰 카드 안에 [검색(사찰 명 / 프로그램 명)] [운영 상태] [카테고리] [검색 버튼] 이 가로로 놓입니다.
 *
 * [값의 출처 — DDL로 데이터, Figma로 배치]
 * - 운영 상태 ▼: 전체 / 활성 / 중지 (DDL programs.status) + "관리자 중지" (DDL adminSuspended 를 거르는 선택지, 판단)
 * - 카테고리 ▼: 전체 / 템플스테이 / 사찰음식 / 마음챙김 / 선무도 / 그 밖의 수행 (★ 변경 2026-12-11, #91: 서버 새 값 5개)
 * - 선택지 글자는 types/admin-program.ts 의 이름표 목록에서 가져옵니다 → 표의 배지 글자와 항상 같음
 *
 * [작동 순서]
 * 1) 페이지가 제목 아래에 이 부품을 놓습니다.
 * 2) 이름표 목록으로 [{ value, label }] 선택지 목록을 만들고 .map() 으로 <option> 들을 그립니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: SelectField, Button (src/shared/components/ui — 팀 공용, 쓰기만 함),
 *   adminProgramStatusLabels, adminProgramCategoryLabels 와 그 타입 (types/admin-program.ts)
 * - 이 부품을 부르는 곳: src/app/(admin)/programs/page.tsx
 * - 본보기: molecules/AdminTempleSearchBar.tsx (#37, 같은 모양·크기)
 *
 * [Server Component]
 * - 'use client' 가 없습니다. 클릭·입력에 반응하는 코드가 없습니다.
 * ─────────────────────────────────────────────────────────────
 */

// 팀 공용 선택칸 부품 (default export)
// ★ 변경: [초기화] 링크
import Link from "next/link";
// ★ 변경: 검색 조건 모양 (모양만 쓰므로 import type)
import type { AdminProgramSearch } from "@/features/admin/utils/admin-list-search";
import SelectField from "@/shared/components/ui/SelectField";
// 팀 공용 라임색 버튼 부품
import Button from "@/shared/components/ui/Button";
// 운영 상태·카테고리 한글 이름표 목록
import {
  adminProgramCategoryLabels,
  adminProgramStatusLabels,
} from "@/features/admin/types/admin-program";
// 값 종류(타입). 모양만 쓰므로 import type
import type {
  AdminProgramCategory,
  AdminProgramStatus,
} from "@/features/admin/types/admin-program";

// 선택칸 맨 앞의 "전체" 한 줄 (value "" = 고르지 않음)
const allOption = { value: "", label: "전체" };

// 운영 상태 선택지: [전체, 활성, 중지, 관리자 중지]
// Object.keys(...) as AdminProgramStatus[]: 이름표 목록의 왼쪽 값(ACTIVE, SUSPENDED)만 꺼내 타입을 알려 줌
// 맨 뒤 "관리자 중지"는 status 값이 아니라 adminSuspended 를 거르는 선택지라 value 를 따로 둠 (판단, API 확정 때 다시 정함)
const statusOptions = [
  allOption,
  ...(Object.keys(adminProgramStatusLabels) as AdminProgramStatus[]).map((status) => ({
    value: status,
    label: adminProgramStatusLabels[status],
  })),
  { value: "ADMIN_SUSPENDED", label: "관리자 중지" },
];

// ★ 변경 (#91): 카테고리 선택지 = [전체, 서버 새 값 5개의 한글 이름표]
const categoryOptions = [
  allOption,
  ...(Object.keys(adminProgramCategoryLabels) as AdminProgramCategory[]).map((category) => ({
    value: category,
    label: adminProgramCategoryLabels[category],
  })),
];

// 입력칸 공통 모양 (다른 검색줄과 같음): 높이 48px, 둥근 모서리, 테두리, 누르면 딥그린 테두리
const inputClassName =
  "h-12 rounded-md border border-border bg-white px-3 text-sm text-ink outline-none focus:border-primary";

// 이름 붙여 내보내기: 페이지에서 import { AdminProgramSearchBar } 로 씁니다.
// ★ 변경: values = 지금 주소의 검색 조건 (칸에 다시 채울 값)
export function AdminProgramSearchBar({ values }: Readonly<{ values: AdminProgramSearch }>) {
  // ★ 변경: 조건이 하나라도 있으면 [초기화]를 보여 줌 (정렬은 기본값 latest 라 빼고 셈)
  const hasCondition = Object.entries(values).some(
    ([key, value]) => value !== "" && !(key === "sort" && value === "latest"),
  );
  // ★ 변경 (2026-12-04, 새 Admin #32 — [초기화] 뒤 검색칸 맞추기): 검색 조건 전체를 글자 하나로 만든 이름표.
  //   조건이 바뀌면(검색 · [초기화] · 뒤로 가기) 이름표가 달라져 React 가 검색줄을 새로 그림 → 칸이 주소의 조건과 같아짐
  const formKey = JSON.stringify(values);

  return (
    // 흰 카드 상자: 칸들을 가로로, 좁으면 다음 줄로(flex-wrap), 아래쪽 맞춤(items-end), 사이 16px, 안쪽 여백 20px
    // ★ 변경: div → form. method="get": 칸 값을 주소 뒤에 붙여 같은 화면으로 이동
    <form
      key={formKey}
      method="get"
      action="/programs"
      role="search"
      aria-label="프로그램 검색"
      className="flex flex-wrap items-end gap-4 rounded-xl border border-border bg-surface p-5"
    >
      {/* ── 검색어 칸 ── flex-1: 남는 너비를 가장 많이, min-w-60: 최소 240px */}
      <div className="flex min-w-60 flex-1 flex-col gap-2">
        {/* 칸 이름표 (Figma 글자 "검색"). htmlFor ↔ input id 로 연결 */}
        <label htmlFor="admin-program-keyword" className="text-label-13 text-muted">
          검색
        </label>
        {/* 검색용 입력칸. 안내 글자는 Figma 글자 "사찰 명 / 프로그램 명" 그대로 */}
        <input
          id="admin-program-keyword"
          name="keyword"
          defaultValue={values.keyword}
          type="search"
          placeholder="사찰 명 / 프로그램 명"
          className={inputClassName}
        />
      </div>

      {/* ── 운영 상태 선택칸 ── w-40: 160px */}
      <div className="flex w-40 flex-col gap-2">
        {/* 칸 이름표 (Figma 글자 "운영 상태") */}
        <label htmlFor="admin-program-status" className="text-label-13 text-muted">
          운영 상태
        </label>
        {/* 처음에는 "전체". .map() 으로 선택지마다 <option> 한 줄, key 는 겹치지 않는 label */}
        <SelectField id="admin-program-status" name="status" defaultValue={values.status}>
          {statusOptions.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>

      {/* ── 카테고리 선택칸 ── */}
      <div className="flex w-40 flex-col gap-2">
        {/* 칸 이름표 (Figma 글자 "카테고리") */}
        <label htmlFor="admin-program-category" className="text-label-13 text-muted">
          카테고리
        </label>
        {/* 처음에는 "전체". 선택지: 전체 / 템플스테이 / 사찰음식 / 마음챙김 / 선무도 / 그 밖의 수행 (★ 변경 #91) */}
        <SelectField id="admin-program-category" name="category" defaultValue={values.category}>
          {categoryOptions.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>

      {/* ── 검색 버튼 ── type="submit" 을 직접 줌 (팀 Button 기본은 "button"). 누르면 표를 거름. h-12 py-0: 높이 48px 맞춤  ★ 변경 (2026-12-06, 옛 #77 품질 정리 옮김) */}
      {/* ★ 변경: type="submit" — 누르면 form 이 주소 이동 */}
      <Button type="submit" className="h-12 py-0">
        검색
      </Button>
      {/* ★ 변경: [초기화] — 조건이 있을 때만, 조건 없는 주소로 */}
      {hasCondition && (
        <Link
          href="/programs"
          className="flex h-12 shrink-0 items-center rounded-md border border-border px-4 text-label-14 text-ink hover:bg-subtle"
        >
          초기화
        </Link>
      )}
    </form>
  );
}
