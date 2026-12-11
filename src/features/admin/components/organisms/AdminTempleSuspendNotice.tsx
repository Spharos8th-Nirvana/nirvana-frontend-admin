/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminTempleSuspendNotice.tsx  (★ 새 파일 2026-12-11, #98 · PR #100 리뷰)
 * 화면: 등록 사찰 (/operators/temples) — 표 바로 위 "운영 중지 결과" 안내 칸 + 표를 감싸는 묶음
 * ─────────────────────────────────────────────────────────────
 *
 * [왜 만들었나 — PR #100 리뷰 (emilyland)]
 * - "운영 중" 필터를 켠 채 [운영 중지]에 성공하면, 목록을 다시 받으면서 그 사찰 줄이 빠집니다.
 *   예전에는 성공 안내가 그 줄 안의 대화상자에 있어서 줄과 함께 사라졌고, 키보드 초점도 갈 곳을 잃었습니다.
 * - 그래서 안내를 표 "바깥"인 이 칸에 두고, 성공하면 초점을 화면에 늘 남아 있는 검색어 칸으로 옮깁니다.
 *
 * [작동 순서]
 * 1) page.tsx 가 표(AdminTempleTable)를 이 부품으로 감쌉니다. (표는 서버 부품 그대로 — children 으로 받음)
 * 2) 줄 안의 [운영 중지](AdminTempleSuspendControl)가 성공하면 TempleSuspendNoticeContext 로 받은 함수를 부름
 * 3) 이 칸이 "○○ 사찰 운영을 중지했습니다." 를 보여 주고 (role="status" — 화면 읽기 프로그램이 읽음),
 *    화면이 다시 그려진 뒤 검색어 칸(#admin-temple-keyword)에 초점을 옮깁니다.
 * 4) 이 부품은 표 바깥에 있어 줄이 사라져도 안내가 남습니다. [닫기]로 안내를 지울 수 있습니다.
 *
 * [Client Component]
 * - 안내 글을 기억(useState)하고 초점을 옮겨야 해서 'use client'
 * ─────────────────────────────────────────────────────────────
 */

"use client";

// useCallback: 알림 함수를 한 번만 만듦, useEffect: 그린 뒤 초점 옮기기, useState: 안내 글 기억
import { useCallback, useEffect, useState, type ReactNode } from "react";
// 줄 안의 [운영 중지]와 이 칸을 잇는 통로 (molecule 쪽에 두고 여기서 가져다 씀 — 의존 방향 molecule → organism)
import { TempleSuspendNoticeContext } from "../molecules/AdminTempleSuspendControl";

// 성공하면 초점을 옮길 곳 = 검색줄의 검색어 칸 (molecules/AdminTempleSearchBar.tsx 의 id)
const FOCUS_TARGET_ID = "admin-temple-keyword";

export function AdminTempleSuspendNotice({ children }: Readonly<{ children: ReactNode }>) {
  // 안내 글 (+ 같은 글이 또 와도 다시 알리려고 번호를 함께 둠)
  const [notice, setNotice] = useState<{ text: string; id: number } | null>(null);

  // 성공 알림을 받으면 안내 글을 바꿈 (번호가 바뀌어 아래 useEffect 가 다시 돎)
  const notify = useCallback((templeName: string) => {
    setNotice((previous) => ({
      text: `${templeName} 사찰 운영을 중지했습니다.`,
      id: (previous?.id ?? 0) + 1,
    }));
  }, []);

  // 안내가 바뀐 뒤(화면이 다시 그려진 뒤) 검색어 칸으로 초점 이동 — 사라진 줄 대신 남아 있는 곳
  useEffect(() => {
    if (!notice) return;
    document.getElementById(FOCUS_TARGET_ID)?.focus();
  }, [notice]);

  return (
    <TempleSuspendNoticeContext.Provider value={notify}>
      {/* 안내 칸: 늘 그려 두고(role="status") 글만 바꿈 → 화면 읽기 프로그램이 바뀐 글을 읽음 */}
      <div role="status" aria-live="polite" className="empty:hidden">
        {notice && (
          <p className="flex items-center justify-between gap-3 rounded-md border border-border bg-subtle px-4 py-3 text-label-13 text-ink">
            <span className="wrap-anywhere">{notice.text}</span>
            <button
              type="button"
              className="shrink-0 text-label-12 underline"
              onClick={() => setNotice(null)}
            >
              닫기
            </button>
          </p>
        )}
      </div>
      {children}
    </TempleSuspendNoticeContext.Provider>
  );
}
