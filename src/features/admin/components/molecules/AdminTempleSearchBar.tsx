/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/molecules/AdminTempleSearchBar.tsx
 * 화면: 관리자 운영자 및 사찰 관리 → [등록 사찰] 탭 (/operators/temples) 요약 카드 아래의 "검색줄"
 *
 * ★ 변경 (2026-12-03, 검색·필터 실제 동작): "모양만"이던 검색줄이 이제 실제로 표를 거릅니다.
 *   - 바깥 div → <form method="get" action="/operators/temples">. 칸마다 name 을 붙여 [검색]을 누르면 주소 뒤에 ?조건=값 이 붙고,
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
 * - 등록된 사찰을 찾을 때 쓰는 검색줄입니다. (검색어 칸 + 선택칸 3개 + 등록 기간 + 검색 버튼)
 * - [검색]을 누르면 주소의 검색 조건이 바뀌고 표가 걸러집니다. (지금은 임시 데이터를 거름 — API 확정 후 서버 검색으로)  ★ 변경 (2026-12-06, 옛 #77 품질 정리 옮김)
 *   실제로 표가 걸러지고 정렬되는 동작은 API가 정해진 뒤 별도 Issue 에서 만듭니다. (Issue #37 범위 밖)
 *
 * [왜 molecules 인가]
 * - 입력칸·선택칸·버튼 같은 작은 요소를 "검색"이라는 하나의 역할로 묶은 부품이라 molecules 에 둡니다.
 *
 * [화면 배치 — Figma "4-1. 운영자 및 사찰 관리 (등록 사찰 목록)"]
 * - 흰 카드 안에 [검색] [지역] [운영 상태] [정렬] [등록 기간] [검색 버튼] 이 가로로 놓입니다.
 * - 각 칸 위에 작은 이름표(label)가 있습니다. Figma 는 칸 안 글자가 비어 있어, 안내 글자·선택지는 아래 [값의 출처]대로 정했습니다.
 * - Figma 의 "등록 기간"은 칸 하나로 그려져 있지만, 기간은 "언제부터 ~ 언제까지" 두 날짜가 필요해서
 *   날짜 칸 두 개(시작일 ~ 종료일)로 만들었습니다. (운영자 신청 탭 #20 의 "신청 기간"과 같은 판단)
 *
 * [값의 출처 — 기준: DDL로 데이터, Figma로 배치 (03_AI_RULES.md 8-7)]
 * - 운영 상태 ▼: value 는 DDL 영어 코드(PREPARING 등), 글자는 파일 1 의 한글 이름표 목록 → 표의 배지 글자와 항상 같음
 * - 지역 ▼: 파일 1 의 시·도 목록 17개 (DDL 은 "시·도 코드"인데 코드 목록이 없어 임시 — 팀 확인 필요)
 * - 정렬 ▼: Figma·DDL 모두 선택지가 없어 임시로 "최신 등록순 · 사찰명순" (팀 확인 필요)
 *
 * [작동 순서]
 * 1) 페이지(src/app/(admin)/operators/temples/page.tsx — 파일 7)가 요약 카드 아래에 이 부품을 놓습니다.
 * 2) 파일 1 의 목록들로 [{ value, label }] 모양의 선택지 목록을 만듭니다. (맨 앞에 "전체" 추가, 정렬은 "전체" 없음)
 * 3) 선택지 목록을 .map() 으로 <option> 들로 만들어 보여 줍니다.
 * 4) [검색]을 누르면 걸러진 목록이 표에 나옵니다.  ★ 변경 (2026-12-06, 옛 #77 품질 정리 옮김)
 *
 * [연결점]
 * - 가져다 쓰는 것:
 *     SelectField (src/shared/components/ui/SelectField.tsx — 팀 공용 선택칸, 쓰기만 하고 고치지 않음, admin README 규칙 5)
 *     Button (src/shared/components/ui/Button.tsx — 팀 공용 라임색 주요 버튼)
 *     adminTempleRegions, adminTempleStatusLabels, AdminTempleStatus (src/features/admin/types/admin-temple.ts — 파일 1)
 * - 이 부품을 부르는 곳: src/app/(admin)/operators/temples/page.tsx (파일 7)
 * - 본보기로 삼은 코드: src/features/admin/components/molecules/AdminOperatorApplicationSearchBar.tsx (#20 검색줄 — 같은 모양·크기)
 * - 쓰는 디자인 이름(globals.css): bg-surface, bg-white, border-border, rounded-xl, rounded-md, text-label-13, text-muted, text-ink, focus:border-primary
 *
 * - ★ 변경 (Issue #38): 1440px 화면에서 두 줄로 접히던 검색줄을 한 줄로 맞추려고 검색칸 최소 너비와 선택칸 3개 너비를 줄임
 * - ★ 변경 (2026-11-30): 날짜 칸 기본 너비 때문에 다시 접혀, xl 이상은 한 줄로 고정하고 날짜 칸은 144px 로 둠
 *
 * [Server Component]
 * - 'use client' 가 없습니다. 지금은 클릭·입력에 반응하는 코드가 없어서 서버에서 그려도 됩니다.
 * - 나중에 검색 동작을 붙일 때 Client Component 로 바꿀지 다시 정합니다.
 * ─────────────────────────────────────────────────────────────
 */

// 팀 공용 선택칸 부품 (default export 라서 { } 없이 가져옵니다)
// ★ 변경: [초기화] 링크
import Link from "next/link";
// ★ 변경: 검색 조건 모양 (모양만 쓰므로 import type)
import type { AdminTempleSearch } from "@/features/admin/utils/admin-list-search";
import SelectField from "@/shared/components/ui/SelectField";
// 팀 공용 라임색 버튼 부품
import Button from "@/shared/components/ui/Button";
// 파일 1 의 지역 목록(17개)과 운영 상태 한글 이름표 목록
import { adminTempleRegions, adminTempleStatusLabels } from "@/features/admin/types/admin-temple";
// 파일 1 의 운영 상태 값 종류(타입). 모양만 쓰므로 import type
import type { AdminTempleStatus } from "@/features/admin/types/admin-temple";

// 선택칸 맨 앞의 "전체" 한 줄. value 가 빈 글자("")면 "고르지 않음(전체)"이라는 뜻입니다.
const allOption = { value: "", label: "전체" };

// 지역 선택지: [전체, 서울, 부산, … 제주]
// 지역은 값과 화면 글자가 같아서(임시) value 와 label 에 같은 글자를 넣습니다.
const regionOptions = [
  allOption,
  ...adminTempleRegions.map((region) => ({ value: region, label: region })),
];

// 운영 상태 선택지: [전체, 준비 중, 운영 중, 비활성, 폐쇄]
// Object.keys(이름표 목록): 왼쪽 값들(PREPARING, ACTIVE, …)만 꺼냅니다.
// as AdminTempleStatus[]: "이 값들은 AdminTempleStatus 이다"라고 TypeScript 에 알려 줍니다. (아래에서 이름표를 찾을 때 오류가 나지 않게)
// .map(...): 값 하나하나를 { value: "ACTIVE", label: "운영 중" } 모양으로 바꿉니다.
const statusOptions = [
  allOption,
  ...(Object.keys(adminTempleStatusLabels) as AdminTempleStatus[]).map((status) => ({
    value: status,
    label: adminTempleStatusLabels[status],
  })),
];

// 정렬 선택지 (임시, 팀 확인 필요). 정렬은 "전체"가 없고 처음에는 "최신 등록순"
// value 는 나중에 API 에 보낼 정렬 이름 자리 (지금은 임시 이름)
const sortOptions = [
  // 등록일이 최근인 사찰부터 (임시 데이터의 순서와 같음)
  { value: "latest", label: "최신 등록순" },
  // 사찰명 가나다순
  { value: "name", label: "사찰명순" },
];

// 입력칸 공통 모양 (#20 검색줄과 같음): 높이 48px, 둥근 모서리, 테두리, 흰 배경, 누르면 테두리 딥그린
const inputClassName =
  "h-12 rounded-md border border-border bg-white px-3 text-sm text-ink outline-none focus:border-primary";

// 이름 붙여 내보내기: 페이지에서 import { AdminTempleSearchBar } 로 가져다 씁니다.
// ★ 변경: values = 지금 주소의 검색 조건 (칸에 다시 채울 값)
export function AdminTempleSearchBar({ values }: Readonly<{ values: AdminTempleSearch }>) {
  // ★ 변경: 조건이 하나라도 있으면 [초기화]를 보여 줌 (정렬은 기본값 latest 라 빼고 셈)
  const hasCondition = Object.entries(values).some(
    ([key, value]) => value !== "" && !(key === "sort" && value === "latest"),
  );
  // ★ 변경 (2026-12-04, 새 Admin #32 — [초기화] 뒤 검색칸 맞추기): 검색 조건 전체를 글자 하나로 만든 이름표.
  //   조건이 바뀌면(검색 · [초기화] · 뒤로 가기) 이름표가 달라져 React 가 검색줄을 새로 그림 → 칸이 주소의 조건과 같아짐
  const formKey = JSON.stringify(values);

  return (
    // 흰 카드 상자 (#20 검색줄과 같은 모양)
    // 좁은 화면은 flex-wrap 으로 다음 줄. xl(1280px) 이상은 flex-nowrap 으로 Figma 처럼 한 줄
    // ★ 변경: 날짜 칸은 브라우저 기본 최소 너비가 커서, 폭을 144px 로 고정해야 1440px 에서 한 줄이 됨
    // ★ 변경: div → form. method="get": 칸 값을 주소 뒤에 붙여 같은 화면으로 이동
    <form
      key={formKey}
      method="get"
      action="/operators/temples"
      role="search"
      aria-label="등록 사찰 검색"
      className="flex min-w-0 max-w-full flex-col gap-3 rounded-xl border border-border bg-surface p-5 sm:flex-row sm:flex-wrap sm:items-end xl:flex-nowrap"
    >
      {/* ── 검색어 칸 ── */}
      {/* min-w-0 flex-1: 남는 너비를 쓰되, 한 줄일 때는 다른 칸에 밀려 줄어들 수 있음 */}
      <div className="flex min-w-0 w-full basis-full flex-col gap-2 sm:flex-1 sm:basis-40">
        {/* label: 칸 이름표 (Figma 글자 "검색"). htmlFor 와 아래 input 의 id 가 같아야 서로 연결됩니다 */}
        <label htmlFor="admin-temple-keyword" className="text-label-13 text-muted">
          검색
        </label>
        {/* input type="search": 검색용 글자 입력칸 */}
        {/* placeholder: 칸이 비어 있을 때 흐린 안내 글자 (표의 칸 이름 기준, Figma 에는 안내 글자 없음) */}
        <input
          id="admin-temple-keyword"
          name="keyword"
          defaultValue={values.keyword}
          type="search"
          placeholder="사찰명 / 담당 운영자"
          className={inputClassName}
        />
      </div>

      {/* ── 지역 선택칸 ── */}
      {/* ★ 변경 (Issue #38): w-36(144px) → w-28(112px). 시·도 이름이 두 글자라 좁아도 "전체"·"서울" 등이 다 보임 */}
      <div className="flex w-full min-w-0 basis-[calc(50%-0.375rem)] flex-col gap-2 sm:w-28 sm:basis-auto sm:shrink-0">
        {/* 칸 이름표 (Figma 글자 "지역") */}
        <label htmlFor="admin-temple-region" className="text-label-13 text-muted">
          지역
        </label>
        {/* defaultValue="": 처음에는 "전체"가 골라져 있게 */}
        <SelectField id="admin-temple-region" name="region" defaultValue={values.region}>
          {/* .map(): 선택지 목록을 하나씩 꺼내 <option>(고를 수 있는 한 줄)으로 만듭니다 */}
          {/* key: React가 줄을 구분하는 이름표 (겹치지 않는 label 을 씀) */}
          {regionOptions.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>

      {/* ── 운영 상태 선택칸 ── */}
      {/* ★ 변경 (Issue #38): w-40(160px) → w-32(128px). 가장 긴 선택지 "운영 중"·"비활성"도 다 보임 */}
      <div className="flex w-full min-w-0 basis-[calc(50%-0.375rem)] flex-col gap-2 sm:w-32 sm:basis-auto sm:shrink-0">
        {/* 칸 이름표 (Figma 글자 "운영 상태") */}
        <label htmlFor="admin-temple-status" className="text-label-13 text-muted">
          운영 상태
        </label>
        {/* 처음에는 "전체". 선택지: 전체 / 준비 중 / 운영 중 / 비활성 / 폐쇄 */}
        <SelectField id="admin-temple-status" name="status" defaultValue={values.status}>
          {statusOptions.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>

      {/* ── 정렬 선택칸 ── */}
      {/* ★ 변경 (Issue #38): w-40(160px) → w-32(128px). "최신 등록순"이 화살표와 겹치지 않는 폭 */}
      <div className="flex w-full min-w-0 basis-[calc(50%-0.375rem)] flex-col gap-2 sm:w-32 sm:basis-auto sm:shrink-0">
        {/* 칸 이름표 (Figma 글자 "정렬") */}
        <label htmlFor="admin-temple-sort" className="text-label-13 text-muted">
          정렬
        </label>
        {/* defaultValue="latest": 처음에는 "최신 등록순" */}
        <SelectField id="admin-temple-sort" name="sort" defaultValue={values.sort}>
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>

      {/* ── 등록 기간 (시작일 ~ 종료일) ── */}
      {/* fieldset: 서로 관련된 입력칸 여러 개를 하나로 묶는 태그 (날짜 칸 2개를 "등록 기간" 하나로 묶음) */}
      {/* legend: fieldset 의 이름표. 화면 읽기 프로그램이 "등록 기간" 묶음이라고 읽어 줌 */}
      <fieldset className="flex min-w-0 w-full basis-full flex-col gap-2 sm:w-auto sm:shrink-0 sm:basis-auto">
        <legend className="mb-2 text-label-13 text-muted">등록 기간</legend>
        {/* 날짜 칸 2개와 "~" 를 가로로 나란히 (items-center: 세로 가운데 맞춤, gap-2: 사이 8px) */}
        <div className="flex items-center gap-2">
          {/* input type="date": 달력에서 날짜를 고르는 칸 (브라우저 기본 달력, 새 패키지 설치 없음) */}
          {/* aria-label: 칸마다 보이는 이름표가 없어서, 화면 읽기 프로그램용 이름을 따로 붙임 */}
          <input
            type="date"
            name="from"
            defaultValue={values.from}
            aria-label="등록 기간 시작일"
            className={`${inputClassName} min-w-0 flex-1 basis-[7.5rem] px-2`}
          />
          {/* 두 날짜 사이의 "~" (부터 ~ 까지). aria-hidden: 화면 읽기 프로그램은 읽지 않게 함 (꾸밈 글자) */}
          <span aria-hidden="true" className="text-muted">
            ~
          </span>
          {/* 종료일 칸 (시작일 칸과 같은 모양) */}
          <input
            type="date"
            name="to"
            defaultValue={values.to}
            aria-label="등록 기간 종료일"
            className={`${inputClassName} min-w-0 flex-1 basis-[7.5rem] px-2`}
          />
        </div>
      </fieldset>

      {/* ── 검색 버튼 ── */}
      {/* 팀 Button 기본은 type="button" 이라 아래에서 type="submit" 을 직접 줌 → 누르면 표를 거름  ★ 변경 (2026-12-06, 옛 #77 품질 정리 옮김) */}
      {/* h-12 py-0: 다른 칸과 높이(48px)를 맞춤 */}
      {/* ★ 변경: type="submit" — 누르면 form 이 주소 이동 */}
      <Button type="submit" className="h-12 shrink-0 px-5 py-0">
        검색
      </Button>
      {/* ★ 변경: [초기화] — 조건이 있을 때만, 조건 없는 주소로 */}
      {hasCondition && (
        <Link
          href="/operators/temples"
          className="flex h-12 shrink-0 items-center rounded-md border border-border px-4 text-label-14 text-ink hover:bg-subtle"
        >
          초기화
        </Link>
      )}
    </form>
  );
}
