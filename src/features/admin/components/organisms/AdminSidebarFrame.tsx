/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminSidebarFrame.tsx
 * 화면: 관리자 화면 전체 — 사이드바 자리 (좁은 화면에서는 접고, [메뉴] 버튼으로 펼침)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 사이드바(AdminSidebar)를 감싸는 "틀"입니다. 사이드바 내용은 바꾸지 않고, 보여 주는 방식만 화면 폭에 따라 다르게 합니다.
 *   · 768px 이상(md): 지금처럼 왼쪽에 256px 사이드바가 늘 보임 (바뀐 것 없음)
 *   · 768px 미만: 사이드바를 숨기고 왼쪽 위 [메뉴] 버튼을 보여 줌 → 누르면 사이드바가 화면 왼쪽에서 덮어 나옴
 *
 * [왜 만들었나 — UI 점검 2026-12-03]
 * - 390px 에서 고정 사이드바가 255px 을 차지해 본문이 119px 로 좁아지고, 페이지 전체가 옆으로 넘쳤습니다.
 *   (대시보드 466px, 회원 549px … 화면 375px 보다 넓음)
 *
 * [작동 순서]
 * 1) 좁은 화면: 왼쪽 위 [메뉴] (aria-expanded=false)
 * 2) [메뉴] → 모달 사이드바, [닫기] 버튼에 초점. Tab과 Shift+Tab은 메뉴 안에서만 순환
 * 3) 닫히는 경우: [닫기] / 어두운 바탕 누르기 / Esc 키 / 사이드바 안 링크를 눌러 다른 화면으로 이동
 *
 * [연결점]
 * - 감싸는 것: children = AdminSidebar (서버 부품 그대로 — 브라우저 코드로 바뀌지 않음)
 * - 이 부품을 부르는 곳: src/app/(admin)/layout.tsx
 *
 * [Client Component]
 * - 'use client' 필요: 열림/닫힘을 기억(useState)하고 클릭·키보드에 반응하기 때문입니다.
 *   사이드바 메뉴 자체는 children 으로 받아 서버 부품 그대로 둡니다 (팀 규칙: 'use client' 는 최소로).
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 Client Component 라는 표시
"use client";

// 기억 상자 · 화면에 붙은 뒤 할 일 · 요소 가리키기
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";

// 받는 값: 사이드바 내용 (AdminSidebar)
type AdminSidebarFrameProps = Readonly<{
  children: ReactNode;
}>;

// 이름 붙여 내보내기
export function AdminSidebarFrame({ children }: AdminSidebarFrameProps) {
  // 좁은 화면에서 사이드바가 펼쳐져 있는지
  const [open, setOpen] = useState(false);
  // 펼칠 때 초점을 옮길 [닫기] 버튼, 닫을 때 초점을 돌려줄 [메뉴] 버튼
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);

  // Tailwind md 이상으로 넓어지면 숨겨진 모달이 배경을 계속 막지 않도록 닫습니다.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 48rem)");
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches) dialogRef.current?.close();
    }
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  function openMenu() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setOpen(true);
    closeRef.current?.focus();
  }

  function closeMenu() {
    dialogRef.current?.close();
  }

  // Esc, 닫기 버튼, 배경 클릭, 메뉴 이동 모두 같은 닫힘 처리를 사용합니다.
  function restoreMenuFocus() {
    setOpen(false);
    menuRef.current?.focus();
  }

  function closeOnClick(event: MouseEvent<HTMLDialogElement>) {
    if (
      event.target === event.currentTarget ||
      (event.target instanceof Element && event.target.closest("a[href]"))
    ) {
      closeMenu();
    }
  }

  function wrapTabFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const focusable = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]"),
    ).filter((element) => element.tabIndex >= 0 && element.getClientRects().length > 0);
    const first = focusable[0];
    const last = focusable.at(-1);
    const active = document.activeElement;
    if (event.shiftKey ? active === first : active === last) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  }

  return (
    <>
      {/* 넓은 화면(md 이상): 지금과 같은 고정 사이드바 */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-surface p-6 md:block">
        {children}
      </aside>

      {/* 좁은 화면(md 미만): 왼쪽 위 [메뉴] — 머리줄(높이 64px) 안 왼쪽 자리 */}
      <button
        ref={menuRef}
        type="button"
        aria-expanded={open}
        aria-controls="admin-mobile-sidebar"
        onClick={openMenu}
        className="fixed top-3 left-4 z-30 rounded-md border border-border bg-surface px-3 py-2 text-label-13 font-bold text-ink md:hidden"
      >
        메뉴
      </button>

      {/* showModal()로 닫기 전까지 메뉴 바깥의 클릭과 키보드 조작을 막습니다. */}
      <dialog
        ref={dialogRef}
        id="admin-mobile-sidebar"
        aria-label="관리자 메뉴"
        onClose={restoreMenuFocus}
        onClick={closeOnClick}
        onKeyDown={wrapTabFocus}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-black/40 md:hidden"
      >
        <div className="absolute inset-y-0 left-0 flex w-64 max-w-[85vw] flex-col gap-4 overflow-y-auto border-r border-border bg-surface p-6">
          <button
            ref={closeRef}
            type="button"
            onClick={closeMenu}
            className="self-end rounded-md border border-border px-3 py-1.5 text-label-12 text-ink hover:bg-subtle"
          >
            닫기
          </button>
          {children}
        </div>
      </dialog>
    </>
  );
}
