/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/layout.tsx
 * 화면: 모든 관리자 화면의 공통 틀 (/, /members, /programs ...)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자 화면 전체를 감싸는 "액자 틀"입니다.
 * - 왼쪽에는 사이드바(메뉴), 오른쪽에는 각 화면의 내용 자리를 나눕니다.
 * - 관리자 화면이 여러 개 생겨도 틀은 이 파일 하나를 함께 씁니다.
 *
 * [어디에 적용되나 — Next.js 레이아웃 규칙]
 * - 폴더 안의 layout.tsx 는 "그 폴더와 그 아래 모든 페이지"를 감쌉니다.
 * - 이 파일은 (admin) 폴더에 있으므로, (admin) 아래의 모든 페이지에 적용됩니다.
 *     src/app/(admin)/page.tsx          → /          ✅ 이 틀 적용
 *     src/app/(admin)/members/page.tsx  → /members  ✅ (나중에 만들면 자동 적용)
 * - 사용자 화면은 src/app/(user)/layout.tsx 라는 "다른 틀"을 쓰므로
 *   관리자 화면에는 사용자 헤더·푸터가 나오지 않습니다. (Issue #15 완료 조건)
 *
 * [작동 순서]
 * 1) 사용자가 / 으로 들어옵니다.
 * 2) Next.js가 바깥 틀부터 차례로 조립합니다.
 *      src/app/layout.tsx          (루트 틀: html·body·글꼴 — 모든 화면 공통)
 *        └ 이 파일 AdminLayout      (관리자 틀: 왼쪽 사이드바 + 오른쪽 내용 자리)
 *            └ page.tsx             (실제 화면: "대시보드" 제목)
 * 3) 페이지 내용은 children 이라는 이름으로 이 파일에 전달되어, 오른쪽 내용 자리에 들어갑니다.
 * 4) 메뉴를 눌러 다른 관리자 화면으로 가도 이 틀과 사이드바는 그대로 있고, 오른쪽 내용만 바뀝니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: "react" 패키지의 ReactNode 타입 (children 의 모양 설명용)
 * - 이 파일을 부르는 것: Next.js (관리자 주소로 들어오면 자동으로 부름)
 * - 이 파일이 감싸는 것: src/app/(admin)/ 아래의 모든 page.tsx
 * - 사이드바 = AdminSidebar 사용 중
 *     ★ 변경: (src/features/admin/components/organisms/AdminSidebar.tsx — 로고 + 메뉴 14개)
 * - 쓰는 디자인 이름: bg-background, bg-surface, border-border (src/app/globals.css)
 * - ★ 변경 (Issue #38): 오른쪽 내용 칸에 min-w-0 — 좁은 화면에서 페이지 전체가 옆으로 넘치던 문제 수정 (아래 주석 참고)
 * - ★ 변경 (2026-12-03, 위쪽 머리줄): 오른쪽 내용 칸 맨 위에 AdminHeader (알림 · 관리자 · 로그아웃) 를 놓음.
 *     모든 관리자 화면(오류·404·불러오는 중 포함)에 같은 머리줄이 나옵니다. 버튼은 로그인·알림 기능이 생기기 전까지 누를 수 없음
 * - ★ 변경 (2026-12-03, 좁은 화면 사이드바): aside 를 AdminSidebarFrame 으로 바꿈.
 *     768px 이상은 지금과 같은 고정 사이드바, 768px 미만은 사이드바를 접고 왼쪽 위 [메뉴]로 펼침 (390px 넘침 해결)
 * - 본보기로 삼은 팀 코드: src/app/(user)/layout.tsx (같은 모양으로 작성)
 *
 * [값의 출처]
 * - ★ 변경 (2026-12-01): 규칙 8-2 에 빠졌던 값의 출처를 채움. 아래 코드 줄은 그대로.
 * - 이 틀에는 DDL 데이터·임시 목록이 없습니다. 색과 여백은 팀 디자인 이름(bg-background, bg-surface, border-border)입니다.
 * - 왼쪽 메뉴 너비는 Issue #15 의 사이드바(w-64)입니다. Figma 선 그림의 검은 배경이 아니라 팀 화면 색을 씁니다. (사이드바 색은 팀 확인 중)
 *
 * [Server Component]
 * - 'use client' 가 없으므로 서버에서만 실행됩니다. 틀만 나누고 클릭 동작이 없기 때문입니다.
 * ─────────────────────────────────────────────────────────────
 */

// "react" 패키지에서 ReactNode 라는 "모양(타입)"만 가져옵니다.
// ReactNode = "화면에 그릴 수 있는 것 아무거나"(태그, 글자, 다른 컴포넌트 등)라는 뜻입니다.
import type { ReactNode } from "react";
import { canManageAdminAccounts } from "@/features/admin/auth/page-access";
// ★ 변경 (2026-12-14, #113): 서버가 확인한 내 역할 (관리자 계정 API)
import { getVerifiedAdminRole } from "@/features/admin/auth/admin-role";
import { requireAdminSession, sessionSchedule } from "@/features/admin/auth/session";
// 관리자 사이드바를 가져옵니다. (@ = src 폴더를 뜻하는 팀 약속)
import { AdminSidebar } from "@/features/admin/components/organisms/AdminSidebar";
// ★ 변경 (2026-12-03): 위쪽 머리줄 (알림 · 관리자 · 로그아웃)
import { AdminHeader } from "@/features/admin/components/organisms/AdminHeader";
// ★ 변경 (2026-12-03): 사이드바 틀 — 좁은 화면에서 접고 [메뉴]로 펼침 (Client, 사이드바 내용은 서버 그대로)
import { AdminSidebarFrame } from "@/features/admin/components/organisms/AdminSidebarFrame";

// 이 레이아웃이 받는 값(props)의 모양을 미리 정해 둡니다.
// children: 이 틀 안에 들어올 페이지 내용 (예: 대시보드 화면)
// Readonly: "받은 값을 이 파일 안에서 바꾸지 않는다"는 약속 (팀의 (user)/layout.tsx 와 같은 방식)
type AdminLayoutProps = Readonly<{
  children: ReactNode;
}>;

// export default: 이 파일의 대표 함수. Next.js는 layout.tsx 의 대표 함수를 "틀"로 씁니다.
// ({ children }: AdminLayoutProps): Next.js가 넘겨주는 페이지 내용을 children 이라는 이름으로 받습니다.
export default async function AdminLayout({ children }: AdminLayoutProps) {
  const timing = sessionSchedule(await requireAdminSession());

  return (
    // 가장 바깥 상자: 왼쪽(사이드바)과 오른쪽(내용)을 가로로 나란히 놓습니다.
    // flex: 안에 든 상자들을 가로로 나란히 배치
    // min-h-screen: 최소 높이 = 화면 전체 높이 (내용이 적어도 사이드바가 화면 끝까지 내려오게)
    // bg-background: 팀이 정한 페이지 배경색
    <div className="flex min-h-screen bg-background">
      {/* ── 왼쪽: 사이드바 ───────────────────────────────── */}
      {/* aside: "옆에 붙는 보조 영역"이라는 뜻의 태그 (메뉴 영역에 알맞음) */}
      {/* w-64: 너비 256px 고정 */}
      {/* shrink-0: 화면이 좁아져도 사이드바 너비가 줄어들지 않게 */}
      {/* border-r border-border: 오른쪽에 팀이 정한 색의 경계선 */}
      {/* bg-surface: 팀이 정한 카드(흰색) 배경 */}
      {/* p-6: 안쪽 여백 24px */}
      {/* ★ 변경 (2026-12-03): aside 를 AdminSidebarFrame 으로 — 넓으면 위와 같은 aside(w-64 … p-6), 좁으면 [메뉴]로 펼침 */}
      <AdminSidebarFrame>
        {/* 서버에서 역할을 확인할 수 있어야 권한 관리 메뉴를 표시합니다. */}
        {/* ★ 변경 (#113): 최고 관리자(SUPER_ADMIN)로 확인됐을 때만 [권한 관리] 메뉴 */}
        <AdminSidebar
          showAccountManagement={canManageAdminAccounts(await getVerifiedAdminRole())}
        />
      </AdminSidebarFrame>

      {/* ── 오른쪽: 페이지 내용 자리 ──────────────────────── */}
      {/* flex-1: 사이드바를 뺀 나머지 너비를 모두 차지 */}
      {/* ★ 변경 (Issue #38): min-w-0 추가 — 이 칸이 안의 넓은 표 크기만큼 늘어나지 않게 함 */}
      {/*   flex 안의 칸은 원래 "안의 내용보다 좁아지지 않으려는" 성질(최소 너비 = 내용 너비)이 있어서, */}
      {/*   좁은 화면에서 넓은 표가 이 칸을 밀어 페이지 전체에 가로 스크롤이 생겼습니다. (700px 화면 → 페이지 1010px) */}
      {/*   min-w-0 = "필요하면 0까지 줄어들어도 된다" → 칸은 화면 폭에 맞고, 넓은 표는 표 안(overflow-x-auto)에서만 옆으로 스크롤 */}
      {/* div 를 쓰는 이유: 각 page.tsx 가 이미 <main> 을 갖고 있어서, 여기서 main 을 또 쓰면 겹치기 때문 */}
      <div className="min-w-0 flex-1">
        {/* ★ 변경 (2026-12-03): 오른쪽 칸 맨 위 머리줄 — 화면이 바뀌어도 그대로 남음 */}
        <AdminHeader {...timing} />
        {/* children: Next.js가 넣어 주는 실제 페이지 내용 (지금은 "대시보드" 제목) */}
        {children}
      </div>
    </div>
  );
}
