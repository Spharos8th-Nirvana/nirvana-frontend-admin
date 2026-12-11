/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminProgramTable.tsx
 * 화면: 관리자 프로그램 관리 (/programs) 왼쪽의 "프로그램 목록" 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 프로그램 여러 개를 표로 보여 주는 부품입니다.
 * - 줄마다 [상세]와 [운영 중지] 또는 [운영 재개] 버튼이 있습니다.
 *   ★ 변경 (2026-12-07 — 동작 없는 [상세] 끄기): [상세] 는 상세 화면이 아직 없어 누를 수 없게(disabled) 하고 이유를 보여 줍니다.
 *   버튼을 누르면 "이 프로그램이요!" 하고 위(묶음 부품)에 알리기만 합니다. 고른 것을 직접 기억하지는 않습니다.
 * - 고른 줄은 연한 배경으로 칠해서, 오른쪽 칸에 어떤 프로그램이 떠 있는지 알 수 있게 합니다.
 *
 * [왜 organisms 인가]
 * - 제목 + 표 + 배지 + 버튼 + 페이지 번호가 모여 "프로그램 목록"이라는 큰 덩어리를 이루므로 organisms 에 둡니다.
 *
 * [화면 배치 — Figma "5. 프로그램 관리"]
 * - 흰 카드 안 제목 "프로그램 목록", 표 칸: 프로그램 / 사찰 / 카테고리 / 운영 상태 / 관리
 * - 표 아래: 총 N건, 페이지 번호, 오른쪽 작은 칸("20개씩", 다른 관리자 표와 같게)
 *
 * [배지와 버튼 — Figma + DDL]
 * - 카테고리 배지: 테두리만 (Figma 와 같음)
 * - 운영 상태 배지: 활성 = 테두리, 중지 = 진하게 (Figma 와 같음). DDL programs.status
 * - 관리자 중지(DDL adminSuspended = true)면 운영 상태 배지 옆에 진한 "관리자 중지" 배지를 하나 더 붙입니다.
 *   (Figma 에는 없는 표시 — 운영자 중지와 관리자 중지를 구분하려는 것, 판단)
 * - 관리 버튼: 관리자 중지가 아니면 [운영 중지], 관리자 중지면 [운영 재개] (관리자가 바꿀 수 있는 것은 adminSuspended 뿐)
 *
 * [작동 순서]
 * 1) 묶음 부품이 프로그램 목록, 지금 고른 번호, "고르면 부를 함수"를 넘겨줍니다.
 * 2) 프로그램을 한 개씩 .map() 으로 줄(tr)로 그리고, 코드 값은 이름표 목록으로 한글로 바꿉니다.
 * 3) [운영 중지]/[운영 재개]를 누르면 onSelectProgram(그 프로그램) 을 불러 위에 알립니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminProgram 타입, adminProgramCategoryLabels, adminProgramStatusLabels (types/admin-program.ts),
 *   SelectField (팀 공용, 쓰기만)
 * - 이 부품을 부르는 곳: templates/AdminProgramsTemplate.tsx
 * - 함께 동작하는 파일: organisms/AdminProgramActionPanel.tsx, organisms/AdminProgramSchedulePanel.tsx
 * - 본보기: organisms/AdminOperatorApplicationTable.tsx (#20, 같은 고르기 방식·모양)
 *
 * [Server / Client]
 * - 'use client' 는 없지만, onSelectProgram(함수)을 받기 때문에 Client Component(묶음 부품) 안에서만 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// 프로그램 한 개의 모양 (props 모양을 정할 때 씀)
import type { AdminProgram } from "@/features/admin/types/admin-program";
// 영어 코드 → 한글 글자 이름표 목록 2개 (배지 글자)
import {
  adminProgramCategoryLabels,
  adminProgramStatusLabels,
} from "@/features/admin/types/admin-program";
// 팀 공용 선택칸 ("20개씩")
import SelectField from "@/shared/components/ui/SelectField";

// 이 부품이 받는 값(props)
// programs: 표에 보여 줄 프로그램 목록 / selectedProgramId: 지금 고른 번호(없으면 null) / onSelectProgram: 버튼을 누르면 부를 함수
type AdminProgramTableProps = Readonly<{
  programs: AdminProgram[];
  selectedProgramId: string | null;
  onSelectProgram: (program: AdminProgram) => void;
}>;

// 표 맨 위 칸 이름 (Figma 순서 그대로)
const columnTitles = ["프로그램", "사찰", "카테고리", "운영 상태", "관리"];

// 배지 공통 모양 (다른 관리자 표와 같음): 둥근 이름표, 작은 글자, 줄바꿈 안 함
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
// 진한 배지 (딥그린 + 흰 글자) — Figma 의 검은 배지 자리
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
// 보통 배지 (테두리만)
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;

// 표 안 작은 버튼 공통 모양 (테두리 + 작은 글자, 마우스를 올리면 연한 배경)
// ★ 변경 (2026-12-07 — 동작 없는 [상세] 끄기): + disabled 면 흐리게 · 마우스 모양 "금지"
const smallButtonClassName =
  "rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-60";

// ★ 변경 (2026-12-07 — 동작 없는 [상세] 끄기): [상세] 를 눌러도 아무 일이 없어 "누를 수 있는 것처럼" 보이던 문제 → 누를 수 없게(disabled) + 이유
//   (예약 · 등록 사찰 표 [상세] 와 같은 방식 — 원본 #76, 새 Admin #42)
// ★ 변경 (2026-12-08 — 화면 메모 정리 #60 과 맞춤): 원래 "프로그램 상세 화면은 아직 없어요 (팀 확인 필요)"
const DETAIL_NOT_READY = "프로그램 상세 화면은 준비 중이에요.";

const actionHeaderClassName =
  "sticky right-0 z-20 bg-subtle px-3 py-3 text-label-13 font-bold whitespace-nowrap shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";
const actionCellClassName =
  "sticky right-0 z-10 px-3 py-3 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";

// 이름 붙여 내보내기: 묶음 부품에서 import { AdminProgramTable } 로 씁니다.
export function AdminProgramTable({
  programs,
  selectedProgramId,
  onSelectProgram,
}: AdminProgramTableProps) {
  return (
    // 흰 카드 상자. section + aria-labelledby: 아래 h2 를 이 영역 이름으로 (화면 읽기 프로그램용)
    <section
      aria-labelledby="admin-program-table-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자 "프로그램 목록") */}
      <h2 id="admin-program-table-title" className="mb-4 text-body-15 font-bold text-ink">
        프로그램 목록
      </h2>

      {/* ★ 변경 (2026-12-07 — 동작 없는 [상세] 끄기): [상세] 가 꺼진 이유를 화면 읽기 프로그램에 — 버튼들이 aria-describedby 로 이 숨은 글자(sr-only)를 가리킴 */}
      <span id="admin-program-detail-note" className="sr-only">
        {DETAIL_NOT_READY}
      </span>
      <p className="mb-2 text-label-12 text-muted md:hidden">
        오른쪽 관리 칸은 화면에 고정되어 있어요. 앞쪽 칸은 표를 옆으로 밀면 볼 수 있어요.
      </p>

      {/* ★ 변경 (2026-11-30): 표는 카드 너비에 맞춘다. 이름은 칸 안에서 줄바꿈하고, 배지·버튼도 칸 안에서 다음 줄로 넘어가 가로 스크롤이 없게 함 */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-label-14 text-ink">
          {/* ★ 변경 (2026-11-30): table-fixed + 칸 비율(28·22·14·18·18%) — 1440px 에서 표 안이 698/679 로 넘치던 것을 679/679 로 */}
          {/* 머리줄: 연한 배경 */}
          <thead className="bg-subtle">
            <tr>
              {/* 칸 이름마다 th 하나. scope="col": 세로줄 제목이라는 표시 */}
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

          <tbody>
            {/* ★ 변경 (2026-12-03, 검색·필터): 검색 결과가 없으면 한 줄 안내 (표 칸 전체를 합침) */}
            {programs.length === 0 && (
              <tr>
                <td
                  colSpan={columnTitles.length}
                  className="px-3 py-6 text-center text-label-13 text-muted"
                >
                  조건에 맞는 프로그램이 없습니다.
                </td>
              </tr>
            )}
            {/* 프로그램 한 개마다 줄 하나 */}
            {programs.map((program) => {
              // 이 줄이 지금 고른 프로그램인지 → 고른 줄을 칠할 때 씀
              const isSelected = program.id === selectedProgramId;
              // 관리 버튼 글자: 관리자 중지면 [운영 재개], 아니면 [운영 중지] (Figma 글자)
              const actionLabel = program.adminSuspended ? "운영 재개" : "운영 중지";

              return (
                // key: 프로그램마다 다른 id. 고른 줄이면 bg-subtle(연한 배경)
                <tr
                  key={program.id}
                  className={`border-b border-border ${isSelected ? "bg-subtle" : ""}`}
                >
                  {/* 프로그램명: 굵게. ★ 변경 (2026-11-30): 줄바꿈 금지(whitespace-nowrap)를 빼서 긴 이름은 칸 안에서 줄바꿈 */}
                  <td className="px-3 py-3 font-bold">{program.name}</td>
                  {/* 사찰명. ★ 변경 (2026-11-30): 긴 이름은 칸 안에서 줄바꿈 */}
                  <td className="px-3 py-3">{program.templeName}</td>
                  <td className="px-3 py-3">
                    {/* 카테고리 배지 (테두리만). ★ 변경 (2026-12-11, #91): TEMPLE_STAY → "템플스테이" (서버 새 값 5개) */}
                    <span className={badgeNormalClassName}>
                      {adminProgramCategoryLabels[program.category]}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    {/* 운영 상태 배지 + (관리자 중지면) 관리자 중지 배지를 한 줄로 */}
                    {/* ★ 변경 (2026-11-30): flex-wrap — 배지 두 개가 칸보다 넓으면 다음 줄로 */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {/* 중지(SUSPENDED)면 진하게, 활성이면 테두리 (Figma) */}
                      <span
                        className={
                          program.status === "SUSPENDED"
                            ? badgeStrongClassName
                            : badgeNormalClassName
                        }
                      >
                        {adminProgramStatusLabels[program.status]}
                      </span>
                      {/* A && B: 관리자 중지일 때만 진한 "관리자 중지" 배지 */}
                      {program.adminSuspended && (
                        <span className={badgeStrongClassName}>관리자 중지</span>
                      )}
                    </div>
                  </td>
                  <td
                    className={`${actionCellClassName} ${isSelected ? "bg-subtle" : "bg-surface"}`}
                  >
                    {/* 버튼 두 개를 가로로, 사이 8px */}
                    {/* ★ 변경 (2026-11-30): flex-wrap — 버튼 두 개가 칸보다 넓으면 다음 줄로 */}
                    <div className="flex flex-wrap gap-2">
                      {/* [상세]: 프로그램 상세 화면은 범위 밖 */}
                      {/* ★ 변경 (2026-12-07 — 동작 없는 [상세] 끄기): disabled + title(마우스를 올리면 이유) + aria-describedby(표 위 숨은 글자) + aria-label(어떤 프로그램인지) */}
                      <button
                        type="button"
                        disabled
                        title={DETAIL_NOT_READY}
                        aria-label={`${program.name} 상세`}
                        aria-describedby="admin-program-detail-note"
                        className={smallButtonClassName}
                      >
                        상세
                      </button>
                      {/* [운영 중지]/[운영 재개]: 누르면 이 프로그램을 위에 알림 → 오른쪽 두 칸에 표시 */}
                      {/* aria-pressed: 지금 오른쪽에 떠 있는 프로그램이면 "눌린 상태"라고 화면 읽기 프로그램에 알림 */}
                      <button
                        type="button"
                        onClick={() => onSelectProgram(program)}
                        aria-pressed={isSelected}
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

      {/* ── 표 아래: 총 건수 / 페이지 번호 / 20개씩 (모양만, 다른 관리자 표와 같음) ── */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        {/* 총 건수 = 목록에 든 프로그램 수 */}
        <p className="text-label-13 text-muted">총 {programs.length}건</p>

        {/* 페이지 번호 (지금은 1쪽뿐이라 이전·다음은 흐리게 disabled) */}
        <nav aria-label="프로그램 목록 페이지" className="flex items-center gap-1">
          <button
            type="button"
            disabled
            aria-label="이전 페이지"
            className="size-8 rounded-md border border-border text-label-13 disabled:opacity-40"
          >
            &lt;
          </button>
          {/* 지금 보고 있는 1쪽 (진한 색, aria-current="page") */}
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

        {/* 한 쪽에 몇 개씩 볼지 (모양만). Figma 오른쪽 아래 빈 칸 자리 */}
        <SelectField
          aria-label="한 쪽에 보여 줄 프로그램 수"
          defaultValue="20"
          wrapperClassName="w-28"
        >
          <option value="20">20개씩</option>
          <option value="50">50개씩</option>
          <option value="100">100개씩</option>
        </SelectField>
      </div>
    </section>
  );
}
