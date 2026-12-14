/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminOperatorApplicationTable.tsx
 * 화면: 관리자 운영자 및 사찰 관리 (/operators) → [운영자 신청] 탭 왼쪽의 "사찰 등록 신청" 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 입점(사찰 등록) 신청 목록을 표로 보여 주는 부품입니다.
 * - 줄마다 [검토] 버튼이 있고, 누르면 "이 신청이요!" 하고 위(묶음 부품)에 알리기만 합니다.
 *   어떤 신청을 골랐는지 직접 기억하지는 않습니다. (기억은 templates/AdminOperatorsTemplate.tsx 한 곳에서)
 * - 고른 신청의 줄은 연한 배경으로 칠해서, 오른쪽 검토 칸에 어떤 신청이 떠 있는지 눈으로 알 수 있게 합니다.
 *
 * [왜 organisms 인가]
 * - 제목 + 표 + 배지 + 버튼 + 페이지 번호를 묶어 "신청 목록"이라는 큰 덩어리 하나를 이루는 부품이라 organisms 에 둡니다.
 *
 * [화면 배치 — Figma "4. 운영자 및 사찰 관리" (refs\4. 운영자 및 사찰 관리.png)]
 * - 흰 카드 안 맨 위에 제목 "사찰 등록 신청"
 * - 표 칸: 신청인 / 등록번호 / 신청일 / API 확인 결과 / 관리자 승인 / 관리 (Figma 순서 그대로)
 * - "관리" 칸에는 [검토] 버튼
 * - 표 아래: 왼쪽 "총 N건", 가운데 페이지 번호, 오른쪽 작은 칸 (회원 관리 표와 같은 "20개씩" 칸으로 둠)
 *
 * [배지 색 — Figma 기준]
 * - API 확인 결과: Figma 에서 "조회 실패"는 진한 배지 → API_ERROR 는 진하게, UNSUPPORTED(Figma 에 없는 값)는 테두리만
 * - 관리자 승인: Figma 에서 "대기"는 진한 배지, "승인·반려"는 테두리만 → 아직 처리할 일이 남은 대기만 진하게
 *   (관리자가 먼저 처리해야 할 줄이 눈에 띄게 하려는 것)
 *
 * [값 → 화면 글자]
 * - 데이터에는 DDL 영어 코드(예: "PENDING")가 들어 있고, 화면에는 파일 1 의 한글 이름표 목록으로 바꿔 보여 줍니다.
 *   (03_AI_RULES.md 8-7 "DDL로 데이터, Figma로 배치")
 *
 * [작동 순서]
 * 1) 묶음 부품(AdminOperatorsTemplate — 파일 7)이 신청 목록, 지금 고른 신청 번호, 지금 검색 조건을 넘겨줍니다.
 * 2) 신청 목록을 .map() 으로 한 건씩 꺼내 표의 줄(tr)로 그립니다.
 * 3) 각 줄의 API 확인 결과·관리자 승인 값을 이름표 목록으로 한글로 바꿔 배지로 그립니다.
 * 4) [검토](링크)를 누르면 주소가 /operators?…검색 조건…&application=<신청 번호>#admin-operator-application-review 로 바뀝니다.
 * 5) page.tsx 가 그 번호로 신청을 단건 조회해 다시 그리면, 이 표의 고른 줄이 칠해지고 오른쪽 칸에 신청이 나옵니다.
 *    (★ 변경 2026-12-11, #96: 예전에는 버튼 + 화면 기억(useState) → 이제 주소에 담아 새로고침 · 주소 공유에도 그대로)
 *
 * [★ 변경 — 2026-12-07 좁은(700px) 화면의 관리 칸]
 * - 700px 화면에서 표가 카드보다 15px 넓어져 맨 오른쪽 [검토] 버튼이 2px 잘렸습니다.
 * - 관리 칸만 오른쪽에 붙여 두고(sticky), 앞 칸은 표를 옆으로 밀어 봅니다. 768px 이상에서는 안내 글을 숨깁니다.
 * - 본보기: organisms/AdminNoticeTable.tsx (#45), organisms/AdminPaymentTable.tsx (#53) — 같은 방식
 *
 * [연결점]
 * - 가져다 쓰는 것:
 *     AdminOperatorApplication 타입, adminApiFailureTypeLabels, adminApprovalStatusLabels
 *       (src/features/admin/types/admin-operator-application.ts — 파일 1)
 *     SelectField (src/shared/components/ui/SelectField.tsx — 팀 공용 선택칸, 쓰기만 함)
 * - 이 부품을 부르는 곳: src/features/admin/components/templates/AdminOperatorsTemplate.tsx (파일 7)
 * - 함께 동작하는 파일: AdminOperatorApplicationReviewPanel.tsx (파일 6, 고른 신청을 오른쪽에 보여 줌)
 * - 본보기로 삼은 코드: src/features/admin/components/organisms/AdminMemberTable.tsx (회원 표 — 같은 모양·크기·배지)
 * - 쓰는 디자인 이름(globals.css): bg-surface, bg-subtle, border-border, text-ink, text-muted, bg-primary, text-white,
 *   text-label-12, text-label-13, text-label-14, text-body-15, hover:bg-subtle
 *
 * [Server / Client]
 * - 이 파일에는 'use client' 가 없습니다.
 * - ★ 변경 (2026-12-11, #96): 함수(onSelectApplication)를 받지 않고 링크만 그리므로 서버에서 그려도 됩니다.
 * ─────────────────────────────────────────────────────────────
 */

// ★ 변경 (#96): [검토]를 Next.js 링크로 (주소에 고른 신청을 담음)
import Link from "next/link";

// 신청 한 건의 "모양(타입)" — props 의 모양을 정할 때 씁니다. (모양만 쓰므로 import type)
import type { AdminOperatorApplication } from "@/features/admin/types/admin-operator-application";
// 영어 코드 → 한글 글자 이름표 목록 2개 (배지 글자에 씀)
import {
  adminApiFailureTypeLabels,
  adminApprovalStatusLabels,
} from "@/features/admin/types/admin-operator-application";
// 팀 공용 선택칸 ("20개씩" 고르는 칸)
import SelectField from "@/shared/components/ui/SelectField";
// ★ 추가 (#122): 한 쪽 건수 선택지 (20/50/100)
import { LIST_PAGE_SIZES } from "@/features/admin/utils/admin-list-search";

// 이 부품이 받는 값(props)의 모양
// applications: 표에 보여 줄 신청 목록
// selectedApplicationId: 지금 고른 신청 번호 (아무것도 안 골랐으면 null)
// searchQuery: [검토]를 눌러도 유지할 목록 검색 조건. (★ 변경 #96 — 예전 onSelectApplication 함수 대신)
// ★ 추가 (#122): totalCount 걸러진 전체 건수 · page 지금 쪽(0부터) · pageCount 전체 쪽 수 · pageSize 한 쪽 건수
// Readonly: 받은 값을 이 부품 안에서 함부로 바꾸지 못하게 막음 (팀 코드와 같은 방식)
type AdminOperatorApplicationTableProps = Readonly<{
  applications: AdminOperatorApplication[];
  totalCount: number;
  page: number;
  pageCount: number;
  pageSize: number;
  selectedApplicationId: string | null;
  searchQuery: Record<string, string>;
}>;

// ★ 추가 (#122): 쪽 이동 버튼 모양 (회원 관리 표와 같음)
const pageButtonClassName =
  "flex size-8 items-center justify-center rounded-md border border-border text-label-13";

// 표 맨 위 칸 이름들 (순서 = 화면에 보이는 순서, Figma 와 같음)
const columnTitles = ["신청인", "등록번호", "신청일", "API 확인 결과", "관리자 승인", "관리"];

// 동그란 이름표(배지)의 공통 모양: 둥글게(rounded-full), 좌우 여백, 작은 글자, 줄바꿈 안 함 (회원 표와 같음)
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
// 눈에 띄는 진한 배지 (딥그린 배경 + 흰 글자) — Figma 의 검은 배지 자리
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
// 보통 배지 (테두리만) — Figma 의 테두리 배지 자리
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;

// 표 안 작은 버튼의 공통 모양 (테두리 + 작은 글자). 마우스를 올리면 연한 배경 (회원 표와 같음)
const smallButtonClassName =
  "rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink hover:bg-subtle";

// ★ 변경 (2026-12-07 — 700px 관리 칸 고정): 표가 넓어져도 오른쪽 "관리" 칸이 카드 안에 남도록 붙임
// sticky right-0: 표를 옆으로 밀어도 오른쪽 끝에 붙어 있음
// z-20 / z-10: 머리칸이 몸통 칸보다 위에 (겹칠 때 머리칸이 보이게)
// bg-subtle / bg-surface: 뒤로 지나가는 앞 칸 글자가 비치지 않게 배경을 칠함 (머리줄 회색 · 몸통 흰색)
//   몸통 칸의 배경은 아래 actionCellClassName 에 넣지 않고 줄마다 하나만 고름 (고른 줄 bg-subtle, 아니면 bg-surface)
//   → 두 배경 이름을 한꺼번에 붙이면 CSS 순서 때문에 흰색이 이겨, 고른 줄인데 관리 칸만 하얗게 보였음 (Orca 700px 에서 확인)
// shadow-[...]: 왼쪽에 옅은 그림자 → "여기부터 고정된 칸"이 눈에 보이게
const actionHeaderClassName =
  "sticky right-0 z-20 bg-subtle px-3 py-3 text-label-13 font-bold whitespace-nowrap shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";
const actionCellClassName =
  "sticky right-0 z-10 px-3 py-3 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";

// 이름 붙여 내보내기: 묶음 부품에서 import { AdminOperatorApplicationTable } 로 가져다 씁니다.
export function AdminOperatorApplicationTable({
  applications,
  totalCount,
  page,
  pageCount,
  pageSize,
  selectedApplicationId,
  searchQuery,
}: AdminOperatorApplicationTableProps) {
  // ★ 추가 (#122): 검색 조건 + 한 쪽 건수(기본 20이면 생략) + 쪽 번호(1쪽이면 생략)를 담은 목록 주소
  const pageHref = (target: number) => ({
    pathname: "/operators",
    query: {
      ...searchQuery,
      ...(pageSize !== 20 ? { size: String(pageSize) } : {}),
      ...(target > 0 ? { page: String(target + 1) } : {}),
    },
  });

  return (
    // 흰 카드 상자 (검색줄과 같은 모양): 테두리, 둥근 모서리, 안쪽 여백 20px
    // section: "내용 덩어리 하나"라는 뜻의 태그
    // aria-labelledby: 아래 h2 제목(id)을 이 영역의 이름으로 씀 (화면 읽기 프로그램용)
    <section
      aria-labelledby="admin-operator-application-table-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* ── 제목 ── h2: 페이지 제목(h1) 아래 단계의 소제목 (Figma 글자 "사찰 등록 신청") */}
      <h2
        id="admin-operator-application-table-title"
        className="mb-4 text-body-15 font-bold text-ink"
      >
        사찰 등록 신청
      </h2>

      {/* ★ 변경 (2026-12-07 — 700px 관리 칸 고정): 768px 미만에서만 보이는 안내 (md:hidden). 넓은 화면은 표가 넘치지 않아 숨김 */}
      <p className="mb-2 text-label-12 text-muted md:hidden">
        오른쪽 관리 칸은 화면에 고정되어 있어요. 앞쪽 칸은 표를 옆으로 밀면 볼 수 있어요.
      </p>

      {/* ── 표 ── */}
      {/* overflow-x-auto: 화면이 좁아 표가 넘치면 표만 옆으로 스크롤 (페이지 전체가 옆으로 밀리지 않게). 관리 칸은 sticky 로 오른쪽에 남음 */}
      <div className="overflow-x-auto">
        {/* table: 표, w-full: 카드 너비 꽉 채움, text-left: 글자 왼쪽 정렬 */}
        <table className="w-full text-left text-label-14 text-ink">
          {/* thead: 표의 머리(칸 이름 줄), bg-subtle: 연한 배경 (Figma 의 회색 머리줄) */}
          <thead className="bg-subtle">
            <tr>
              {/* columnTitles 를 하나씩 꺼내 칸 이름(th)으로 만듦 */}
              {/* scope="col": "이 칸은 세로줄의 제목"이라는 표시 (화면 읽기 프로그램용) */}
              {/* key: 칸 이름이 서로 겹치지 않아서 이름을 그대로 씀 */}
              {columnTitles.map((title) => (
                // ★ 변경 (2026-12-07 — 700px 관리 칸 고정): "관리" 칸만 오른쪽에 붙는 모양, 나머지는 그대로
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

          {/* tbody: 표의 몸통(신청 줄들) */}
          <tbody>
            {/* ★ 변경 (2026-12-03, 검색·필터): 검색 결과가 없으면 한 줄 안내 (표 칸 전체를 합침) */}
            {applications.length === 0 && (
              <tr>
                <td
                  colSpan={columnTitles.length}
                  className="px-3 py-6 text-center text-label-13 text-muted"
                >
                  조건에 맞는 운영자 신청이 없습니다.
                </td>
              </tr>
            )}
            {/* applications.map(): 신청 한 건마다 줄(tr) 하나 */}
            {applications.map((application) => {
              // 이 줄이 "지금 고른 신청"인지 (참/거짓) → 고른 줄을 칠하는 데 씀
              const isSelected = application.id === selectedApplicationId;

              return (
                // key={application.id}: 신청마다 다른 번호를 이름표로 (React 가 줄을 구분)
                // border-b: 줄 아래에 경계선
                // 고른 줄이면 bg-subtle(연한 배경), 아니면 배경 없음
                <tr
                  key={application.id}
                  className={`border-b border-border ${isSelected ? "bg-subtle" : ""}`}
                >
                  {/* 신청인: 대표자명 (★ 변경 #122: API가 로그인 아이디를 주지 않아 운영자 번호 대신 대표자명) */}
                  {/* td: 표의 칸 하나. px-3 py-3: 칸 안쪽 여백 */}
                  <td className="px-3 py-3">{application.representativeName}</td>
                  {/* 등록번호: whitespace-nowrap 으로 "000-00-00000" 이 중간에서 줄바꿈되지 않게 */}
                  <td className="px-3 py-3 whitespace-nowrap">{application.registrationNumber}</td>
                  {/* 신청일 (DDL createdAt) */}
                  <td className="px-3 py-3 whitespace-nowrap">{application.createdAt}</td>
                  <td className="px-3 py-3">
                    {/* API 확인 결과 배지: 조회 실패(API_ERROR)면 진하게, 고유번호 미지원이면 테두리만 */}
                    {/* 글자는 이름표 목록으로 바꿈: adminApiFailureTypeLabels["API_ERROR"] → "조회 실패" */}
                    <span
                      className={
                        application.apiFailureType === "API_ERROR"
                          ? badgeStrongClassName
                          : badgeNormalClassName
                      }
                    >
                      {adminApiFailureTypeLabels[application.apiFailureType]}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    {/* 관리자 승인 배지: 대기(PENDING)면 진하게(처리할 일이 남음), 승인·반려는 테두리만 */}
                    {/* 글자는 이름표 목록으로 바꿈: adminApprovalStatusLabels["PENDING"] → "대기" */}
                    <span
                      className={
                        application.status === "PENDING"
                          ? badgeStrongClassName
                          : badgeNormalClassName
                      }
                    >
                      {adminApprovalStatusLabels[application.status]}
                    </span>
                  </td>
                  {/* ★ 변경 (2026-12-07 — 700px 관리 칸 고정): 관리 칸을 오른쪽에 붙임. 고른 줄이면 이 칸 배경도 줄과 같은 연한 색 */}
                  <td
                    className={`${actionCellClassName} ${isSelected ? "bg-subtle" : "bg-surface"}`}
                  >
                    {/* ★ 변경 (2026-12-11, #96): [검토] = 링크. 검색 조건 + application=<번호> 를 주소에 담고 검토 칸으로 내려감 */}
                    {/* prefetch={false}: 줄마다 미리 불러오지 않음 (누를 때만 단건 조회) · aria-current: 지금 고른 신청 */}
                    <Link
                      href={{
                        pathname: "/operators",
                        // ★ 변경 (#122): 보던 쪽도 유지
                        query: { ...pageHref(page).query, application: application.id },
                        hash: "admin-operator-application-review",
                      }}
                      prefetch={false}
                      aria-current={isSelected ? "true" : undefined}
                      aria-label={`${application.representativeName} 신청 검토`}
                      className={smallButtonClassName}
                    >
                      검토
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ── 아래쪽: 총 건수 / 쪽 이동 / 한 쪽 건수 (★ 변경 #122: 모양만 → 실제로 나눔, 회원 관리 표와 같은 방식) ── */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        {/* 총 건수: 검색 조건으로 걸러진 전체 신청 수 (지금 쪽 건수 아님) */}
        <p className="text-label-13 text-muted">총 {totalCount}건</p>

        {/* 쪽 이동: 앞·뒤 쪽이 있을 때만 링크, 없으면 흐린 버튼 */}
        <nav aria-label="사찰 등록 신청 목록 페이지" className="flex items-center gap-1">
          {page > 0 ? (
            <Link
              href={pageHref(page - 1)}
              prefetch={false}
              aria-label="이전 페이지"
              className={pageButtonClassName}
            >
              &lt;
            </Link>
          ) : (
            <button
              type="button"
              disabled
              aria-label="이전 페이지"
              className={`${pageButtonClassName} opacity-40`}
            >
              &lt;
            </button>
          )}
          <span aria-current="page" className="px-2 text-label-13 font-bold">
            {page + 1} / {pageCount}
          </span>
          {page + 1 < pageCount ? (
            <Link
              href={pageHref(page + 1)}
              prefetch={false}
              aria-label="다음 페이지"
              className={pageButtonClassName}
            >
              &gt;
            </Link>
          ) : (
            <button
              type="button"
              disabled
              aria-label="다음 페이지"
              className={`${pageButtonClassName} opacity-40`}
            >
              &gt;
            </button>
          )}
        </nav>

        {/* 한 쪽 건수: 고르고 [적용] → 검색 조건은 그대로, 1쪽부터 */}
        <form action="/operators" className="flex items-center gap-2">
          {Object.entries(searchQuery).map(([key, value]) => (
            <input key={key} type="hidden" name={key} value={value} />
          ))}
          <SelectField
            aria-label="한 쪽에 보여 줄 신청 수"
            name="size"
            defaultValue={String(pageSize)}
            wrapperClassName="w-28"
          >
            {LIST_PAGE_SIZES.map((count) => (
              <option key={count} value={count}>
                {count}개씩
              </option>
            ))}
          </SelectField>
          <button type="submit" className="rounded-md border border-border px-2 py-2 text-label-13">
            적용
          </button>
        </form>
      </div>
    </section>
  );
}
