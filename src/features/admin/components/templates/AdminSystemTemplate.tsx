/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminSystemTemplate.tsx
 * 화면: 관리자 시스템 관리 (/system) 검색줄 + "주요 처리 이력" 표 묶음
 * ─────────────────────────────────────────────────────────────
 *
 * ★ 옮김 (2026-12-04, 새 Admin #30): 원본 저장소 #78 (커밋 c7ffd3a) 의 변경을 그대로 옮김. 주소만 /admin/system → /system
 * ★ 변경 (2026-12-03, 시스템 화면 주소 검색): 다른 관리자 화면 7곳(#71)과 같은 "주소 검색" 방식으로 바꿨습니다.
 *   - 전에는 이 파일이 검색 조건을 브라우저 기억(useState)에만 두고 걸렀습니다.
 *     그래서 새로고침하면 조건이 사라지고, 주소를 다른 사람에게 보내도 같은 결과가 나오지 않았습니다.
 *   - 이제 [검색]을 누르면 주소가 /system?kind=…&from=…&to=…&target=… 로 바뀌고,
 *     page.tsx(서버)가 utils/admin-list-search.ts 의 parseHistorySearch · filterHistories 로 걸러 넘깁니다.
 *   - 그래서 이 파일은 그리기만 하게 되어 'use client' 를 뺐습니다. (useState · onChange · onSubmit 삭제)
 *   - 칸 이름표·배치·색은 그대로. [초기화] 링크를 더했습니다 (다른 화면과 같음).
 *
 * [이 파일은 무엇인가]
 * - 검색줄(구분 / 기간 / 대상 ID / [검색] / [초기화])과 처리 이력 표를 묶은 부품입니다.
 * - ★ 변경: 검색 조건은 주소에 있습니다. 이 부품은 지금 조건(values)을 칸에 다시 채우고, 걸러진 목록을 표에 넘깁니다.
 *
 * [화면 배치 — Figma "17. 시스템 관리 (처리 이력)"]
 * - 위: 흰 카드 검색줄 — 구분 ▼ / 기간(시작일 ~ 끝일) / 대상 ID / [검색]
 *   · Figma 의 "기간" 빈 칸 하나는 날짜 두 칸(시작·끝)으로 나눴습니다. (판단 — 날짜를 골라야 걸러지므로)
 * - 아래: 주요 처리 이력 표 (organisms/AdminProcessHistoryTable.tsx)
 *
 * [작동 순서]  ★ 변경
 * 1) page.tsx 가 주소의 조건(values)과 걸러진 이력(histories)을 넘김
 * 2) 칸마다 defaultValue 로 지금 조건을 채움 (처음엔 모두 빈 값 = 전체)
 * 3) [검색](submit) → 브라우저가 칸 값을 주소 뒤에 붙여 같은 주소로 이동 (JavaScript 없이도 동작)
 * 4) page.tsx 가 다시 그려지며 걸러진 이력만 표에 나옴. 새로고침해도 조건이 남음
 * - 지금은 임시 데이터 안에서만 거릅니다. API 가 생기면 조건을 서버에 보내는 방식으로 바꿉니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminProcessHistoryTable (organisms), 이력 타입·이름표 (types/admin-system-history.ts),
 *   검색 조건 모양 AdminHistorySearch (utils/admin-list-search.ts) ★ 변경, SelectField (팀 공용, 쓰기만), Link ([초기화])
 * - 이 부품을 부르는 곳: src/app/(admin)/system/page.tsx
 * - 본보기: molecules/AdminReportSearchBar.tsx (#71 — 기간 날짜 두 칸 + 주소 검색)  ★ 변경
 *
 * [Server Component]  ★ 변경
 * - 'use client' 없음. 검색은 브라우저의 기본 form 동작(주소 이동)으로 하므로 기억할 것이 없습니다.
 * ★ 변경 (2026-12-08): 390px 에서 기간 날짜 칸이 카드 밖으로 넘치지 않게 검색줄을 세로로 쌓고 날짜 칸 min-w-0 적용.
 * ─────────────────────────────────────────────────────────────
 */

// ★ 변경: [초기화] 링크
import Link from "next/link";
// 처리 이력 표 (organisms)
import { AdminProcessHistoryTable } from "@/features/admin/components/organisms/AdminProcessHistoryTable";
// 구분 이름표(값)와 모양(type)
import {
  adminHistoryKindLabels,
  type AdminHistoryKind,
  type AdminProcessHistory,
} from "@/features/admin/types/admin-system-history";
// ★ 변경: 검색 조건 모양 (모양만 쓰므로 import type)
import type { AdminHistorySearch } from "@/features/admin/utils/admin-list-search";
// 팀 공용 선택칸 (구분 ▼)
import SelectField from "@/shared/components/ui/SelectField";

// 받는 값
// histories: ★ 변경 — 이미 걸러진 처리 이력 (page.tsx 가 거름)
// values: ★ 변경 — 지금 주소의 검색 조건 (칸에 다시 채울 값)
type AdminSystemTemplateProps = Readonly<{
  histories: AdminProcessHistory[];
  values: AdminHistorySearch;
}>;

// 글자·날짜 입력칸 / 칸 이름표 공통 모양 (다른 관리자 검색줄과 같음)
const inputClassName =
  "h-12 w-full rounded-md border border-border bg-white px-3 text-sm text-ink outline-none focus:border-primary";
const labelClassName = "text-label-13 font-bold text-ink";

// 이름 붙여 내보내기
export function AdminSystemTemplate({ histories, values }: AdminSystemTemplateProps) {
  // ★ 변경: 조건이 하나라도 있으면 [초기화]를 보여 줌
  const hasCondition = Object.values(values).some((value) => value !== "");
  // ★ 변경 (2026-12-04, 새 Admin #30): 검색 조건으로 만든 "이름표" — 조건이 바뀌면 검색줄을 새로 그리게 함.
  //   [초기화]는 페이지를 다시 불러오지 않고 주소만 바꾸는데(Next.js Link), 이미 화면에 있는 선택칸(select)은
  //   React 가 처음 값(defaultValue)을 다시 넣지 않아서, 표는 전체인데 [구분]은 예전 값("결제")으로 남는 문제가
  //   Orca 확인에서 나왔음. 이름표(key)가 바뀌면 React 가 검색줄을 새로 만들어 칸이 주소의 조건과 같아짐
  const formKey = [values.kind, values.from, values.to, values.target].join("|");

  return (
    // 검색줄 → 표를 위에서 아래로, 사이 24px
    <div className="flex flex-col gap-6">
      {/* 검색줄: ★ 변경 method="get" — [검색]을 누르면 칸 값을 주소 뒤(?kind=…)에 붙여 같은 화면으로 이동 */}
      {/* role="search": 화면 읽기 프로그램에 "검색 영역"이라고 알림 */}
      {/* ★ 변경 (2026-12-04): key={formKey} — 주소의 조건이 바뀌면 검색줄을 새로 그림 (위 설명) */}
      <form
        key={formKey}
        method="get"
        action="/system"
        role="search"
        aria-label="처리 이력 검색"
        className="flex min-w-0 max-w-full flex-col gap-3 rounded-xl border border-border bg-surface p-5 sm:flex-row sm:flex-wrap sm:items-end"
      >
        {/* 구분 ▼: 전체 + DDL 에 기록이 있는 4가지 (권한 변경은 기록 표가 없어 없음). name="kind" ★ 변경 */}
        <label className="flex w-full min-w-0 basis-full flex-col gap-2 sm:w-40 sm:basis-auto">
          <span className={labelClassName}>구분</span>
          <SelectField aria-label="구분" name="kind" defaultValue={values.kind}>
            <option value="">전체</option>
            {(Object.keys(adminHistoryKindLabels) as AdminHistoryKind[]).map((kind) => (
              <option key={kind} value={kind}>
                {adminHistoryKindLabels[kind]}
              </option>
            ))}
          </SelectField>
        </label>

        {/* 기간: 시작일 ~ 끝일 (날짜 고르기 칸). 남는 너비를 나눠 씀. name="from" · "to" ★ 변경 */}
        <fieldset className="flex min-w-0 w-full basis-full flex-col gap-2 sm:min-w-72 sm:flex-1">
          <legend className={`${labelClassName} mb-2`}>기간</legend>
          <div className="flex min-w-0 items-center gap-2">
            <input
              type="date"
              name="from"
              aria-label="기간 시작일"
              defaultValue={values.from}
              className={`${inputClassName} min-w-0 flex-1 basis-[7.5rem] px-2`}
            />
            {/* 두 칸 사이 물결 */}
            <span aria-hidden="true" className="text-muted">
              ~
            </span>
            <input
              type="date"
              name="to"
              aria-label="기간 끝일"
              defaultValue={values.to}
              className={`${inputClassName} min-w-0 flex-1 basis-[7.5rem] px-2`}
            />
          </div>
        </fieldset>

        {/* 대상 ID: 글자가 들어 있으면 찾음. name="target" ★ 변경 */}
        <label className="flex min-w-0 w-full basis-full flex-col gap-2 sm:min-w-48 sm:flex-1">
          <span className={labelClassName}>대상 ID</span>
          <input
            type="search"
            name="target"
            placeholder="예: BK-1042"
            defaultValue={values.target}
            maxLength={100}
            className={`${inputClassName} min-w-0 flex-1 basis-[7.5rem] px-2`}
          />
        </label>

        {/* [검색]: form 제출 → 주소 이동 ★ 변경 */}
        <button
          type="submit"
          className="h-12 shrink-0 rounded-md bg-primary px-5 text-label-14 font-bold text-white hover:bg-primary-hover"
        >
          검색
        </button>

        {/* ★ 변경: [초기화] — 조건이 있을 때만, 조건 없는 주소로 (다른 관리자 검색줄과 같은 모양) */}
        {hasCondition && (
          <Link
            href="/system"
            className="flex h-12 shrink-0 items-center rounded-md border border-border px-4 text-label-14 text-ink hover:bg-subtle"
          >
            초기화
          </Link>
        )}
      </form>

      {/* 걸러진 처리 이력 표 (없으면 표 안에 "결과 없음" 줄) */}
      <AdminProcessHistoryTable histories={histories} />
    </div>
  );
}
