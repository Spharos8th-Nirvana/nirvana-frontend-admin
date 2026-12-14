/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/molecules/AdminOperatorApplicationSearchBar.tsx
 * 화면: 관리자 운영자 및 사찰 관리 (/operators) → [운영자 신청] 탭 맨 위의 "검색줄"
 *
 * ★ 변경 (2026-12-03, 검색·필터 실제 동작): "모양만"이던 검색줄이 이제 실제로 표를 거릅니다.
 *   - 바깥 div → <form method="get" action="/operators">. 칸마다 name 을 붙여 [검색]을 누르면 주소 뒤에 ?조건=값 이 붙고,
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
 * - 입점 신청을 찾을 때 쓰는 검색줄입니다. (검색어 칸 + 선택칸 2개 + 신청 기간 + 검색 버튼)
 * - [검색]을 누르면 주소의 검색 조건이 바뀌고 표가 걸러집니다. (지금은 임시 데이터를 거름 — API 확정 후 서버 검색으로)  ★ 변경 (2026-12-06, 옛 #77 품질 정리 옮김)
 *   실제로 표가 걸러지는 동작은 API가 정해진 뒤 별도 Issue 에서 만듭니다. (Issue #20 범위 밖)
 *
 * [왜 molecules 인가]
 * - 입력칸·선택칸·버튼 같은 작은 요소를 "검색"이라는 하나의 역할로 묶은 부품이라 molecules 에 둡니다.
 *
 * [화면 배치 — Figma "4. 운영자 및 사찰 관리" (refs\4. 운영자 및 사찰 관리.png)]
 * - 흰 카드 안에 [검색] [API 확인 결과] [승인 상태] [신청 기간] [검색 버튼] 이 가로로 놓입니다.
 * - 각 칸 위에 작은 이름표(label)가 있습니다.
 * - Figma 의 "신청 기간"은 칸 하나로 그려져 있지만, 기간은 "언제부터 ~ 언제까지" 두 날짜가 필요해서
 *   날짜 칸 두 개(시작일 ~ 종료일)로 만들었습니다. (판단, 팀 확인 필요)
 *
 * [선택칸 값 — 기준: DDL로 데이터, Figma로 배치 (03_AI_RULES.md 8-7)]
 * - 선택칸의 value(컴퓨터가 쓰는 값)는 DDL 영어 코드 (예: "PENDING")
 * - 선택칸의 글자(화면에 보이는 글자)는 파일 1 의 한글 이름표 목록 (예: "대기")
 * - 이름표 목록을 그대로 가져다 쓰기 때문에, 표의 배지 글자와 검색줄 글자가 항상 같습니다. (한곳만 고치면 됨)
 *
 * [작동 순서]
 * 1) 페이지(src/app/(admin)/operators/page.tsx — 파일 8)가 탭 줄 아래에 이 부품을 놓습니다.
 * 2) 파일 1 의 이름표 목록을 [{ value, label }] 모양의 선택지 목록으로 바꿉니다. (맨 앞에 "전체" 추가)
 * 3) 선택지 목록을 .map() 으로 <option> 들로 만들어 보여 줍니다.
 * 4) [검색]을 누르면 걸러진 목록이 표에 나옵니다.  ★ 변경 (2026-12-06, 옛 #77 품질 정리 옮김)
 *
 * [연결점]
 * - 가져다 쓰는 것:
 *     SelectField (src/shared/components/ui/SelectField.tsx — 팀 공용 선택칸, 쓰기만 하고 고치지 않음, admin README 규칙 5)
 *     Button (src/shared/components/ui/Button.tsx — 팀 공용 라임색 주요 버튼)
 *     adminApiFailureTypeLabels, adminApprovalStatusLabels 와 그 타입
 *       (src/features/admin/types/admin-operator-application.ts — 파일 1)
 * - 이 부품을 부르는 곳: src/app/(admin)/operators/page.tsx (파일 8)
 * - 본보기로 삼은 코드: src/features/admin/components/molecules/AdminMemberSearchBar.tsx (회원 관리 검색줄 — 같은 모양·크기)
 * - 쓰는 디자인 이름: bg-surface, border-border, rounded-xl, text-label-13, text-muted, text-ink, focus:border-primary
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
import type { AdminApplicationSearch } from "@/features/admin/utils/admin-list-search";
import SelectField from "@/shared/components/ui/SelectField";
// 팀 공용 라임색 버튼 부품
import Button from "@/shared/components/ui/Button";
// 파일 1 의 한글 이름표 목록 2개 (값 → 화면 글자)
import {
  adminApiFailureTypeLabels,
  adminApprovalStatusLabels,
} from "@/features/admin/types/admin-operator-application";
// 파일 1 의 값 종류(타입) 2개. 모양만 쓰므로 import type
import type {
  AdminApiFailureType,
  AdminApprovalStatus,
} from "@/features/admin/types/admin-operator-application";

// 선택칸 맨 앞의 "전체" 한 줄. value 가 빈 글자("")면 "고르지 않음(전체)"이라는 뜻입니다.
const allOption = { value: "", label: "전체" };

// API 확인 결과 선택지: [전체, 확인 결과 미제공, 조회 실패, 고유번호 미지원]
// ★ 변경 (2026-12-11, #96): 이름표 목록에 "확인 결과 미제공"(NOT_PROVIDED)이 더해져 선택지에도 자동으로 들어감 (이 파일 코드는 그대로)
// Object.keys(이름표 목록): 목록의 왼쪽 값들(API_ERROR, UNSUPPORTED)만 꺼냅니다.
// as AdminApiFailureType[]: "이 값들은 AdminApiFailureType 이다"라고 TypeScript에 알려 줍니다.
//   (Object.keys 는 원래 그냥 글자 목록으로 돌려주기 때문에, 아래에서 이름표를 찾을 때 오류가 나지 않게 하려는 것)
// .map(...): 값 하나하나를 { value: "API_ERROR", label: "조회 실패" } 모양으로 바꿉니다.
const apiFailureTypeOptions = [
  allOption,
  ...(Object.keys(adminApiFailureTypeLabels) as AdminApiFailureType[]).map((type) => ({
    value: type,
    label: adminApiFailureTypeLabels[type],
  })),
];

// 승인 상태 선택지: [전체, 대기, 승인, 반려] — 만드는 방법은 바로 위와 같습니다.
// ... (펼치기): 바뀐 목록의 칸들을 allOption 뒤에 그대로 이어 붙입니다.
const approvalStatusOptions = [
  allOption,
  ...(Object.keys(adminApprovalStatusLabels) as AdminApprovalStatus[]).map((status) => ({
    value: status,
    label: adminApprovalStatusLabels[status],
  })),
];

// 이름 붙여 내보내기: 페이지에서 import { AdminOperatorApplicationSearchBar } 로 가져다 씁니다.
// ★ 변경: values = 지금 주소의 검색 조건 (칸에 다시 채울 값)
export function AdminOperatorApplicationSearchBar({
  values,
}: Readonly<{ values: AdminApplicationSearch }>) {
  // ★ 변경: 조건이 하나라도 있으면 [초기화]를 보여 줌 (정렬은 기본값 latest 라 빼고 셈)
  const hasCondition = Object.entries(values).some(
    ([key, value]) => value !== "" && !(key === "sort" && value === "latest"),
  );
  // ★ 변경 (2026-12-04, 새 Admin #32 — [초기화] 뒤 검색칸 맞추기): 검색 조건 전체를 글자 하나로 만든 이름표.
  //   조건이 바뀌면(검색 · [초기화] · 뒤로 가기) 이름표가 달라져 React 가 검색줄을 새로 그림 → 칸이 주소의 조건과 같아짐
  const formKey = JSON.stringify(values);

  return (
    // 흰 카드 상자 (회원 관리 검색줄과 같은 모양)
    // flex flex-wrap: 칸들을 가로로 나란히, 화면이 좁으면 다음 줄로 넘김
    // items-end: 칸들의 아래쪽(입력칸·버튼)을 한 줄로 맞춤
    // gap-4: 칸 사이 16px, rounded-xl: 모서리 둥글게, border: 테두리, p-5: 안쪽 여백 20px
    // ★ 변경: div → form. method="get": 칸 값을 주소 뒤에 붙여 같은 화면으로 이동
    <form
      key={formKey}
      method="get"
      action="/operators"
      role="search"
      aria-label="운영자 신청 검색"
      className="flex min-w-0 max-w-full flex-col gap-4 rounded-xl border border-border bg-surface p-5 sm:flex-row sm:flex-wrap sm:items-end"
    >
      {/* ── 검색어 칸 ── */}
      {/* flex-1: 남는 너비를 이 칸이 가장 많이 차지, min-w-60: 최소 240px */}
      <div className="flex min-w-0 w-full basis-full flex-col gap-2 sm:min-w-60 sm:flex-1">
        {/* label: 칸 이름표 (Figma 글자 "검색"). htmlFor 와 아래 input 의 id 가 같아야 서로 연결됩니다 */}
        <label htmlFor="admin-operator-application-keyword" className="text-label-13 text-muted">
          검색
        </label>
        {/* input type="search": 검색용 글자 입력칸 */}
        {/* placeholder: 칸이 비어 있을 때 흐리게 보이는 안내 글자 (표의 칸 이름 기준, Figma 에는 안내 글자 없음) */}
        {/* h-12 rounded-md border px-3: 팀 SelectField 와 같은 높이·모양으로 맞춤 */}
        {/* ★ 변경 (#122): flex-1 basis-[7.5rem] 를 뺌 — 세로 묶음 안이라 basis 가 높이(120px)로 먹혀 칸이 두 배로 보였음 */}
        <input
          id="admin-operator-application-keyword"
          name="keyword"
          defaultValue={values.keyword}
          type="search"
          placeholder="대표자명 / 등록번호 / 사업자명"
          className="h-12 w-full min-w-0 rounded-md border border-border bg-white px-2 text-sm text-ink outline-none focus:border-primary"
        />
      </div>

      {/* ── API 확인 결과 선택칸 ── */}
      {/* w-40: 너비 160px */}
      <div className="flex w-full min-w-0 basis-[calc(50%-0.5rem)] flex-col gap-2 sm:w-40 sm:basis-auto">
        {/* 칸 이름표 (Figma 글자 "API 확인 결과") */}
        <label htmlFor="admin-operator-application-api-result" className="text-label-13 text-muted">
          API 확인 결과
        </label>
        {/* defaultValue="": 처음에는 "전체"가 골라져 있게 */}
        <SelectField
          id="admin-operator-application-api-result"
          name="api"
          defaultValue={values.api}
        >
          {/* .map(): 선택지 목록을 하나씩 꺼내 <option>(고를 수 있는 한 줄)으로 만듭니다 */}
          {/* key: React가 줄을 구분하는 이름표 (겹치지 않는 label 을 씀) */}
          {apiFailureTypeOptions.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>

      {/* ── 승인 상태 선택칸 ── */}
      <div className="flex w-full min-w-0 basis-[calc(50%-0.5rem)] flex-col gap-2 sm:w-40 sm:basis-auto">
        {/* 칸 이름표 (Figma 글자 "승인 상태") */}
        <label htmlFor="admin-operator-application-status" className="text-label-13 text-muted">
          승인 상태
        </label>
        {/* 처음에는 "전체" */}
        <SelectField
          id="admin-operator-application-status"
          name="status"
          defaultValue={values.status}
        >
          {/* 선택지: 전체 / 대기 / 승인 / 반려 */}
          {approvalStatusOptions.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>

      {/* ── 신청 기간 (시작일 ~ 종료일) ── */}
      {/* fieldset: 서로 관련된 입력칸 여러 개를 하나로 묶는 태그 (날짜 칸 2개를 "신청 기간" 하나로 묶음) */}
      {/* legend: fieldset 의 이름표. 화면 읽기 프로그램이 "신청 기간" 묶음이라고 읽어 줌 */}
      <fieldset className="flex min-w-0 w-full basis-full flex-col gap-2">
        <legend className="mb-2 text-label-13 text-muted">신청 기간</legend>
        {/* 날짜 칸 2개와 "~" 를 가로로 나란히 (items-center: 세로 가운데 맞춤, gap-2: 사이 8px) */}
        <div className="flex min-w-0 items-center gap-2">
          {/* input type="date": 달력에서 날짜를 고르는 칸 (브라우저 기본 달력 사용, 새 패키지 설치 없음) */}
          {/* aria-label: 칸마다 보이는 이름표가 없어서, 화면 읽기 프로그램용 이름을 따로 붙임 */}
          <input
            type="date"
            name="from"
            defaultValue={values.from}
            aria-label="신청 기간 시작일"
            className="h-12 min-w-0 flex-1 basis-[7.5rem] rounded-md border border-border bg-white px-2 text-sm text-ink outline-none focus:border-primary"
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
            aria-label="신청 기간 종료일"
            className="h-12 min-w-0 flex-1 basis-[7.5rem] rounded-md border border-border bg-white px-2 text-sm text-ink outline-none focus:border-primary"
          />
        </div>
      </fieldset>

      {/* ── 검색 버튼 ── */}
      {/* 팀 Button 기본은 type="button" 이라 아래에서 type="submit" 을 직접 줌 → 누르면 표를 거름  ★ 변경 (2026-12-06, 옛 #77 품질 정리 옮김) */}
      {/* h-12 py-0: 다른 칸과 높이(48px)를 맞춤 */}
      {/* ★ 변경: type="submit" — 누르면 form 이 주소 이동 */}
      <Button type="submit" className="h-12 py-0">
        검색
      </Button>
      {/* ★ 변경: [초기화] — 조건이 있을 때만, 조건 없는 주소로 */}
      {hasCondition && (
        <Link
          href="/operators"
          className="flex h-12 shrink-0 items-center rounded-md border border-border px-4 text-label-14 text-ink hover:bg-subtle"
        >
          초기화
        </Link>
      )}
    </form>
  );
}
