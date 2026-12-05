/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/utils/use-unsaved-changes-warning.ts
 * 화면: 관리자 편집 화면 (FAQ 등록·수정, 알림 템플릿 등록·수정) 에서 "저장하지 않고 나가기" 막기
 * ─────────────────────────────────────────────────────────────
 *
 * ★ 새 파일 (2026-12-05, 새 Admin #38 — 편집 화면 나갈 때 경고)
 *
 * [이 파일은 무엇인가]
 * - 편집 화면에서 입력한 내용이 처음 값과 달라졌을 때(= 저장하지 않은 변경이 있을 때),
 *   화면을 떠나기 전에 한 번 묻는 "경고 도우미" 함수 하나입니다. (React 의 hook: 이름이 use 로 시작)
 * - 편집 화면은 새 탭으로 열리는 경우가 많아, 실수로 탭을 닫거나 메뉴를 눌러 입력이 사라지는 일을 막습니다.
 *
 * [무엇을 막나]
 * 1) 탭 닫기 · 새로고침 · 주소창 이동 → 브라우저 기본 경고 창 (beforeunload)
 *    - 이 경고 창의 글자는 브라우저가 정합니다. (보안 때문에 웹 페이지가 글자를 바꿀 수 없음)
 * 2) 화면 안 링크 클릭 (사이드바 메뉴 · [취소] · 위치 줄 등) → "저장하지 않은 내용이 있어요. 나갈까요?" 확인 창
 *    - [확인] 이면 그대로 이동, [취소] 면 이동을 멈추고 화면에 남습니다.
 *    - 새 탭으로 여는 링크(target="_blank"), Ctrl·Shift·가운데 버튼 클릭(새 탭·새 창)은 지금 화면을 떠나지 않으므로 묻지 않습니다.
 *    - 같은 화면 안 이동(#표시만 바뀌는 링크)과 다른 사이트 주소는 묻지 않습니다 (다른 사이트는 1번 브라우저 경고가 막음).
 *
 * [작동 순서]
 * 1) 편집 부품이 hasUnsavedChanges(참/거짓)를 넘겨 이 함수를 부릅니다.
 * 2) 참이면 브라우저에 두 가지 "귀"(이벤트 듣기)를 붙입니다: beforeunload, 문서 전체 click(가장 먼저 듣는 capture 단계)
 * 3) 거짓이 되거나 화면을 떠나면 그 귀를 뗍니다 (useEffect 의 정리 함수)
 *
 * [연결점]
 * - 이 파일을 쓰는 곳: templates/AdminFaqEditorTemplate.tsx, templates/AdminNotificationEditorTemplate.tsx
 * - 공지 편집(templates/AdminNoticeEditorTemplate.tsx)은 PR #28 과 같은 파일이라, #28 병합 뒤 같은 방식으로 붙일 예정
 *
 * [Server / Client]
 * - 'use client' 표시는 없지만, useEffect 와 window 를 쓰므로 Client Component(편집 부품) 안에서만 부릅니다.
 * ─────────────────────────────────────────────────────────────
 */

// 화면이 그려진 뒤 브라우저에 "귀"를 붙이고 떼는 React 도구
import { useEffect } from "react";

// 확인 창에 보여 줄 글 (쉬운 말, 다른 편집 화면에서도 같은 글)
const LEAVE_MESSAGE = "저장하지 않은 내용이 있어요. 이 화면을 나갈까요?";

// 이름 붙여 내보내기. hasUnsavedChanges: 저장하지 않은 변경이 있으면 true
export function useUnsavedChangesWarning(hasUnsavedChanges: boolean) {
  useEffect(() => {
    // 변경이 없으면 아무것도 붙이지 않음 (경고가 필요 없음)
    if (!hasUnsavedChanges) return;

    // 1) 탭 닫기 · 새로고침: 기본 동작을 막으면 브라우저가 자기 경고 창을 띄움
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      // 옛 브라우저는 returnValue 에 글자가 있어야 경고를 띄움 (글자 자체는 보여 주지 않음)
      event.returnValue = "";
    }

    // 2) 화면 안 링크 클릭: 이 화면을 떠나는 링크면 먼저 물어봄
    function handleClick(event: MouseEvent) {
      // 이미 다른 곳에서 막은 클릭 · 왼쪽 버튼이 아닌 클릭 · Ctrl/⌘/Shift/Alt 를 누른 클릭(새 탭·새 창) 은 지나감
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      // 누른 곳에서 가장 가까운 링크(<a href>)를 찾음 (링크 안의 글자·그림을 눌러도 찾도록)
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      // 새 탭으로 여는 링크 · 파일 내려받기 링크는 지금 화면을 떠나지 않으므로 지나감
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      // 링크 주소를 지금 주소와 비교
      const next = new URL(anchor.href, window.location.href);
      // 다른 사이트는 1) 브라우저 경고가 막음 / 같은 화면 안(#표시만 다름)은 떠나는 것이 아님
      if (next.origin !== window.location.origin) return;
      if (next.pathname === window.location.pathname && next.search === window.location.search) {
        return;
      }
      // 물어봄: [취소] 면 클릭을 멈춤 (Next.js Link 도 이동하지 않음)
      if (!window.confirm(LEAVE_MESSAGE)) {
        event.preventDefault();
        event.stopPropagation();
      }
    }

    // 귀 붙이기. click 은 capture(true) 로 붙여 Next.js Link 보다 먼저 듣고 막을 수 있게 함
    window.addEventListener("beforeunload", handleBeforeUnload);
    document.addEventListener("click", handleClick, true);
    // 정리: 변경이 없어지거나 화면을 떠나면 귀를 뗌 (붙인 그대로 떼야 함)
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      document.removeEventListener("click", handleClick, true);
    };
  }, [hasUnsavedChanges]);
}
