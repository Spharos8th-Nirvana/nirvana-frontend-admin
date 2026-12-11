/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/molecules/AdminTempleSuspendControl.tsx  (★ 새 파일 2026-12-11, #98)
 * 화면: 등록 사찰 표(AdminTempleTable) 관리 칸의 [운영 중지] 버튼 + 사유 입력 대화상자
 * ─────────────────────────────────────────────────────────────
 *
 * [작동 순서]
 * 1) [운영 중지]는 운영 중(ACTIVE)이고 전환 중이 아닌 사찰에만 보입니다. (canSuspend)
 * 2) 누르면 브라우저 기본 대화상자(dialog)가 열리고, 중지 사유를 적습니다. (필수, 255자까지)
 *    → 되돌릴 수 없는 관리자 조치라서 바로 실행하지 않고 대화상자에서 한 번 더 확인합니다. (규칙 8-18: 확인은 되돌릴 수 없는 버튼에만)
 * 3) 대화상자의 [운영 중지] → Server Action(suspendTempleAction) 이 서버에서 다시 검사 후 API 호출
 * 4) 처리 중에는 버튼이 "처리 중…" 으로 잠기고, Esc 로 닫히지 않습니다.
 * 5) 성공 → "사찰 운영을 중지했습니다." + [닫기], 실패 → 이유 안내 (입력한 사유는 남음)
 *
 * [Client Component]
 * - 대화상자 열고 닫기 · 입력 글자 기억(useState) · 처리 중 상태(useActionState)는 브라우저에서만 할 수 있어 'use client'
 * - 표(AdminTempleTable)는 서버 부품이고, 이 작은 부품만 브라우저 코드입니다.
 * ─────────────────────────────────────────────────────────────
 */

"use client";

// useActionState: Server Action 결과 · 처리 중 여부, useId: 제목 id, useRef: 대화상자 손잡이, useState: 사유 글자
import { useActionState, useId, useRef, useState } from "react";

// 운영 중지 Server Action (#98)
import { suspendTempleAction } from "../../actions/admin-temple-actions";
// 중지 사유 최대 글자 수 (255)
import { ADMIN_TEMPLE_STATUS_REASON_MAX_LENGTH } from "../../types/admin-temple";

// 받는 값: 사찰 번호 · 이름(제목 · 버튼 설명용) · 중지할 수 있는지
type Props = Readonly<{
  templeId: string;
  templeName: string;
  canSuspend: boolean;
}>;

export function AdminTempleSuspendControl({ templeId, templeName, canSuspend }: Props) {
  // 대화상자(<dialog>) 를 열고 닫을 손잡이
  const dialog = useRef<HTMLDialogElement>(null);
  // 제목 id (aria-labelledby 로 대화상자 이름에 씀)
  const titleId = useId();
  // 사유 입력 글자 (실패해도 남게 직접 기억)
  const [reason, setReason] = useState("");
  // result = 지난 처리 결과, action = form 에 붙일 함수, pending = 처리 중
  // bind(null, templeId): Server Action 첫 값에 사찰 번호를 미리 넣어 둠
  const [result, action, pending] = useActionState(suspendTempleAction.bind(null, templeId), null);

  return (
    <>
      {/* 중지할 수 있는 사찰에만 [운영 중지] */}
      {canSuspend && (
        <button
          type="button"
          aria-label={`${templeName} 사찰 운영 중지`}
          className="rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap hover:bg-subtle"
          onClick={() => dialog.current?.showModal()}
        >
          운영 중지
        </button>
      )}
      {/* 대화상자는 늘 그려 둠 — 성공 뒤 사찰이 "비활성"이 되어 canSuspend 가 false 여도 결과 안내를 보여 주려고 */}
      {/* onCancel: 처리 중에는 Esc 로 닫히지 않게 */}
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onCancel={(event) => {
          if (pending) event.preventDefault();
        }}
        className="m-auto w-[calc(100%_-_2rem)] max-w-md rounded-xl border border-border bg-surface p-5 text-ink backdrop:bg-black/40"
      >
        <h3 id={titleId} className="text-body-15 font-bold">
          {templeName} 사찰 운영 중지
        </h3>
        <form action={action} className="mt-4 flex flex-col gap-3">
          {/* 아직 성공 전이고 중지할 수 있으면 사유 입력칸 */}
          {!result?.ok && canSuspend && (
            <label className="flex flex-col gap-2 text-label-13">
              중지 사유
              <textarea
                name="reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                required
                disabled={pending}
                maxLength={ADMIN_TEMPLE_STATUS_REASON_MAX_LENGTH}
                className="min-h-24 rounded-md border border-border bg-white p-2"
              />
            </label>
          )}
          {/* 결과 안내: 성공은 status, 실패는 alert (화면 읽기 프로그램이 바로 읽음) */}
          {result && (
            <p role={result.ok ? "status" : "alert"} className="text-label-13">
              {result.ok ? "사찰 운영을 중지했습니다." : result.message}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={() => dialog.current?.close()}
              className="rounded-md border border-border px-3 py-2 text-label-13 hover:bg-subtle"
            >
              {result?.ok ? "닫기" : "취소"}
            </button>
            {!result?.ok && canSuspend && (
              <button
                type="submit"
                disabled={pending}
                className="rounded-md bg-primary px-3 py-2 text-label-13 font-bold text-white disabled:opacity-50"
              >
                {pending ? "처리 중…" : "운영 중지"}
              </button>
            )}
          </div>
        </form>
      </dialog>
    </>
  );
}
