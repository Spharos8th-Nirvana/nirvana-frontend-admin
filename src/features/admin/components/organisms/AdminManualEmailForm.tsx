/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminManualEmailForm.tsx  (★ 새 파일 2026-12-11, #102)
 * 화면: 알림 관리 → [발송 내역] 탭 맨 위 "수동 이메일 발송" 칸
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 받는 주소 · 제목 · 본문을 적어 이메일 한 통을 직접 보내는 칸입니다.
 *   (POST /api/v1/admin/notification-deliveries/manual-send — 보낸 기록은 발송 내역에 남음)
 *
 * [작동 순서]
 * 1) 처음에는 접혀 있고 [이메일 작성]을 누르면 입력칸이 펼쳐집니다. (실수로 보내지 않게)
 * 2) 입력칸 글자 수 제한은 Swagger 와 같음 (주소 254 · 제목 200 · 본문 5,000), 셋 다 필수
 * 3) [이메일 발송] → "○○ 주소로 이메일 한 통을 보내시겠습니까?" 확인 창 (되돌릴 수 없는 발송이라 확인, 규칙 8-18)
 * 4) 보내는 중에는 입력칸 · 버튼이 잠기고 "발송 중…", 두 번 눌러도 한 번만 보냄 (inFlight)
 * 5) 성공 → "이메일을 발송했습니다." + 입력칸 비움 / 실패 → 이유 안내 (입력한 글자는 남음)
 * 6) ★ 변경 (2026-12-11, PR #103 리뷰): 결과를 모를 때(서버 500 · 응답 없이 연결 끊김)
 *    - 백엔드는 메일을 보낸 뒤 이력을 저장해서, 메일은 갔는데 발송 내역에 기록이 없을 수 있습니다.
 *      → "발송 결과를 확인할 수 없습니다. 메일이 이미 도착했을 수 있고 … 받는 분께 도착했는지 먼저 확인해 주세요."
 *    - 그때 보낸 주소 · 제목 · 본문을 기억해 두고, 같은 내용을 다시 보내려 하면 확인 창에 중복 발송 경고를 더 붙임
 *      (내용이 다르거나, 그 뒤 발송 결과가 확실해지면(성공 · 입력 오류 등) 경고하지 않음)
 *
 * [Client Component]
 * - 펼치기 · 입력 · 처리 중 상태가 브라우저에서만 되므로 'use client'
 * ─────────────────────────────────────────────────────────────
 */

"use client";

import { useRef, useState, useTransition } from "react";
import { sendManualEmailAction } from "../../actions/admin-notification-actions";
import type { AdminActionResult } from "../../api/admin-action-result";
// 글자 수 제한 + ★ 변경 (PR #103 리뷰): 결과를 모를 때 안내 문장 (Server Action 과 같은 문장)
import {
  adminManualEmailLimits,
  adminManualEmailUnknownMessage,
} from "../../types/admin-notification";

// 입력칸 공통 모양
const inputClassName = "w-full rounded-md border border-border bg-white px-3 py-2 text-ink";

export function AdminManualEmailForm() {
  // 보내는 중인지 (다시 그려지기 전에 또 눌러도 막으려고 ref)
  const inFlight = useRef(false);
  // 입력칸이 펼쳐져 있는지 (처음 접힘)
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  // 지난 발송 결과 (안내 글)
  const [result, setResult] = useState<AdminActionResult | null>(null);
  // ★ 변경 (PR #103 리뷰): 결과를 모른 채 끝난 발송의 내용(주소 · 제목 · 본문을 이어 붙인 글자). 없으면 null
  //   같은 내용을 다시 보내려 할 때 중복 발송 경고를 띄우려고 기억 (화면을 새로 고치면 사라짐)
  const unknownSent = useRef<string | null>(null);

  return (
    <section
      className="rounded-xl border border-border bg-surface p-5"
      aria-labelledby="manual-email-title"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="manual-email-title" className="text-body-15 font-bold text-ink">
          수동 이메일 발송
        </h2>
        <button
          type="button"
          disabled={pending}
          aria-expanded={open}
          aria-controls="manual-email-form"
          className="rounded-md border border-border px-3 py-2 text-label-13 hover:bg-subtle disabled:opacity-40"
          onClick={() => {
            setResult(null);
            setOpen(!open);
          }}
        >
          {open ? "닫기" : "이메일 작성"}
        </button>
      </div>
      <form
        id="manual-email-form"
        hidden={!open}
        className="mt-4 space-y-3 text-label-14"
        onSubmit={(event) => {
          event.preventDefault();
          if (inFlight.current) return;
          const form = event.currentTarget;
          const data = new FormData(form);
          const recipient = String(data.get("address") ?? "").trim();
          // ★ 변경 (PR #103 리뷰): 이번 내용 (서버와 같게 앞뒤 빈칸 · 줄바꿈 모양을 맞춰 비교)
          const signature = JSON.stringify([
            recipient,
            String(data.get("subject") ?? "").trim(),
            String(data.get("content") ?? "").replace(/\r\n/g, "\n"),
          ]);
          // 직전에 결과를 모른 채 끝난 것과 같은 내용이면 경고를 앞에 붙임
          const duplicateWarning =
            unknownSent.current === signature
              ? "직전 발송 결과를 확인하지 못한 같은 내용입니다. 이미 도착했다면 두 번 받게 됩니다.\n\n"
              : "";
          // 되돌릴 수 없는 발송이라 확인 창
          if (
            !window.confirm(`${duplicateWarning}${recipient} 주소로 이메일 한 통을 보내시겠습니까?`)
          )
            return;

          inFlight.current = true;
          setResult(null);
          startTransition(async () => {
            try {
              const response = await sendManualEmailAction(data);
              setResult(response);
              if (response.ok) form.reset();
              // ★ 변경 (PR #103 리뷰): 결과를 모름(unavailable) → 이 내용을 기억, 그 밖(성공 · 입력 오류 · 로그인 · 권한) → 잊음
              unknownSent.current =
                !response.ok && response.reason === "unavailable" ? signature : null;
            } catch {
              // 화면과 서버 사이 연결이 끊김 → 서버에서는 보냈을 수 있음
              unknownSent.current = signature;
              setResult({
                ok: false,
                reason: "unavailable",
                message: adminManualEmailUnknownMessage,
              });
            } finally {
              inFlight.current = false;
            }
          });
        }}
      >
        {/* fieldset disabled: 보내는 중에는 안의 입력칸 · 버튼이 모두 잠김 */}
        <fieldset disabled={pending} className="flex min-w-0 flex-col gap-3">
          <label className="flex flex-col gap-1">
            받는 이메일
            <input
              type="email"
              name="address"
              maxLength={adminManualEmailLimits.address}
              required
              className={inputClassName}
            />
          </label>
          <label className="flex flex-col gap-1">
            제목
            <input
              name="subject"
              maxLength={adminManualEmailLimits.subject}
              required
              className={inputClassName}
            />
          </label>
          <label className="flex flex-col gap-1">
            본문
            <textarea
              name="content"
              rows={5}
              maxLength={adminManualEmailLimits.content}
              required
              className={inputClassName}
            />
          </label>
          <button
            type="submit"
            className="self-start rounded-md bg-primary px-4 py-2 font-bold text-white disabled:opacity-40"
          >
            {pending ? "발송 중…" : "이메일 발송"}
          </button>
        </fieldset>
        {result && (
          <p role={result.ok ? "status" : "alert"} className="text-label-13">
            {result.ok ? "이메일을 발송했습니다." : result.message}
          </p>
        )}
      </form>
    </section>
  );
}
