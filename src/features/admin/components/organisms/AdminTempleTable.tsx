/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminTempleTable.tsx
 * 화면: 관리자 운영자 및 사찰 관리 → [등록 사찰] 탭 (/operators/temples) 검색줄 아래의 "등록된 사찰" 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 플랫폼에 등록된 사찰 목록을 표로 보여 주는 부품입니다.
 * - ★ 변경 (2026-12-11, #98): 서버에서 받은 목록이면 줄마다 [상세](링크)와 [운영 중지]가 있습니다.
 *     [상세] → 주소 ?temple=<번호>#temple-detail → page.tsx 가 사찰 상세 API 로 표 아래 "사찰 상세" 칸을 채움 (검색 조건 유지)
 *     [운영 중지] → 사유 입력 대화상자 (molecules/AdminTempleSuspendControl.tsx) — 운영 중이고 전환 중이 아닌 사찰만
 *   임시 목록(서버 연결 실패)이면 예전처럼 [상세]가 잠겨 있습니다. (임시 번호로 서버 상세를 부를 수 없어서)
 * - 예전 메모: "DDL TEM-S-006 플랫폼 관리자 상태 변경 없음 (#37 팀 확인 요청)" 때문에 상태 변경 버튼을 만들지 않았으나,
 *   Swagger 에 관리자 전용 PATCH /api/v1/admin/temples/{templeUuid}/status (사유 필수) 가 생겨 "중지"만 붙였습니다.
 *
 * [왜 organisms 인가]
 * - 제목 + 표 + 배지 + 버튼 + 페이지 번호를 묶어 "사찰 목록"이라는 큰 덩어리 하나를 이루는 부품이라 organisms 에 둡니다.
 *
 * [화면 배치 — Figma "4-1. 운영자 및 사찰 관리 (등록 사찰 목록)"]
 * - 흰 카드 안 맨 위에 제목 "등록된 사찰"
 * - 표 칸: 사찰 / 지역 / 담당 운영자 / 프로그램 수 / 운영 상태 / 등록일 / (버튼) — Figma 순서 그대로
 * - 표 아래: 왼쪽 "총 N건", 가운데 페이지 번호, 오른쪽 작은 칸 (#20 처럼 "20개씩" 칸으로 둠)
 *
 * [배지 색 — Figma 기준]
 * - 비활성·폐쇄 = 진한 배지 (Figma 의 검은 배지), 준비 중·운영 중 = 테두리만
 *   → 관리자가 눈여겨봐야 할 "멈춘 사찰"이 눈에 띄게
 * - "전환 중"(DDL statusChanging = true): Figma 에 없는 값이라 배지 옆에 작은 흐린 글자로만 덧붙임 (규칙: DDL에 있고 Figma에 없으면 DDL대로 + 주석)
 *
 * [#18 에서 배운 것 반영]
 * - #18 회원 표는 넓은 화면에서도 이름 칸이 좁아져 글자가 한 글자씩 줄바꿈됐습니다.
 *   이 표는 사찰명·지역·담당 운영자·등록일·버튼 칸에 whitespace-nowrap(줄바꿈 안 함)을 주고,
 *   그래도 넘치면 표만 옆으로 스크롤되게 했습니다.
 *
 * [작동 순서]
 * 1) 페이지(src/app/(admin)/operators/temples/page.tsx — 파일 7)가 사찰 목록을 temples 로 넘겨줍니다.
 * 2) 사찰 목록을 .map() 으로 한 곳씩 꺼내 표의 줄(tr)로 그립니다.
 * 3) 운영 상태 값(예: "ACTIVE")은 파일 1 의 이름표 목록으로 한글("운영 중")로 바꿔 배지로 그립니다.
 * 4) 표 아래 "총 N건"은 목록에 든 사찰 수입니다. (요약 카드의 "전체 사찰"과 같은 숫자)
 *
 * [연결점]
 * - 가져다 쓰는 것:
 *     AdminTemple 타입, adminTempleStatusLabels (src/features/admin/types/admin-temple.ts — 파일 1)
 *     SelectField (src/shared/components/ui/SelectField.tsx — 팀 공용 선택칸, 쓰기만 함)
 * - 이 부품을 부르는 곳: src/app/(admin)/operators/temples/page.tsx (파일 7)
 * - 함께 동작하는 파일: AdminTempleSummaryCards.tsx (파일 4, 같은 목록으로 숫자를 셈)
 * - 본보기로 삼은 코드: src/features/admin/components/organisms/AdminOperatorApplicationTable.tsx (#20 신청 표 — 같은 모양·배지)
 * - 쓰는 디자인 이름(globals.css): bg-surface, bg-subtle, border-border, text-ink, text-muted, bg-primary, text-white,
 *   text-label-12, text-label-13, text-label-14, text-body-15, hover:bg-subtle
 *
 * [Server Component]
 * - 'use client' 가 없습니다. 표 · [상세] 링크는 서버에서 그리고,
 *   ★ 변경 (#98): [운영 중지] 대화상자(AdminTempleSuspendControl)만 그 파일 안에서 Client Component 입니다.
 * ─────────────────────────────────────────────────────────────
 */

// ★ 변경 (#98): [상세]를 Next.js 링크로
import Link from "next/link";

// 사찰 한 곳의 "모양(타입)" — props 의 모양을 정할 때 씁니다. (모양만 쓰므로 import type)
import type { AdminTemple } from "@/features/admin/types/admin-temple";
// 운영 상태 영어 코드 → 한글 글자 이름표 목록 (배지 글자에 씀)
import { adminTempleStatusLabels } from "@/features/admin/types/admin-temple";
// 팀 공용 선택칸 ("20개씩" 고르는 칸)
import SelectField from "@/shared/components/ui/SelectField";
// ★ 변경 (#98): [운영 중지] 버튼 + 사유 대화상자
import { AdminTempleSuspendControl } from "../molecules/AdminTempleSuspendControl";

// 이 부품이 받는 값(props)의 모양: temples = 표에 보여 줄 사찰 목록
// Readonly: 받은 값을 이 부품 안에서 함부로 바꾸지 못하게 막음 (팀 코드와 같은 방식)
type AdminTempleTableProps = Readonly<{
  temples: AdminTemple[];
  // ★ 변경 (#98): 서버 목록인지 (false 면 [상세] 잠금 · [운영 중지] 없음)
  apiConnected: boolean;
  // ★ 변경 (#98): 주소 ?temple= 의 사찰 번호 (소문자, 없으면 빈 글자) → 고른 줄 표시
  // searchQuery: [상세] 를 눌러도 유지할 검색 조건
  selectedTempleId: string;
  searchQuery: Record<string, string>;
}>;

// 표 맨 위 칸 이름들 (순서 = 화면에 보이는 순서, Figma 와 같음). 마지막 "관리"는 버튼 칸
// (Figma 버튼 칸은 제목이 비어 있지만, #20 표와 맞추고 화면 읽기 프로그램이 칸 이름을 읽을 수 있게 "관리"로 둠)
const columnTitles = ["사찰", "지역", "담당 운영자", "프로그램 수", "운영 상태", "등록일", "관리"];

// 동그란 이름표(배지)의 공통 모양: 둥글게(rounded-full), 좌우 여백, 작은 글자, 줄바꿈 안 함 (#20 과 같음)
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
// 눈에 띄는 진한 배지 (딥그린 배경 + 흰 글자) — Figma 의 검은 배지 자리 (비활성·폐쇄)
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
// 보통 배지 (테두리만) — Figma 의 테두리 배지 자리 (준비 중·운영 중)
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;

// 표 안 작은 버튼의 공통 모양 (테두리 + 작은 글자). 마우스를 올리면 연한 배경 (#20 과 같음)
const smallButtonClassName =
  "rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-60";
// ★ 변경 (2026-12-11, #98): [상세] 잠금 이유 — 이제 상세가 있으므로 "준비 중" 대신 "서버 목록일 때만"
//   (예전: "사찰 상세 화면은 준비 중이에요." — 2026-12-03 · 12-08 #60)
const DETAIL_UNAVAILABLE = "서버에서 사찰 목록을 불러온 경우 상세를 열 수 있습니다.";

const actionHeaderClassName =
  "sticky right-0 z-20 bg-subtle px-3 py-3 text-label-13 font-bold whitespace-nowrap shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";
const actionCellClassName =
  "sticky right-0 z-10 bg-surface px-3 py-3 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";

// 이름 붙여 내보내기: 페이지에서 import { AdminTempleTable } 로 가져다 씁니다.
export function AdminTempleTable({
  temples,
  apiConnected,
  selectedTempleId,
  searchQuery,
}: AdminTempleTableProps) {
  return (
    // 흰 카드 상자 (검색줄과 같은 모양): 테두리, 둥근 모서리, 안쪽 여백 20px
    // section + aria-labelledby: 아래 h2 제목(id)을 이 영역의 이름으로 씀 (화면 읽기 프로그램용)
    <section
      aria-labelledby="admin-temple-table-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* ── 제목 ── h2: 페이지 제목(h1) 아래 단계의 소제목 (Figma 글자 "등록된 사찰") */}
      <h2 id="admin-temple-table-title" className="mb-4 text-body-15 font-bold text-ink">
        등록된 사찰
      </h2>

      {/* ── 표 ── */}
      {/* [상세] 잠금 이유를 화면 읽기 프로그램에 (aria-describedby 로 가리킴, 2026-12-05 #42). ★ 변경 (#98): 임시 목록일 때만 */}
      {!apiConnected && (
        <span id="admin-temple-detail-note" className="sr-only">
          {DETAIL_UNAVAILABLE}
        </span>
      )}

      <p className="mb-2 text-label-12 text-muted md:hidden">
        오른쪽 관리 칸은 화면에 고정되어 있어요. 앞쪽 칸은 표를 옆으로 밀면 볼 수 있어요.
      </p>

      {/* overflow-x-auto: 화면이 좁아 표가 넘치면 표만 옆으로 스크롤 (페이지 전체가 밀리지 않게) */}
      <div className="overflow-x-auto">
        {/* table: 표, w-full: 카드 너비 꽉 채움, text-left: 글자 왼쪽 정렬 */}
        <table className="w-full text-left text-label-14 text-ink">
          {/* thead: 표의 머리(칸 이름 줄), bg-subtle: 연한 배경 (Figma 의 회색 머리줄) */}
          <thead className="bg-subtle">
            <tr>
              {/* columnTitles 를 하나씩 꺼내 칸 이름(th)으로 만듦 */}
              {/* scope="col": "이 칸은 세로줄의 제목"이라는 표시 (화면 읽기 프로그램용) */}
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

          {/* tbody: 표의 몸통(사찰 줄들) */}
          <tbody>
            {/* ★ 변경 (2026-12-03, 검색·필터): 검색 결과가 없으면 한 줄 안내 (표 칸 전체를 합침) */}
            {temples.length === 0 && (
              <tr>
                <td
                  colSpan={columnTitles.length}
                  className="px-3 py-6 text-center text-label-13 text-muted"
                >
                  조건에 맞는 사찰이 없습니다.
                </td>
              </tr>
            )}
            {/* temples.map(): 사찰 한 곳마다 줄(tr) 하나 */}
            {/* key={temple.id}: 사찰마다 다른 값을 이름표로 (React 가 줄을 구분) */}
            {/* border-b: 줄 아래에 경계선 */}
            {temples.map((temple) => (
              <tr key={temple.id} className="border-b border-border">
                {/* 사찰명: whitespace-nowrap 으로 한 글자씩 줄바꿈되지 않게 (#18 에서 배운 것) */}
                <td className="px-3 py-3 font-bold whitespace-nowrap">{temple.name}</td>
                {/* 지역 (시·도 짧은 이름) */}
                <td className="px-3 py-3 whitespace-nowrap">{temple.region}</td>
                {/* 담당 운영자 로그인 아이디 (DDL operatorAccounts 에 이름 칸이 없어 아이디 — 팀 확인 필요) */}
                <td className="px-3 py-3 whitespace-nowrap">{temple.ownerLoginId}</td>
                {/* 프로그램 수: 숫자라 오른쪽 맞춤이 보통이지만, Figma 가 왼쪽이라 왼쪽 그대로. tabular-nums: 숫자 폭을 같게 */}
                <td className="px-3 py-3 tabular-nums">{temple.programCount}</td>
                <td className="px-3 py-3">
                  {/* 운영 상태 배지 + (전환 중이면) 작은 글자를 한 줄로 */}
                  {/* flex items-center gap-1.5: 가로로 나란히, 세로 가운데, 사이 6px */}
                  <div className="flex items-center gap-1.5">
                    {/* 비활성·폐쇄면 진한 배지, 준비 중·운영 중이면 테두리 배지 */}
                    {/* 글자는 이름표 목록으로 바꿈: adminTempleStatusLabels["ACTIVE"] → "운영 중" */}
                    <span
                      className={
                        temple.status === "INACTIVE" || temple.status === "CLOSED"
                          ? badgeStrongClassName
                          : badgeNormalClassName
                      }
                    >
                      {adminTempleStatusLabels[temple.status]}
                    </span>
                    {/* 전환 중(statusChanging)일 때만 작은 흐린 글자. A && B = "A가 참일 때만 B를 그린다" */}
                    {/* title: 마우스를 올리면 뜻을 풀어 보여 주는 말풍선 */}
                    {temple.statusChanging && (
                      <span
                        title="비활성·폐쇄로 바뀌는 절차가 진행 중입니다 (이 동안 회차 판매 불가)"
                        className="text-label-12 whitespace-nowrap text-muted"
                      >
                        전환 중
                      </span>
                    )}
                  </div>
                </td>
                {/* 등록일 (DDL createdAt) */}
                <td className="px-3 py-3 whitespace-nowrap">{temple.createdAt}</td>
                <td className={actionCellClassName}>
                  {/* ★ 변경 (2026-12-11, #98): 서버 목록 → [상세](링크) + [운영 중지] / 임시 목록 → 잠긴 [상세] */}
                  {/* [상세] 링크: 검색 조건 + temple=<번호>, #temple-detail 로 상세 칸까지 내려감. prefetch={false}: 누를 때만 조회 */}
                  <div className="flex flex-wrap gap-1.5">
                    {apiConnected ? (
                      <>
                        <Link
                          href={{
                            pathname: "/operators/temples",
                            query: { ...searchQuery, temple: temple.id },
                            hash: "temple-detail",
                          }}
                          prefetch={false}
                          aria-current={
                            selectedTempleId === temple.id.toLowerCase() ? "true" : undefined
                          }
                          aria-label={`${temple.name} 사찰 상세`}
                          className={smallButtonClassName}
                        >
                          상세
                        </Link>
                        <AdminTempleSuspendControl
                          templeId={temple.id}
                          templeName={temple.name}
                          canSuspend={temple.status === "ACTIVE" && !temple.statusChanging}
                        />
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled
                        title={DETAIL_UNAVAILABLE}
                        aria-describedby="admin-temple-detail-note"
                        className={smallButtonClassName}
                      >
                        상세
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── 아래쪽: 총 건수 / 페이지 번호 / 20개씩 (모양만, #20 표와 같음) ── */}
      {/* flex justify-between: 왼쪽·가운데·오른쪽으로 벌려 놓기, flex-wrap: 좁으면 다음 줄, mt-4: 위쪽 간격 16px */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        {/* 총 건수: temples.length = 목록에 든 사찰 수 (지금은 임시 데이터 10곳) */}
        <p className="text-label-13 text-muted">총 {temples.length}건</p>

        {/* 페이지 번호 (모양만). nav + aria-label: "페이지 이동 메뉴"라고 알려 주는 표시 */}
        <nav aria-label="등록된 사찰 목록 페이지" className="flex items-center gap-1">
          {/* disabled: 지금은 1쪽뿐이라 이전·다음을 누를 수 없게 흐리게 */}
          {/* aria-label: 화살표 기호만 있어서, 화면 읽기 프로그램에 "이전 페이지"라고 알려 줌. &lt; = "<" 기호 */}
          <button
            type="button"
            disabled
            aria-label="이전 페이지"
            className="size-8 rounded-md border border-border text-label-13 disabled:opacity-40"
          >
            &lt;
          </button>
          {/* 지금 보고 있는 1쪽: 진한 색. aria-current="page" = "지금 이 쪽" 표시 */}
          <button
            type="button"
            aria-current="page"
            className="size-8 rounded-md bg-primary text-label-13 font-bold text-white"
          >
            1
          </button>
          {/* 다음 페이지 (지금은 누를 수 없음). &gt; = ">" 기호 */}
          <button
            type="button"
            disabled
            aria-label="다음 페이지"
            className="size-8 rounded-md border border-border text-label-13 disabled:opacity-40"
          >
            &gt;
          </button>
        </nav>

        {/* 한 쪽에 몇 곳씩 볼지 고르는 칸 (모양만). Figma 오른쪽 아래 빈 칸 자리 (#20 과 같게, 팀 확인 필요) */}
        {/* aria-label: 칸 이름표가 화면에 없어서 화면 읽기 프로그램용 이름을 붙임, wrapperClassName="w-28": 너비 112px */}
        <SelectField aria-label="한 쪽에 보여 줄 사찰 수" defaultValue="20" wrapperClassName="w-28">
          {/* value: 컴퓨터가 쓰는 값, 사이 글자: 화면에 보이는 글자 */}
          <option value="20">20개씩</option>
          <option value="50">50개씩</option>
          <option value="100">100개씩</option>
        </SelectField>
      </div>
    </section>
  );
}
