/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminHeader.tsx
 * 화면: 관리자 화면 전체 — 오른쪽 내용 위의 "머리줄" (알림 · 관리자 · 로그아웃)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - Figma 모든 관리자 화면 위에 있는 흰 머리줄입니다. 오른쪽에 [알림] · 관리자 이름 · [로그아웃].
 * - 지금은 관리자 로그인과 관리자 알림 기능이 없어서, 두 버튼은 "누를 수 없음(disabled)"으로 두고 이유를 알려 줍니다.
 *   관리자 이름 자리는 "관리자" 글자입니다. (로그인이 생기면 로그인한 관리자 이름 — DDL admins.name)
 *
 * [화면 배치 — Figma (예: "17. 시스템 관리") 위쪽 줄]
 * - 흰 바탕(bg-surface) + 아래 경계선, 높이 64px(h-16), 좌우 여백 32px (본문 p-8 과 맞춤)
 * - 오른쪽 끝: [알림] 둥근 테두리 알약 → "관리자" 흐린 글자 → [로그아웃] 테두리 버튼
 * - Figma 는 머리줄 왼쪽에 화면 제목도 있지만, 지금 화면마다 본문에 큰 제목(h1)이 이미 있어 겹치지 않게 넣지 않았습니다. (판단)
 *
 * [작동 순서]
 * 1) (admin)/layout.tsx 가 오른쪽 내용 칸 맨 위에 이 부품을 놓음 → 모든 관리자 화면에 같은 머리줄
 * 2) 버튼은 지금 동작하지 않음 (disabled). 마우스를 올리면 title 로 이유를 보여 주고, 화면 읽기 프로그램용 설명도 붙음
 *
 * [연결점]
 * - 이 부품을 부르는 곳: src/app/(admin)/layout.tsx
 * - 나중: 관리자 로그인(팀 인증 방식 확정 뒤) → 이름 · [로그아웃] 연결, 관리자 알림 API → [알림]
 *
 * [Server Component]
 * - 'use client' 없음. 지금은 클릭 동작이 없어 그리기만 합니다.
 * ─────────────────────────────────────────────────────────────
 */

// 아직 동작하지 않는 이유 (마우스를 올리면 보이는 글자 · 화면 읽기용 설명)
const NOT_READY_NOTIFICATION = "관리자 알림 기능이 생기면 동작해요";
const NOT_READY_LOGOUT = "관리자 로그인이 생기면 동작해요";

// 이름 붙여 내보내기
export function AdminHeader() {
  return (
    // header: 머리줄이라는 뜻의 태그. 흰 바탕 + 아래 경계선, 오른쪽 끝으로 모음
    <header className="flex h-16 items-center justify-end gap-3 border-b border-border bg-surface px-8">
      {/* [알림]: 둥근 테두리 알약 (Figma 모양). 아직 기능이 없어 누를 수 없음 */}
      <button
        type="button"
        disabled
        title={NOT_READY_NOTIFICATION}
        aria-description={NOT_READY_NOTIFICATION}
        className="rounded-full border border-border px-3 py-1 text-label-12 text-ink disabled:cursor-not-allowed disabled:opacity-60"
      >
        알림
      </button>

      {/* 관리자 이름 자리 (로그인이 생기면 이름으로) */}
      <span className="text-label-13 text-muted">관리자</span>

      {/* [로그아웃]: 테두리 버튼 (Figma 모양). 아직 로그인이 없어 누를 수 없음 */}
      <button
        type="button"
        disabled
        title={NOT_READY_LOGOUT}
        aria-description={NOT_READY_LOGOUT}
        className="rounded-md border border-ink px-4 py-2 text-label-13 text-ink disabled:cursor-not-allowed disabled:opacity-60"
      >
        로그아웃
      </button>
    </header>
  );
}
