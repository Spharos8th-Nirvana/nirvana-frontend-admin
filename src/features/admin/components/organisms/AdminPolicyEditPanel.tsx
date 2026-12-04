/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminPolicyEditPanel.tsx
 * 화면: 관리자 정책 관리 (/policies) 오른쪽의 "정책 수정" 칸
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 표에서 [수정]으로 고른 신고 숨김 기준 하나를 보여 주고, 새 값을 적어 [저장]하는 칸입니다.
 * - 아무것도 고르지 않았으면 "목록에서 [수정]을 누르면…" 안내만 보여 줍니다.
 * - 값을 직접 기억하지 않습니다. [저장]을 누르면 적은 글자를 위(묶음 부품)에 넘기고, 검사·반영은 묶음 부품이 합니다.
 *   [취소]를 누르면 고른 기준을 내려놓습니다. (기억은 templates/AdminPoliciesTemplate.tsx 한 곳)
 *
 * [화면 배치 — Figma "12. 정책 관리" 오른쪽]
 * - 제목 "정책 수정" → 회색 상자 "선택한 정책 항목" (예: 게시글 신고 숨김 기준 · 지금 5건) → "값" 입력칸 → [취소] [저장]
 *
 * [값의 출처]
 * - 값 칸: DDL reportThresholds.threshold (INT). 숫자 칸(type="number"), 1 이상 (types/admin-policy.ts 의 최소값 — 판단)
 * - 저장은 API 가 없어 화면 안에서만 바뀝니다. (안내 글로 알려 줌)
 *
 * [작동 순서]
 * 1) 묶음 부품이 고른 기준(없으면 null), 안내 글, "저장하면 부를 함수", "취소하면 부를 함수"를 넘겨줍니다.
 * 2) null 이면 안내 글, 있으면 항목 상자 + 값 칸(처음 값 = 지금 기준) + 버튼을 그립니다.
 * 3) [저장] → form 이 제출되면 값 칸의 글자를 꺼내 onSave(글자) 로 알립니다.
 * 4) 묶음 부품이 다른 기준을 고르면 key 가 바뀌어 값 칸이 새 기준 값으로 다시 채워집니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminReportThreshold 타입·최소값 (types/admin-policy.ts), 대상 유형 이름표 (types/admin-report.ts)
 * - 이 부품을 부르는 곳: templates/AdminPoliciesTemplate.tsx
 * - 본보기: organisms/AdminProgramActionPanel.tsx (#40 — 오른쪽 조치 칸, [취소]), organisms/AdminMemberRestrictionPanel.tsx (#18)
 *
 * [Server / Client]
 * - 'use client' 는 없지만, onSave·onCancel(함수)을 받아서 Client Component(묶음 부품) 안에서만 씁니다.
 * - 값 칸은 처음 값만 주고(defaultValue) 브라우저가 기억하게 둡니다. 저장할 때 한 번만 꺼내면 되어서 따로 기억 상자가 필요 없습니다.
 * ─────────────────────────────────────────────────────────────
 */

// 대상 유형 이름표 ("게시글" 등)
import { adminReportTargetTypeLabels } from "@/features/admin/types/admin-report";
// 최소값 (값)
import { ADMIN_REPORT_THRESHOLD_MIN } from "@/features/admin/types/admin-policy";
// 기준 한 줄의 모양 (모양만 쓰므로 import type)
import type { AdminReportThreshold } from "@/features/admin/types/admin-policy";

// 안내 글 하나: kind = error(빨강) / info(보통), text = 보여 줄 글 (묶음 부품과 같은 모양)
type PolicyMessage = Readonly<{
  kind: "error" | "info";
  text: string;
}>;

// 받는 값: 고른 기준(없으면 null) / 안내 글(없으면 null) / 저장·취소하면 부를 함수
type AdminPolicyEditPanelProps = Readonly<{
  threshold: AdminReportThreshold | null;
  message: PolicyMessage | null;
  onSave: (value: string) => void;
  onCancel: () => void;
}>;

// 큰 버튼 공통 모양 ([취소] [저장]) — 다른 관리자 칸의 버튼과 같은 크기
const buttonBaseClassName = "rounded-md px-4 py-2.5 text-label-14 font-bold whitespace-nowrap";

// 이름 붙여 내보내기
export function AdminPolicyEditPanel({
  threshold,
  message,
  onSave,
  onCancel,
}: AdminPolicyEditPanelProps) {
  return (
    // 흰 카드 상자, 안의 내용을 세로로 쌓기(사이 16px)
    <section
      aria-labelledby="admin-policy-edit-title"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자 "정책 수정") */}
      <h2 id="admin-policy-edit-title" className="text-body-15 font-bold text-ink">
        정책 수정
      </h2>

      {/* 조건 ? A : B → 고른 기준이 없으면 안내 글, 있으면 수정 form */}
      {threshold === null ? (
        <p className="rounded-md bg-subtle p-4 text-label-13 text-muted">
          목록에서 [수정]을 누르면 여기에 정책 항목이 표시됩니다.
        </p>
      ) : (
        // form: [저장](type="submit")을 누르면 onSubmit 이 불림
        <form
          // key: 다른 기준을 고르면 form 을 새로 만들어 값 칸이 새 기준 값으로 다시 채워지게
          key={threshold.targetType}
          noValidate
          onSubmit={(event) => {
            // 기본 동작(페이지 새로고침)을 막음
            event.preventDefault();
            // FormData: form 안 입력칸 값들을 이름(name)으로 꺼내는 도구. "threshold" 칸의 글자를 꺼냄
            const value = new FormData(event.currentTarget).get("threshold");
            // 글자가 아니면(없으면) 빈 글자로 넘김
            onSave(typeof value === "string" ? value : "");
          }}
          className="flex flex-col gap-4"
        >
          {/* 선택한 정책 항목 (Figma 회색 상자) */}
          <div className="rounded-md bg-subtle p-4">
            <p className="text-label-12 text-muted">선택한 정책 항목</p>
            {/* 예: "게시글 신고 숨김 기준" */}
            <p className="mt-1 text-label-14 font-bold text-ink">
              {adminReportTargetTypeLabels[threshold.targetType]} 신고 숨김 기준
            </p>
            {/* 지금 값 · 마지막 수정 */}
            <p className="mt-1 text-label-12 text-muted">
              지금 {threshold.threshold}건 · 마지막 수정 {threshold.updatedAt}
            </p>
          </div>

          {/* 값 칸 (Figma 글자 "값") */}
          <div className="flex flex-col gap-2">
            <label htmlFor="admin-policy-threshold" className="text-label-13 font-bold text-ink">
              값 (건)
            </label>
            {/* type="number": 숫자 칸. min: 최소 1 (판단). step=1: 정수만. defaultValue: 처음 값 = 지금 기준 */}
            <input
              id="admin-policy-threshold"
              name="threshold"
              type="number"
              inputMode="numeric"
              min={ADMIN_REPORT_THRESHOLD_MIN}
              step={1}
              defaultValue={threshold.threshold}
              className="h-12 w-full rounded-md border border-border bg-white px-3 text-sm text-ink outline-none focus:border-primary"
            />
            {/* 이미 숨김된 글에는 영향이 없다는 안내 (DDL reportTargets.hiddenThreshold — Figma 메모) */}
            <p className="text-label-12 text-muted">
              바꾼 기준은 앞으로의 신고에만 쓰입니다. 이미 숨김된 글은 숨김 당시 기준이 따로
              남습니다.
            </p>
          </div>

          {/* 안내 글: role="status" 라서 바뀌면 화면 읽기 프로그램이 읽어 줌. 빨강 = 잘못된 값 */}
          {message && (
            <p
              role="status"
              className={`text-label-13 ${message.kind === "error" ? "text-error" : "text-muted"}`}
            >
              {message.text}
            </p>
          )}

          {/* 버튼: 오른쪽 끝에, 사이 8px (Figma 순서 [취소] [저장]) */}
          <div className="flex justify-end gap-2">
            {/* [취소]: 고른 기준을 내려놓음 — 테두리 버튼 */}
            <button
              type="button"
              onClick={onCancel}
              className={`${buttonBaseClassName} border border-border text-ink hover:bg-subtle`}
            >
              취소
            </button>
            {/* [저장]: form 제출 — 딥그린 주요 버튼 (Figma 의 검은 버튼 자리) */}
            <button
              type="submit"
              className={`${buttonBaseClassName} bg-primary text-white hover:bg-primary-hover`}
            >
              저장
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
