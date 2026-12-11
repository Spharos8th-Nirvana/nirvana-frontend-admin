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
 * 4) 처리 중에는 버튼이 "처리 중…" 으로 잠기고, Esc 로 닫히지 않으며, 두 번 눌러도 한 번만 보냅니다.
 * 5) 실패 → 대화상자 안에 이유 안내 (입력한 사유는 남음)
 * 6) ★ 변경 (2026-12-11, PR #100 리뷰): 성공 → 대화상자를 닫고, 표 바깥 안내 칸(organisms/AdminTempleSuspendNotice)에
 *    "○○ 사찰 운영을 중지했습니다." 를 띄우고 초점을 검색어 칸으로 옮깁니다.
 *    예전: 성공 안내가 이 대화상자 안에 있어서, "운영 중" 필터를 켠 채 중지하면 목록이 새로 그려지며
 *          이 줄(과 대화상자)이 사라져 안내를 볼 수 없었고 키보드 초점도 사라졌음
 *
 * [Client Component]
 * - 대화상자 열고 닫기 · 입력 글자 기억(useState) · 처리 중 상태는 브라우저에서만 할 수 있어 'use client'
 * - 표(AdminTempleTable)는 서버 부품이고, 이 작은 부품만 브라우저 코드입니다.
 * ─────────────────────────────────────────────────────────────
 */

"use client";

// createContext · useContext: 표 바깥 안내 칸과 잇는 통로, useId: 제목 id, useRef: 대화상자 손잡이 · 두 번 보내기 막기,
// useState: 사유 글자 · 실패 안내, useTransition: 처리 중 표시
import { createContext, useContext, useId, useRef, useState, useTransition } from "react";

// 운영 중지 Server Action (#98)
import { suspendTempleAction } from "../../actions/admin-temple-actions";
// 실패 결과 모양
import type { AdminActionResult } from "../../api/admin-action-result";
// 중지 사유 최대 글자 수 (255)
import { ADMIN_TEMPLE_STATUS_REASON_MAX_LENGTH } from "../../types/admin-temple";

// ★ 변경 (PR #100 리뷰): 성공을 표 바깥 안내 칸에 알리는 통로
//   안내 칸(organisms/AdminTempleSuspendNotice)이 값을 넣어 주고, 이 버튼은 성공하면 사찰 이름을 넘겨 부름
//   (통로를 이 molecule 에 두고 organism 이 가져다 씀 — 의존 방향 molecule → organism)
//   안내 칸 밖에서 쓰면 아무 일도 하지 않음 (기본값)
export const TempleSuspendNoticeContext = createContext<(templeName: string) => void>(() => {});

// 받는 값: 사찰 번호 · 이름(제목 · 버튼 설명 · 안내용) · 중지할 수 있는지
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
  // 실패 안내 (성공 안내는 표 바깥 안내 칸이 보여 줌)
  const [failure, setFailure] = useState<AdminActionResult | null>(null);
  // 처리 중 (버튼 "처리 중…" · 입력칸 잠금)
  const [pending, startTransition] = useTransition();
  // 보내는 중인지 (화면이 다시 그려지기 전에 또 눌러도 막으려고 ref)
  const inFlight = useRef(false);
  // ★ 변경 (PR #100 리뷰): 표 바깥 안내 칸에 성공을 알리는 함수
  const notifySuspended = useContext(TempleSuspendNoticeContext);

  return (
    <>
      {/* 중지할 수 있는 사찰에만 [운영 중지]. 열 때 지난 실패 안내는 지움 */}
      {canSuspend && (
        <button
          type="button"
          aria-label={`${templeName} 사찰 운영 중지`}
          className="rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap hover:bg-subtle"
          onClick={() => {
            setFailure(null);
            dialog.current?.showModal();
          }}
        >
          운영 중지
        </button>
      )}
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
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={(event) => {
            // 기본 동작(페이지 새로고침)을 막고 직접 보냄
            event.preventDefault();
            if (inFlight.current) return;
            const data = new FormData(event.currentTarget);
            inFlight.current = true;
            setFailure(null);
            startTransition(async () => {
              try {
                const result = await suspendTempleAction(templeId, null, data);
                if (result.ok) {
                  // ★ 변경 (PR #100 리뷰): 성공 → 대화상자를 닫고 표 바깥 안내 칸에 알림 (안내 칸이 초점을 검색어 칸으로 옮김)
                  //   필터 때문에 이 줄이 곧 사라져도, 안내 칸은 표 바깥이라 남음
                  dialog.current?.close();
                  setReason("");
                  notifySuspended(templeName);
                } else {
                  setFailure(result);
                }
              } catch {
                setFailure({
                  ok: false,
                  reason: "unavailable",
                  message: "사찰 운영을 중지하지 못했습니다.",
                });
              } finally {
                inFlight.current = false;
              }
            });
          }}
        >
          {/* 중지할 수 있을 때만 사유 입력칸 */}
          {canSuspend && (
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
          {/* 실패 안내: role="alert" (화면 읽기 프로그램이 바로 읽음) */}
          {failure && !failure.ok && (
            <p role="alert" className="text-label-13">
              {failure.message}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={() => dialog.current?.close()}
              className="rounded-md border border-border px-3 py-2 text-label-13 hover:bg-subtle"
            >
              취소
            </button>
            {canSuspend && (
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
