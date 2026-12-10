/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminMemberTable.tsx
 * 화면: 관리자 회원 관리 (/members) 가운데의 "회원 목록" 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 회원 여러 명을 표(table)로 보여 주는 큰 부품입니다.
 * - 위: "회원 목록" 제목 / 가운데: 표 / 아래: 총 건수 + 페이지 번호 + "20개씩" 선택
 * - ★ 변경: 줄 오른쪽 버튼을 누르면 "이 회원을 골랐다"고 위(묶음 부품)에 알려 줍니다. (Issue #18)
 * - 페이지 번호, "20개씩" 은 아직 "모양만" 입니다. (동작은 이후 Issue)
 * - ★ 변경 (2026-12-07 — 동작 없는 [상세] 끄기): [상세] 는 상세 화면이 아직 없어 누를 수 없게(disabled) 하고 이유를 보여 줍니다.
 * - ★ 변경 (Issue #38): 이메일·이름·가입 방식 칸을 줄바꿈하지 않게 함 — 이름이 한 글자씩 세로로 쌓이던 문제 수정
 *
 * [왜 organisms 인가]
 * - 제목·표·페이지 영역이 모여 "회원 목록"이라는 독립된 큰 덩어리를 이루기 때문입니다. (Atomic Design)
 *
 * [작동 순서]
 * 1) 묶음 부품(templates/AdminMembersTemplate.tsx)이 3가지를 넘겨줍니다. — 5번 단계
 *      members: 회원 목록 / selectedMemberId: 지금 고른 회원 번호 / onSelectMember: "골랐어요" 알리는 함수
 * 2) members.map() 으로 회원 한 명마다 표의 한 줄(<tr>)을 만듭니다.
 * 3) 회원 유형·계정 상태는 값에 따라 이름표(배지) 색을 다르게 고릅니다.
 *      진한 색(눈에 띄게): 회원 유형 "사찰", 계정 상태 "이용 제한"  — Figma 와 같음
 *      테두리만: 그 밖의 값
 * 4) ★ 변경: 버튼 글자는 상태에 따라 다릅니다 (Figma 와 같음)
 *      "정상" 회원 → [이용 제한]    그 밖의 회원 → [상태 변경]
 * 5) ★ 변경: 그 버튼을 누르면 onSelectMember(그 회원) 을 불러 위에 알립니다.
 *      → 위(묶음 부품)가 기억해 두고, 오른쪽 "이용 제한 / 해제" 칸에 그 회원을 보여 줍니다.
 * 6) ★ 변경: 지금 고른 회원의 줄은 연한 배경으로 표시합니다.
 *
 * [연결점]
 * - 가져다 쓰는 것:
 *     AdminMember 타입 (src/features/admin/types/admin-member.ts — 회원 한 명의 모양)
 *     SelectField (src/shared/components/ui/SelectField.tsx — 팀 공용 선택칸, 쓰기만 함)
 * - ★ 변경: 이 부품을 부르는 것: src/features/admin/components/templates/AdminMembersTemplate.tsx (5번 단계)
 *   (예전에는 page.tsx 가 직접 불렀습니다)
 * - 데이터 출처: src/features/admin/data/admin-members.ts (임시 데이터, API 생기면 교체)
 * - 쓰는 디자인 이름: bg-surface, bg-subtle, border-border, text-ink, text-muted, bg-primary, text-white,
 *   text-label-12, text-label-13, text-label-14, text-body-15 (globals.css)
 *
 * [Server / Client]
 * - 이 파일에는 'use client' 가 없습니다.
 * - ★ 변경: 하지만 onSelectMember 같은 "함수"를 받기 때문에, 반드시 Client Component(묶음 부품) 안에서만 씁니다.
 *   (서버에서 브라우저로는 함수를 넘겨줄 수 없어서, 서버 page.tsx 가 직접 부를 수 없습니다)
 * ─────────────────────────────────────────────────────────────
 */

// 회원 한 명의 "모양(타입)" — props 의 모양을 정할 때 씁니다.
import {
  adminMemberJoinLabel,
  adminMemberStatusLabels,
  type AdminMember,
} from "@/features/admin/types/admin-member";
// 팀 공용 선택칸 ("20개씩" 고르는 칸)
import SelectField from "@/shared/components/ui/SelectField";

// 이 부품이 받는 값(props)의 모양
// members: 표에 보여 줄 회원 목록
// ★ 변경: selectedMemberId: 지금 고른 회원 번호 (아무도 안 골랐으면 null)
// ★ 변경: onSelectMember: 버튼을 누르면 부를 함수. (member: AdminMember) => void 는
//         "회원 한 명을 받아서, 무언가를 하고, 돌려주는 값은 없는(void) 함수"라는 뜻
type AdminMemberTableProps = Readonly<{
  members: AdminMember[];
  selectedMemberId: string | null;
  onSelectMember: (member: AdminMember) => void;
}>;

// 표 맨 위 칸 이름들 (순서 = 화면에 보이는 순서, Figma 와 같음)
// 마지막 빈 글자 "" 는 버튼 칸이라 제목이 없습니다.
// ★ 변경 (2026-12-01): 칸 안 여백을 12px(px-3) → 10px(px-2.5)로 줄임 — 1440px 에서 표 안이 756/734 로 22px 넘쳐 가로 스크롤바가 보였기 때문 (칸 7개 × 양쪽 2px = 28px 줄어듦)
const columnTitles = ["이메일", "이름", "회원 유형", "가입 방식", "가입일", "계정 상태", "관리"];

// 동그란 이름표(배지)의 공통 모양: 둥글게(rounded-full), 좌우 여백, 작은 글자, 줄바꿈 안 함
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
// 눈에 띄는 진한 배지 (딥그린 배경 + 흰 글자)
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
// 보통 배지 (테두리만)
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;

// 표 안 작은 버튼의 공통 모양 (테두리 + 작은 글자). 마우스를 올리면 연한 배경
// ★ 변경 (2026-12-07 — 동작 없는 [상세] 끄기): + disabled 면 흐리게 · 마우스 모양 "금지"
const smallButtonClassName =
  "rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-60";

// ★ 변경 (2026-12-07 — 동작 없는 [상세] 끄기): [상세] 를 눌러도 아무 일이 없어 "누를 수 있는 것처럼" 보이던 문제 → 누를 수 없게(disabled) + 이유
//   (예약 · 등록 사찰 표 [상세] 와 같은 방식 — 원본 #76, 새 Admin #42)
// ★ 변경 (2026-12-08 — 화면 메모 정리 #60 과 맞춤): 원래 "회원 상세 화면은 아직 없어요 (팀 확인 필요)"
const DETAIL_NOT_READY = "회원 상세 화면은 준비 중이에요.";

// 표가 넓어져도 오른쪽 관리 칸이 카드 안에 남도록 붙임 (#20 운영자 신청 표와 같음)
const actionHeaderClassName =
  "sticky right-0 z-20 bg-subtle px-2.5 py-3 text-label-13 font-bold whitespace-nowrap shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";
const actionCellClassName =
  "sticky right-0 z-10 px-2.5 py-3 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";

// 이름 붙여 내보내기: 묶음 부품에서 import { AdminMemberTable } 로 가져다 씁니다.
// ★ 변경: members 와 함께 selectedMemberId, onSelectMember 도 받습니다.
export function AdminMemberTable({
  members,
  selectedMemberId,
  onSelectMember,
}: AdminMemberTableProps) {
  return (
    // 흰 카드 상자 (검색줄과 같은 모양): 테두리, 둥근 모서리, 안쪽 여백 20px
    // section: "내용 덩어리 하나"라는 뜻의 태그
    // aria-labelledby: 아래 h2 제목(id="admin-member-table-title")을 이 영역의 이름으로 씀 (화면 읽기 프로그램용)
    <section
      aria-labelledby="admin-member-table-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* ── 제목 ── h2: 페이지 제목(h1) 아래 단계의 소제목 */}
      <h2 id="admin-member-table-title" className="mb-4 text-body-15 font-bold text-ink">
        회원 목록
      </h2>

      {/* ★ 변경 (2026-12-07 — 동작 없는 [상세] 끄기): [상세] 가 꺼진 이유를 화면 읽기 프로그램에 — 버튼들이 aria-describedby 로 이 숨은 글자(sr-only)를 가리킴 */}
      <span id="admin-member-detail-note" className="sr-only">
        {DETAIL_NOT_READY}
      </span>

      <p className="mb-2 text-label-12 text-muted md:hidden">
        오른쪽 관리 칸은 화면에 고정되어 있어요. 앞쪽 칸은 표를 옆으로 밀면 볼 수 있어요.
      </p>

      {/* ── 표 ── */}
      {/* overflow-x-auto: 화면이 좁아 표가 넘치면 표만 옆으로 스크롤 */}
      <div className="overflow-x-auto">
        {/* table: 표, w-full: 카드 너비 꽉 채움, text-left: 글자 왼쪽 정렬 */}
        <table className="w-full text-left text-label-14 text-ink">
          {/* thead: 표의 머리(칸 이름 줄), bg-subtle: 연한 배경 */}
          <thead className="bg-subtle">
            <tr>
              {/* columnTitles 를 하나씩 꺼내 칸 이름(th)으로 만듦 */}
              {/* scope="col": "이 칸은 세로줄의 제목"이라는 표시 (화면 읽기 프로그램용) */}
              {/* key: 버튼 칸 제목이 빈 글자라 겹치지 않도록 순서 번호(index)를 함께 씀 */}
              {columnTitles.map((title) => (
                <th
                  key={title}
                  scope="col"
                  className={
                    title === "관리"
                      ? actionHeaderClassName
                      : "px-2.5 py-3 text-label-13 font-bold whitespace-nowrap"
                  }
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>

          {/* tbody: 표의 몸통(회원 줄들) */}
          <tbody>
            {/* ★ 변경 (2026-12-03, 검색·필터): 검색 결과가 없으면 한 줄 안내 (표 칸 전체를 합침) */}
            {members.length === 0 && (
              <tr>
                <td
                  colSpan={columnTitles.length}
                  className="px-3 py-6 text-center text-label-13 text-muted"
                >
                  조건에 맞는 회원이 없습니다.
                </td>
              </tr>
            )}
            {/* members.map(): 회원 한 명마다 줄(tr) 하나 */}
            {members.map((member) => {
              // ★ 변경: 이 줄이 "지금 고른 회원"인지 (참/거짓)
              const isSelected = member.id === selectedMemberId;
              // ★ 변경: 버튼 글자 — 정상 회원은 "이용 제한", 그 밖은 "상태 변경" (Figma 와 같음)
              const actionLabel = member.status === "ACTIVE" ? "이용 제한" : "상태 변경";

              return (
                // key={member.id}: 회원마다 다른 번호를 이름표로
                // border-b: 줄 아래에 경계선
                // ★ 변경: 고른 줄이면 bg-subtle(연한 배경)
                <tr
                  key={member.id}
                  className={`border-b border-border ${isSelected ? "bg-subtle" : ""}`}
                >
                  {/* td: 표의 칸 하나. px-2.5 py-3: 칸 안쪽 여백 */}
                  {/* ★ 변경 (Issue #38): 이름·가입 방식 칸은 줄바꿈하지 않음 */}
                  {/*   오른쪽 "이용 제한 / 해제" 칸이 생기며 표가 좁아지자, 이름 칸이 48px 까지 줄어 "김/하/늘"처럼 한 글자씩 줄바꿈됐습니다. */}
                  {/* ★ 변경 (2026-12-01): 이메일 칸만 남는 너비를 쓰고, 1366px 에서 표 안이 729/660 으로 넘치면 말줄임. */}
                  {/*   1440px 에서는 칸이 주소보다 넓어 글자가 다 보입니다. title 에 전체 주소를 두어 마우스를 올리면 볼 수 있습니다. */}
                  {/*   #52 에서 칸 여백 px-3 → px-2.5 로 1440px 를 맞춘 것과 같이, 이번에도 표 안 스크롤만 줄입니다. */}
                  <td className="w-full max-w-0 px-2.5 py-3">
                    <span className="block truncate" title={member.email}>
                      {member.email}
                    </span>
                  </td>
                  <td className="px-2.5 py-3 font-bold whitespace-nowrap">{member.name}</td>
                  <td className="px-2.5 py-3">
                    {/* 회원 유형 배지: "사찰"이면 진하게, 아니면 테두리만 */}
                    <span
                      className={
                        member.memberType === "사찰" ? badgeStrongClassName : badgeNormalClassName
                      }
                    >
                      {member.memberType}
                    </span>
                  </td>
                  {/* ★ 변경 (Issue #38): 가입 방식도 한 줄로 */}
                  <td className="px-2.5 py-3 whitespace-nowrap">{adminMemberJoinLabel(member)}</td>
                  <td className="px-2.5 py-3 whitespace-nowrap">{member.joinedAt}</td>
                  <td className="px-2.5 py-3">
                    {/* 계정 상태 배지: "이용 제한"이면 진하게, 아니면 테두리만 */}
                    <span
                      className={
                        member.status === "SUSPENDED" ? badgeStrongClassName : badgeNormalClassName
                      }
                    >
                      {adminMemberStatusLabels[member.status]}
                    </span>
                  </td>
                  <td
                    className={`${actionCellClassName} ${isSelected ? "bg-subtle" : "bg-surface"}`}
                  >
                    {/* 버튼 두 개를 가로로, 사이 간격 8px */}
                    <div className="flex flex-wrap gap-2">
                      {/* [상세]: 상세 화면은 이후 Issue */}
                      {/* ★ 변경 (2026-12-07 — 동작 없는 [상세] 끄기): disabled + title(마우스를 올리면 이유) + aria-describedby(표 위 숨은 글자) + aria-label(누구의 상세인지) */}
                      <button
                        type="button"
                        disabled
                        title={DETAIL_NOT_READY}
                        aria-label={`${member.name} 상세`}
                        aria-describedby="admin-member-detail-note"
                        className={smallButtonClassName}
                      >
                        상세
                      </button>
                      {/* ★ 변경: 글자는 상태에 따라 다르고(actionLabel), 누르면 이 회원을 위에 알림 */}
                      {/* onClick={() => onSelectMember(member)}: "누르면 onSelectMember 에 이 회원을 넣어 불러라" */}
                      <button
                        type="button"
                        onClick={() => onSelectMember(member)}
                        className={smallButtonClassName}
                      >
                        {actionLabel}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ── 아래쪽: 총 건수 / 페이지 번호 / 20개씩 ── */}
      {/* flex justify-between: 왼쪽·가운데·오른쪽으로 벌려 놓기, mt-4: 위쪽 간격 16px */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        {/* 총 건수: members.length = 목록에 든 회원 수 (지금은 임시 데이터 8명) */}
        <p className="text-label-13 text-muted">총 {members.length}건</p>

        {/* 페이지 번호 (모양만). nav + aria-label: "페이지 이동 메뉴"라고 알려 주는 표시 */}
        <nav aria-label="회원 목록 페이지" className="flex items-center gap-1">
          {/* disabled: 지금은 1쪽뿐이라 이전·다음을 누를 수 없게 흐리게 */}
          {/* aria-label: 화살표 기호만 있어서, 화면 읽기 프로그램에 "이전 페이지"라고 알려 줌 */}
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
          <button
            type="button"
            disabled
            aria-label="다음 페이지"
            className="size-8 rounded-md border border-border text-label-13 disabled:opacity-40"
          >
            &gt;
          </button>
        </nav>

        {/* 한 쪽에 몇 명씩 볼지 고르는 칸 (모양만) */}
        {/* aria-label: 칸 이름표(label)가 화면에 없어서, 화면 읽기 프로그램용 이름을 붙임 */}
        {/* wrapperClassName="w-28": 선택칸 너비 112px */}
        <SelectField aria-label="한 쪽에 보여 줄 회원 수" defaultValue="20" wrapperClassName="w-28">
          <option value="20">20개씩</option>
          <option value="50">50개씩</option>
          <option value="100">100개씩</option>
        </SelectField>
      </div>
    </section>
  );
}
