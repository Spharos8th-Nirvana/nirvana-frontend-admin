/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminProgramActionPanel.tsx
 * 화면: 관리자 프로그램 관리 (/programs) 오른쪽 위의 "운영 상태 조치" 칸
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 표에서 [운영 중지]/[운영 재개]로 고른 프로그램에 대해, 관리자가 조치 사유를 적고 중지·재개하는 칸입니다.
 * - 이 칸은 "보여 주기만" 합니다. 어떤 프로그램을 보여 줄지는 묶음 부품(AdminProgramsTemplate)이 알려 줍니다.
 * - ★ 변경 (새 Admin #34): [운영 중지]/[운영 재개]는 저장 API 연결 전까지 비활성화하고 이유를 안내합니다.
 * - [취소]를 누르면 고른 프로그램을 내려놓습니다(오른쪽 칸이 처음 안내 글로 돌아감). 화면 안 동작만입니다.
 *
 * [왜 organisms 인가]
 * - 프로그램 정보 상자 + 사유 입력 + 버튼이 모여 "조치"라는 한 영역을 이루므로 organisms 에 둡니다.
 *
 * [화면 배치 — Figma "5. 프로그램 관리"]
 * - 제목 "운영 상태 조치" → 회색 상자(프로그램명 / 사찰명 · 카테고리) → "조치 사유" 입력칸 → 오른쪽 아래 [취소] [운영 중지]
 *
 * [두 가지 경우] — DDL programs.adminSuspended 기준
 * - 관리자 중지가 아닌 프로그램: 사유를 쓸 수 있고(최대 500자, DDL adminSuspendReason VARCHAR 500), 버튼은 [취소] [운영 중지]
 * - 이미 관리자 중지된 프로그램: 저장된 사유를 읽기 전용으로 보여 주고, 중지한 관리자·일시를 보여 주며, 버튼은 [취소] [운영 재개]
 *   (DDL adminSuspendedBy·adminSuspendedAt. 재개 사유를 따로 저장할 칸은 DDL 에 없음 → 팀 확인 필요)
 *
 * [작동 순서]
 * 1) 묶음 부품이 지금 고른 프로그램(없으면 null)과 [취소]를 누르면 부를 함수를 넘겨줍니다.
 * 2) null 이면 안내 글, 있으면 위 두 가지 경우 중 하나를 그립니다.
 * 3) 다른 프로그램을 고르면 key 가 바뀌어 사유 입력칸이 새로 비워집니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminProgram 타입, adminProgramCategoryLabels (types/admin-program.ts)
 * - 이 부품을 부르는 곳: templates/AdminProgramsTemplate.tsx
 * - 함께 동작하는 파일: organisms/AdminProgramTable.tsx (고르기), organisms/AdminProgramSchedulePanel.tsx (같은 프로그램의 회차)
 * - 본보기: organisms/AdminOperatorApplicationReviewPanel.tsx (#20, 같은 구조)
 *
 * [Server / Client]
 * - 'use client' 는 없지만, onCancel(함수)을 받기 때문에 Client Component(묶음 부품) 안에서만 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// 프로그램 한 개의 모양
import type { AdminProgram } from "@/features/admin/types/admin-program";
// 카테고리 한글 이름표 (사찰명 옆에 "숙박형" 등으로 보여 줌)
import { adminProgramCategoryLabels } from "@/features/admin/types/admin-program";

// 이 부품이 받는 값: program = 지금 고른 프로그램(없으면 null), onCancel = [취소]를 누르면 부를 함수
type AdminProgramActionPanelProps = Readonly<{
  program: AdminProgram | null;
  onCancel: () => void;
}>;

// 큰 버튼 공통 모양 ([취소] [운영 중지]) — 다른 관리자 칸의 버튼과 같은 크기
const buttonBaseClassName =
  "rounded-md px-4 py-2.5 text-label-14 font-bold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40";

// ★ 변경 (새 Admin #34): 마우스 안내와 보조 기술에서 쓸 저장 제한 이유입니다.
const actionUnavailable = "운영 중지·재개 저장은 준비 중이에요.";

// 이름 붙여 내보내기
export function AdminProgramActionPanel({ program, onCancel }: AdminProgramActionPanelProps) {
  return (
    // 흰 카드 상자, 안의 내용을 세로로 쌓기(사이 16px)
    <section
      aria-labelledby="admin-program-action-title"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자 "운영 상태 조치") */}
      <h2 id="admin-program-action-title" className="text-body-15 font-bold text-ink">
        운영 상태 조치
      </h2>

      {/* 조건 ? A : B → 고른 프로그램이 없으면 안내 글, 있으면 내용 */}
      {program === null ? (
        <p className="rounded-md bg-subtle p-4 text-label-13 text-muted">
          목록에서 [운영 중지] 또는 [운영 재개]를 누르면 여기에 프로그램이 표시됩니다.
        </p>
      ) : (
        // key={program.id}: 다른 프로그램을 고르면 안의 입력칸을 새로 만듦 (사유 칸 비우기)
        <ActionDetail key={program.id} program={program} onCancel={onCancel} />
      )}
    </section>
  );
}

// ── 이 파일 안에서만 쓰는 조각: 고른 프로그램 한 개의 내용 ──
type ActionDetailProps = Readonly<{
  program: AdminProgram;
  onCancel: () => void;
}>;

function ActionDetail({ program, onCancel }: ActionDetailProps) {
  // 이미 관리자 중지된 프로그램인지 → 사유 칸 읽기 전용 + 버튼 [운영 재개]
  const isSuspended = program.adminSuspended;

  return (
    <div className="flex flex-col gap-4">
      {/* ── 프로그램 정보 (회색 상자) ── */}
      <div className="rounded-md bg-subtle p-4">
        {/* 큰 글자: 프로그램명 */}
        <p className="text-label-14 font-bold break-all text-ink">{program.name}</p>
        {/* 작은 글자: 사찰명 · 카테고리 (Figma 모양) */}
        <p className="mt-1 text-label-12 text-muted">
          {program.templeName} · {adminProgramCategoryLabels[program.category]}
        </p>
        {/* 관리자 중지된 프로그램이면 중지한 관리자·일시 (DDL adminSuspendedBy·adminSuspendedAt) */}
        {isSuspended && (
          <p className="mt-1 text-label-12 text-muted">
            관리자 중지 · {program.adminSuspendedByName} · {program.adminSuspendedAt}
          </p>
        )}
      </div>

      {/* ── 조치 사유 ── */}
      <div className="flex flex-col gap-2">
        {/* htmlFor ↔ textarea id 연결 */}
        <label htmlFor="admin-program-action-reason" className="text-label-13 font-bold text-ink">
          조치 사유
        </label>
        {/* 여러 줄 입력칸. maxLength 500 = DDL adminSuspendReason VARCHAR(500) */}
        {/* defaultValue: 이미 중지된 프로그램이면 저장된 사유, 아니면 빈칸 */}
        {/* readOnly: 이미 중지된 프로그램은 읽기만 (사유는 중지할 때 쓰는 것) */}
        <textarea
          id="admin-program-action-reason"
          rows={4}
          maxLength={500}
          defaultValue={program.adminSuspendReason ?? ""}
          readOnly={isSuspended}
          placeholder={isSuspended ? undefined : "운영을 중지하는 사유를 적어 주세요."}
          className="resize-none rounded-md border border-border bg-white p-3 text-label-13 text-ink outline-none focus:border-primary read-only:bg-subtle"
        />
      </div>

      {/* ── 버튼 ── */}
      {/* ★ 변경 (2026-12-10 — PR #68 리뷰): 저장 제한 이유를 화면에 보이게 (키보드·터치 사용자도 확인) */}
      <p id="admin-program-action-unavailable" className="text-label-12 text-muted" role="status">
        {actionUnavailable}
      </p>
      <div className="flex justify-end gap-2">
        {/* [취소]: 고른 프로그램을 내려놓음 (화면 안 동작) — 테두리 버튼 */}
        <button
          type="button"
          onClick={onCancel}
          className={`${buttonBaseClassName} border border-border text-ink hover:bg-subtle`}
        >
          취소
        </button>
        {/* [운영 중지] 또는 [운영 재개]: 저장 API 연결 전까지 비활성 — 딥그린 주요 버튼 */}
        <button
          type="button"
          disabled
          title={actionUnavailable}
          aria-describedby="admin-program-action-unavailable"
          className={`${buttonBaseClassName} bg-primary text-white`}
        >
          {isSuspended ? "운영 재개" : "운영 중지"}
        </button>
      </div>
    </div>
  );
}
