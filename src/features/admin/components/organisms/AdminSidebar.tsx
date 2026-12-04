/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminSidebar.tsx
 * 화면: 모든 관리자 화면 왼쪽의 사이드바 (로고 + 메뉴 14개)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자 화면 왼쪽에 항상 보이는 "메뉴판"입니다.
 * - 맨 위에 "NIRVANA ADMIN" 로고, 그 아래에 관리자 메뉴 14개가 세로로 나열됩니다.
 * - 메뉴를 누르면 해당 주소로 이동하고, 지금 보고 있는 메뉴는 진한 색으로 강조됩니다.
 *   아직 만들지 않은 화면(/members 등)은 404가 나오는 게 정상입니다. (Issue #15 범위)
 *
 * [왜 이 폴더에 있나 — 팀 폴더 규칙]
 * - features/admin: 관리자 코드는 이 한 폴더에 모읍니다. (src/features/admin/README.md 규칙 1)
 * - components/organisms: 로고 + 메뉴 목록처럼 "독립된 큰 덩어리"는 organisms 에 둡니다. (Atomic Design)
 * - 이름 AdminSidebar: 여러 관리자 화면이 함께 쓰는 부품이라 화면 이름 없이 Admin + 역할로 지었습니다. (규칙 2)
 *
 * [작동 순서]
 * 1) src/app/(admin)/layout.tsx 가 왼쪽 자리(<aside>)에 <AdminSidebar /> 를 놓습니다.
 * 2) 이 함수가 실행되며 아래 adminMenuItems 배열(메뉴 14개 목록)을 읽습니다.
 * 3) .map() 으로 배열의 항목 하나마다 AdminSidebarLink(메뉴 한 줄 부품)를 하나씩, 총 14개 그립니다.
 * 4) 각 AdminSidebarLink 가 스스로 "지금 이 메뉴의 화면인가?"를 판단해서 강조 여부를 정합니다.
 * 5) 사용자가 메뉴를 누르면 Next.js의 Link 가 새로고침 없이 그 주소로 이동합니다.
 *    → 바뀐 주소의 page.tsx 만 새로 그려지고, 틀(layout)과 이 사이드바는 그대로 유지됩니다.
 *
 * [연결점]
 * - 가져다 쓰는 것:
 *     "next/link" 의 Link (로고를 눌렀을 때 / 으로 이동)
 *     AdminSidebarLink (src/features/admin/components/molecules/AdminSidebarLink.tsx — 메뉴 한 줄 + 강조)
 * - 이 파일을 부르는 것: src/app/(admin)/layout.tsx
 * - 메뉴 이름·순서의 기준 = Figma "2. 대시보드 · 서비스 운영 현황" 화면의 왼쪽 메뉴 (2026-11-26 대조 완료)
 *     (가이드 3장 표와는 "권한 관리 ↔ 시스템 관리" 순서가 달라서 Figma 를 따랐습니다)
 * - ★ 변경: "약관 관리"는 기획에서 빠져 메뉴에서 뺐습니다. (팀장님 온보딩 가이드 2026-11-27 개정)
 *   주소(href)는 팀장님 온보딩 가이드 3장 표의 "예정" 주소입니다. 화면을 만들 때 Issue에서 확정합니다.
 * - 본보기로 삼은 팀 코드: src/shared/components/layout/SiteHeader.tsx 의 navItems 배열 + .map() 방식
 * - 쓰는 디자인 이름: font-display, text-xl, font-bold, text-primary (globals.css)
 *
 * [Server Component]
 * - 이 파일에는 'use client' 가 없습니다. 메뉴 목록을 그리기만 하기 때문입니다.
 * - "지금 주소 확인"이 필요한 부분은 작은 부품 AdminSidebarLink 에만 'use client' 를 붙였습니다.
 *   (Server Component 안에서 Client Component 를 불러 쓰는 것은 괜찮습니다. 반대는 주의가 필요합니다)
 * ─────────────────────────────────────────────────────────────
 */

// Next.js가 주는 링크 부품입니다. 여기서는 로고를 눌렀을 때 / 으로 이동하는 데 씁니다.
import Link from "next/link";
import { ADMIN_PERMISSIONS_PATH } from "@/features/admin/auth/page-access";
// 메뉴 한 줄 부품(지금 보고 있는 메뉴 강조 기능 포함)을 가져옵니다.
import { AdminSidebarLink } from "@/features/admin/components/molecules/AdminSidebarLink";

// 관리자 메뉴 목록 (순서 = 화면에 보이는 순서 = Figma 대시보드 화면 왼쪽 메뉴 순서)
// label: 화면에 보이는 메뉴 이름, href: 누르면 이동할 주소
// 이 배열 하나만 고치면 메뉴가 바뀝니다. (메뉴 추가·삭제·순서 변경을 한곳에서)
// ★ 변경: "약관 관리" 줄을 지웠습니다. (기획에서 빠짐 — 팀장님 가이드 개정)
const adminMenuItems = [
  { label: "대시보드", href: "/" },
  { label: "회원 관리", href: "/members" },
  { label: "운영자 및 사찰 관리", href: "/operators" },
  { label: "프로그램 관리", href: "/programs" },
  { label: "예약 관리", href: "/bookings" },
  { label: "결제·환불", href: "/payments" },
  { label: "신고 관리", href: "/reports" },
  { label: "공지 관리", href: "/notices" },
  { label: "FAQ 관리", href: "/faqs" },
  { label: "정책 관리", href: "/policies" },
  { label: "알림 관리", href: "/notifications" },
  { label: "권한 관리", href: ADMIN_PERMISSIONS_PATH },
  { label: "시스템 관리", href: "/system" },
  { label: "커뮤니티 관리", href: "/community" },
];

// export function: 다른 파일(layout.tsx)에서 import { AdminSidebar } 로 가져다 쓸 수 있게 내보냅니다.
// (팀 SiteHeader 와 같은 "이름 붙여 내보내기" 방식. page.tsx·layout.tsx 만 export default 를 씁니다)
export function AdminSidebar({ showAccountManagement }: { showAccountManagement: boolean }) {
  const visibleMenuItems = showAccountManagement
    ? adminMenuItems
    : adminMenuItems.filter(({ href }) => href !== ADMIN_PERMISSIONS_PATH);

  return (
    // 사이드바 전체 상자
    // flex flex-col: 안의 내용(로고, 메뉴)을 위에서 아래로 쌓음
    // gap-8: 로고와 메뉴 사이 간격 32px
    <div className="flex flex-col gap-8">
      {/* ── 로고 ── 누르면 관리자 첫 화면(/)으로 이동 */}
      {/* 로고 글자색·글꼴 */}
      {/* font-display: 팀이 정한 영문 제목 글꼴, text-xl: 20px, font-bold: 굵게, text-primary: 팀 딥그린 */}
      <div className="font-display text-xl font-bold text-primary">
        <Link href="/">NIRVANA ADMIN</Link>
      </div>

      {/* ── 메뉴 목록 ── */}
      {/* nav: "이동 메뉴 영역"이라는 뜻의 태그 */}
      {/* aria-label: 화면 읽기 프로그램(시각장애인용)에 "관리자 메뉴"라고 읽어 주는 이름표 */}
      <nav aria-label="관리자 메뉴">
        {/* ul: 순서 없는 목록, flex flex-col gap-1: 메뉴를 세로로, 사이 간격 4px */}
        <ul className="flex flex-col gap-1">
          {/* 접근할 수 있는 항목마다 메뉴 한 줄(AdminSidebarLink)을 만듭니다. */}
          {/* href, label: 메뉴 한 줄 부품에 "어디로 갈지, 뭐라고 쓸지"를 넘겨줍니다 */}
          {visibleMenuItems.map((item) => (
            <AdminSidebarLink key={item.href} href={item.href} label={item.label} />
          ))}
        </ul>
      </nav>
    </div>
  );
}
