"use client";

/**
 * ★ 변경 (2026-12-05, PR #27 리뷰 반영 — 미현 님 인라인 코멘트 2건)
 * 1) Web Locks 가 없는 브라우저: 예전에는 갱신을 아예 하지 않고 만료 시각에 새로고침해 /login 으로 갔습니다.
 *    이제 auth/session-coordination.ts 의 runExclusive 가 localStorage 임대로 차례를 대신 정해, 한 탭만 갱신하고
 *    실제 갱신 뒤 받은 새 만료 시각(timing)으로 다음 갱신을 다시 잡습니다. 로그아웃도 같은 차례를 거칩니다.
 * 2) 갱신 중 다른 탭 로그아웃: 로그아웃 버튼은 먼저 announceLogout 으로 시각을 남기고 다른 탭에 알립니다.
 *    - 알림을 받은 탭은 더 이상 갱신하지 않습니다 (지운 세션을 새 토큰으로 되살리지 않게).
 *    - 이미 갱신 중이던 탭은 갱신을 마친 뒤 "내가 갱신을 시작한 뒤 로그아웃이 있었나"를 보고,
 *      있었으면 곧바로 logoutAdmin 을 다시 불러 새 쿠키를 지우고 새 refresh token 도 Gateway 에서 폐기합니다.
 *    - 같은 브라우저 안의 경쟁만 막습니다. 로그아웃 시 같은 로그인의 토큰을 모두 폐기하는 서버 처리는 백엔드 확인 필요.
 */

import { useEffect, useRef, useTransition, type FormEvent } from "react";

import { logoutAdmin, renewAdminSession } from "@/features/admin/auth/actions";
// ★ 변경: 차례 지키기 · 로그아웃 알림 도구 (Web Locks 가 없어도 동작)
import {
  announceLogout,
  lastLogoutAt,
  onLogoutAnnounced,
  runExclusive,
} from "@/features/admin/auth/session-coordination";
import type { AdminSessionSchedule } from "@/features/admin/auth/session-token";

// ★ 변경: 자물쇠 이름(sessionLock)은 auth/session-coordination.ts 로 옮김 — 같은 사이트의 탭들은 쿠키를 공유하므로
//   갱신과 로그아웃을 직렬화합니다.

export function AdminSessionControls({ expiresAt, renewAt, serverNow }: AdminSessionSchedule) {
  const [loggingOut, startLogout] = useTransition();
  // ★ 변경: 이 탭이 스스로 로그아웃 중인지 (자기 알림을 받아 다른 동작을 하지 않게)
  const loggingOutHere = useRef(false);

  useEffect(() => {
    let timing = { expiresAt, renewAt, serverNow };
    let offset = Date.now() - serverNow;
    let timer: number | undefined;
    let disposed = false;
    let updating = false;
    let transportFailed = false;
    // ★ 변경: 다른 탭에서 로그아웃 알림을 받았는지 (받았으면 다시 갱신하지 않음)
    let logoutSeen = false;

    function now() {
      return Date.now() - offset;
    }

    function schedule(when: number) {
      window.clearTimeout(timer);
      timer = window.setTimeout(
        () => void check(),
        Math.min(2_147_483_647, Math.max(0, when - now())),
      );
    }

    async function check() {
      // ★ 변경: 로그아웃 알림을 받았으면 갱신하지 않음
      if (disposed || updating || logoutSeen) return;
      // ★ 변경: 예전 `|| !navigator.locks` 조건을 뺌 — Web Locks 가 없어도 아래에서 대체 차례로 갱신 (리뷰 1)
      if (transportFailed) {
        if (now() >= timing.expiresAt) window.location.reload();
        else schedule(timing.expiresAt);
        return;
      }
      if (now() < timing.renewAt) {
        schedule(timing.renewAt);
        return;
      }

      updating = true;
      // ★ 변경: 갱신을 시작한 시각 (이 뒤에 로그아웃이 있었는지 비교용, 같은 브라우저 시계)
      const startedAt = Date.now();
      try {
        // ★ 변경: navigator.locks.request 대신 runExclusive — Web Locks 가 있으면 그대로, 없으면 localStorage 임대
        const next = await runExclusive(async () =>
          disposed || logoutSeen ? timing : renewAdminSession(),
        );
        if (disposed) return;
        // ★ 변경: 갱신하는 사이 로그아웃이 있었으면, 새 쿠키를 지우고 새 refresh token 도 폐기 (리뷰 2)
        if (logoutSeen || lastLogoutAt() >= startedAt) {
          logoutSeen = true;
          await runExclusive(() => logoutAdmin());
          return;
        }
        if (!next) {
          window.location.replace("/login?session=expired");
          return;
        }
        // 실제 갱신 뒤 받은 새 만료 시각으로 다음 갱신을 잡음
        timing = next;
        offset = Date.now() - next.serverNow;
        schedule(timing.renewAt);
      } catch {
        transportFailed = true;
        if (!disposed) schedule(timing.expiresAt);
      } finally {
        updating = false;
      }
    }

    function checkVisibleTab() {
      if (document.visibilityState === "visible") void check();
    }

    // ★ 변경: 다른 탭의 로그아웃 알림 → 갱신을 멈추고, 그 탭의 로그아웃이 끝난 뒤(차례를 받은 뒤) 새로고침해
    //   보호 화면 접근을 다시 검사받음 (쿠키가 지워졌으면 /login 으로)
    const stopListening = onLogoutAnnounced(() => {
      if (loggingOutHere.current || logoutSeen) return;
      logoutSeen = true;
      window.clearTimeout(timer);
      void runExclusive(async () => undefined).then(() => {
        if (!disposed) window.setTimeout(() => window.location.reload(), 300);
      });
    });

    void check();
    document.addEventListener("visibilitychange", checkVisibleTab);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", checkVisibleTab);
      stopListening();
    };
  }, [expiresAt, renewAt, serverNow]);

  function handleLogout(event: FormEvent<HTMLFormElement>) {
    // ★ 변경: Web Locks 가 없어도 기본 form 제출 대신 차례를 거쳐 로그아웃 (리뷰 1·2)
    event.preventDefault();
    loggingOutHere.current = true;
    // ★ 변경: 먼저 다른 탭에 알림 → 그 탭들은 갱신을 멈추고, 이미 갱신 중이면 끝난 뒤 다시 로그아웃
    announceLogout();
    startLogout(() => runExclusive(() => logoutAdmin()));
  }

  return (
    // JavaScript 가 아직 준비되지 않았으면 기본 form 제출(action)로 로그아웃
    <form action={logoutAdmin} onSubmit={handleLogout}>
      <button
        type="submit"
        disabled={loggingOut}
        className="rounded-md border border-ink px-4 py-2 text-label-13 text-ink hover:bg-subtle disabled:opacity-60"
      >
        {loggingOut ? "로그아웃 중…" : "로그아웃"}
      </button>
    </form>
  );
}
