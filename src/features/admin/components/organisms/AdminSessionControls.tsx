"use client";

import { useEffect, useTransition, type FormEvent } from "react";

import { logoutAdmin, renewAdminSession } from "@/features/admin/auth/actions";
import type { AdminSessionSchedule } from "@/features/admin/auth/session-token";

// 같은 사이트의 탭들은 쿠키를 공유하므로 갱신과 로그아웃을 직렬화합니다.
const sessionLock = "nirvana-admin-session";

export function AdminSessionControls({ expiresAt, renewAt, serverNow }: AdminSessionSchedule) {
  const [loggingOut, startLogout] = useTransition();

  useEffect(() => {
    let timing = { expiresAt, renewAt, serverNow };
    let offset = Date.now() - serverNow;
    let timer: number | undefined;
    let disposed = false;
    let updating = false;
    let transportFailed = false;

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
      if (disposed || updating) return;
      if (transportFailed || !navigator.locks) {
        if (now() >= timing.expiresAt) window.location.reload();
        else schedule(timing.expiresAt);
        return;
      }
      if (now() < timing.renewAt) {
        schedule(timing.renewAt);
        return;
      }

      updating = true;
      try {
        const next = await navigator.locks.request(sessionLock, () =>
          disposed ? timing : renewAdminSession(),
        );
        if (disposed) return;
        if (!next) {
          window.location.replace("/login?session=expired");
          return;
        }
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

    void check();
    document.addEventListener("visibilitychange", checkVisibleTab);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", checkVisibleTab);
    };
  }, [expiresAt, renewAt, serverNow]);

  function handleLogout(event: FormEvent<HTMLFormElement>) {
    if (!navigator.locks) return;
    event.preventDefault();
    startLogout(() => navigator.locks.request(sessionLock, () => logoutAdmin()));
  }

  return (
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
