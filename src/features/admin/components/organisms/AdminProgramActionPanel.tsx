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
 * - ★ 변경 (2026-12-10 — 관리자 API 연결 5단계): 서버가 연결되면(apiConnected) 버튼이 켜집니다.
 *   - 관리자 중지 여부 · 사유 · 시각은 서버 상세(suspension)를 씁니다. 불러오는 동안 · 실패하면 버튼을 끄고 이유를 보여 줍니다.
 *   - [운영 중지]: 사유 필수 → "정말 「프로그램명」을(를) 운영 중지하시겠습니까?" 확인 → onSuspend(사유)
 *     (확인 창은 되돌리기 어려운 버튼에만 — 규칙 8-18 ③. [운영 재개]는 확인 창 없이 onResume)
 *   - 누르는 동안(pending) 버튼을 꺼서 두 번 눌리지 않게 하고, 결과는 message 로 보여 줍니다.
 *   - 서버가 없으면(apiConnected false) 예전처럼 "준비 중" 안내 + 버튼 꺼짐.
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
 * - ★ 변경 (5단계): 사유 입력값을 기억하려고 useState 를 씁니다 (묶음 부품 안에서만 쓰이므로 브라우저에서 돎).
 * ─────────────────────────────────────────────────────────────
 */

// ★ 변경 (5단계): 사유 입력값 기억 상자, form 제출 이벤트 모양
import { useState, type FormEvent } from "react";
// ★ 변경 (5단계): 서버의 관리자 중지 상태 모양 (type 만 — 서버 전용 파일의 코드는 가져오지 않음)
import type { AdminProgramSuspension } from "@/features/admin/api/admin-program-temple-api";
// 프로그램 한 개의 모양
import type { AdminProgram } from "@/features/admin/types/admin-program";
// 카테고리 한글 이름표 (사찰명 옆에 "숙박형" 등으로 보여 줌)
import { adminProgramCategoryLabels } from "@/features/admin/types/admin-program";

// ★ 변경 (5단계): 결과 안내 글 — error(빨강) / info(보통)
export type AdminProgramActionMessage = Readonly<{ kind: "error" | "info"; text: string }>;

// 이 부품이 받는 값: program = 지금 고른 프로그램(없으면 null), onCancel = [취소]를 누르면 부를 함수
// ★ 변경 (5단계): + apiConnected(서버 연결) · suspension(서버 중지 상태, 못 받았으면 null) · suspensionLoading · suspensionFailed
//                  · pending(저장 중) · message(결과 안내) · onSuspend(사유) · onResume
type AdminProgramActionPanelProps = Readonly<{
  program: AdminProgram | null;
  onCancel: () => void;
  apiConnected?: boolean;
  suspension?: AdminProgramSuspension | null;
  suspensionLoading?: boolean;
  suspensionFailed?: boolean;
  pending?: boolean;
  message?: AdminProgramActionMessage | null;
  onSuspend?: (reason: string) => void;
  onResume?: () => void;
}>;

// 큰 버튼 공통 모양 ([취소] [운영 중지]) — 다른 관리자 칸의 버튼과 같은 크기
const buttonBaseClassName =
  "rounded-md px-4 py-2.5 text-label-14 font-bold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40";

// ★ 변경 (새 Admin #34): 마우스 안내와 보조 기술에서 쓸 저장 제한 이유입니다.
const actionUnavailable = "운영 중지·재개 저장은 준비 중이에요.";

// 이름 붙여 내보내기
export function AdminProgramActionPanel({
  program,
  onCancel,
  apiConnected = false,
  suspension = null,
  suspensionLoading = false,
  suspensionFailed = false,
  pending = false,
  message = null,
  onSuspend,
  onResume,
}: AdminProgramActionPanelProps) {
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
          {/* ★ 변경 (2026-12-14, #111): [상세] 로도 열려서 안내에 함께 적음 */}
          목록에서 [상세] · [운영 중지] · [운영 재개]를 누르면 여기에 프로그램이 표시됩니다.
        </p>
      ) : (
        // key: 다른 프로그램을 고르거나 · 중지/재개로 상태가 바뀌면 안의 입력칸을 새로 만듦 (사유 칸 비우기 · 저장된 사유 다시 채우기)
        // ★ 변경 (5단계): 서버가 연결되면 서버 상태(suspension)를, 아니면 예전처럼 목록 값(program)을 씀
        <ActionDetail
          key={`${program.id}:${apiConnected ? (suspension?.adminSuspended ?? "loading") : "offline"}`}
          program={program}
          onCancel={onCancel}
          apiConnected={apiConnected}
          suspension={suspension}
          suspensionLoading={suspensionLoading}
          suspensionFailed={suspensionFailed}
          pending={pending}
          message={message}
          onSuspend={onSuspend}
          onResume={onResume}
        />
      )}
    </section>
  );
}

// ── 이 파일 안에서만 쓰는 조각: 고른 프로그램 한 개의 내용 ──
type ActionDetailProps = Readonly<{
  program: AdminProgram;
  onCancel: () => void;
  apiConnected: boolean;
  suspension: AdminProgramSuspension | null;
  suspensionLoading: boolean;
  suspensionFailed: boolean;
  pending: boolean;
  message: AdminProgramActionMessage | null;
  onSuspend?: (reason: string) => void;
  onResume?: () => void;
}>;

function ActionDetail({
  program,
  onCancel,
  apiConnected,
  suspension,
  suspensionLoading,
  suspensionFailed,
  pending,
  message,
  onSuspend,
  onResume,
}: ActionDetailProps) {
  // ★ 변경 (5단계): 지금 보여 줄 중지 상태 — 서버 연결이면 서버 값(못 받았으면 null), 아니면 목록 값
  const current: AdminProgramSuspension | null = apiConnected
    ? suspension
    : {
        adminSuspended: program.adminSuspended,
        adminSuspendReason: program.adminSuspendReason,
        adminSuspendedAt: program.adminSuspendedAt,
      };
  // 이미 관리자 중지된 프로그램인지 → 사유 칸 읽기 전용 + 버튼 [운영 재개]
  const isSuspended = current?.adminSuspended ?? false;
  // ★ 변경 (5단계): 사유 입력값 (중지된 프로그램이면 저장된 사유로 시작 — 읽기 전용)
  const [reason, setReason] = useState(current?.adminSuspendReason ?? "");
  // ★ 변경 (5단계): 버튼을 끄는 이유 (없으면 null → 버튼 켜짐)
  const blockedReason = !apiConnected
    ? actionUnavailable
    : suspensionLoading
      ? "관리자 운영 상태를 불러오는 중입니다."
      : suspensionFailed || current === null
        ? "관리자 운영 상태를 불러오지 못해 조치할 수 없습니다. 프로그램을 다시 골라 주세요."
        : null;
  const actionDisabled = blockedReason !== null || pending;
  // 중지 시각 · 중지한 관리자 (이름은 API 에 없으면 빼고 보여 줌)
  const suspendedMeta = [program.adminSuspendedByName, current?.adminSuspendedAt]
    .filter((part): part is string => Boolean(part))
    .join(" · ");

  // ★ 변경 (5단계): [운영 중지] / [운영 재개] — form 제출
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (actionDisabled) return;
    if (isSuspended) {
      // 재개: 확인 창 없이 (규칙 8-18 ③ — 확인 창은 되돌리기 어려운 "운영 중지" 에만)
      onResume?.();
      return;
    }
    const trimmed = reason.trim();
    // 사유가 비었으면 서버에 보내지 않고 안내 (Server Action 도 한 번 더 검사)
    if (trimmed === "") {
      onSuspend?.("");
      return;
    }
    // 확인 창: [확인] 을 눌러야만 중지 요청
    if (!window.confirm(`정말 「${program.name}」을(를) 운영 중지하시겠습니까?`)) return;
    onSuspend?.(trimmed);
  }

  return (
    // ★ 변경 (5단계): div → form (Enter 가 아닌 버튼 제출, 버튼 type="submit")
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* ── 프로그램 정보 (회색 상자) ── */}
      <div className="rounded-md bg-subtle p-4">
        {/* 큰 글자: 프로그램명 */}
        <p className="text-label-14 font-bold break-all text-ink">{program.name}</p>
        {/* 작은 글자: 사찰명 · 카테고리 (Figma 모양) */}
        <p className="mt-1 text-label-12 text-muted">
          {program.templeName} · {adminProgramCategoryLabels[program.category]}
        </p>
        {/* 관리자 중지된 프로그램이면 중지한 관리자·일시 (DDL adminSuspendedBy·adminSuspendedAt) */}
        {/* ★ 변경 (5단계): 서버는 관리자 이름을 주지 않아 시각만 보일 수 있음 */}
        {isSuspended && (
          <p className="mt-1 text-label-12 text-muted">
            관리자 중지{suspendedMeta ? ` · ${suspendedMeta}` : ""}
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
        {/* ★ 변경 (5단계): defaultValue → value(reason) — 제출할 때 입력값을 읽으려고 기억 상자에 둠 */}
        <textarea
          id="admin-program-action-reason"
          rows={4}
          maxLength={500}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          readOnly={isSuspended}
          placeholder={isSuspended ? undefined : "운영을 중지하는 사유를 적어 주세요."}
          className="resize-none rounded-md border border-border bg-white p-3 text-label-13 text-ink outline-none focus:border-primary read-only:bg-subtle"
        />
      </div>

      {/* ── 버튼 ── */}
      {/* ★ 변경 (2026-12-10 — PR #68 리뷰): 저장 제한 이유를 화면에 보이게 (키보드·터치 사용자도 확인) */}
      {/* ★ 변경 (5단계): 버튼이 꺼진 이유가 있을 때만 (준비 중 · 불러오는 중 · 불러오기 실패) */}
      {blockedReason ? (
        <p id="admin-program-action-unavailable" className="text-label-12 text-muted" role="status">
          {blockedReason}
        </p>
      ) : null}
      {/* ★ 변경 (5단계): 저장 결과 안내 (성공 = 보통 글자, 실패 = 빨간 글자) */}
      {message ? (
        <p
          role="status"
          className={
            message.kind === "error" ? "text-label-13 text-error" : "text-label-13 text-muted"
          }
        >
          {message.text}
        </p>
      ) : null}
      <div className="flex justify-end gap-2">
        {/* [취소]: 고른 프로그램을 내려놓음 (화면 안 동작) — 테두리 버튼 */}
        <button
          type="button"
          onClick={onCancel}
          className={`${buttonBaseClassName} border border-border text-ink hover:bg-subtle`}
        >
          취소
        </button>
        {/* [운영 중지] 또는 [운영 재개] — 딥그린 주요 버튼 */}
        {/* ★ 변경 (5단계): 서버 연결 · 상태 불러옴 · 저장 중 아님 → 켜짐. 저장 중에는 글자가 "처리 중…" */}
        <button
          type="submit"
          disabled={actionDisabled}
          title={blockedReason ?? undefined}
          aria-describedby={blockedReason ? "admin-program-action-unavailable" : undefined}
          className={`${buttonBaseClassName} bg-primary text-white hover:bg-primary-hover`}
        >
          {pending ? "처리 중…" : isSuspended ? "운영 재개" : "운영 중지"}
        </button>
      </div>
    </form>
  );
}
