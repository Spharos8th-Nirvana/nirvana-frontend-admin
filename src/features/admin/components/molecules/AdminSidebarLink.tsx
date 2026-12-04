/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/molecules/AdminSidebarLink.tsx
 * 화면: 관리자 사이드바의 "메뉴 한 줄" (예: 대시보드, 회원 관리 …)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 사이드바 메뉴 한 줄(링크 하나)을 그리는 작은 부품입니다.
 * - 지금 보고 있는 화면의 메뉴라면 진한 색으로 "강조"하고, 아니면 보통 색으로 그립니다.
 * - AdminSidebar 가 이 부품을 메뉴 개수만큼(14번) 불러서 씁니다.
 *
 * [왜 따로 만들었나 — 'use client' 를 최소로]
 * - "지금 주소가 무엇인지"는 브라우저에서만 정확히 알 수 있어서 'use client' 가 필요합니다.
 * - 사이드바 전체에 'use client' 를 붙이지 않고, 꼭 필요한 이 작은 부품에만 붙였습니다.
 *   (팀 규칙: 'use client' 는 꼭 필요한 가장 작은 부품에만 — 06-frontend-nextjs.md 6.4)
 *
 * [왜 molecules 폴더인가]
 * - 링크(작은 요소) + "지금 여기인가?" 판단을 묶은 작은 덩어리라 molecules 에 둡니다.
 * - 의존 방향: organisms(AdminSidebar) → molecules(이 파일). 반대로는 가져다 쓰지 않습니다.
 *
 * [작동 순서]
 * 1) AdminSidebar 가 <AdminSidebarLink href="/members" label="회원 관리" /> 처럼 부릅니다.
 * 2) usePathname() 으로 지금 브라우저 주소를 읽습니다. (예: "/")
 * 3) 지금 주소와 이 메뉴 주소(href)를 비교해 isActive(지금 여기인가?)를 정합니다.
 *    - 대시보드(/): 주소가 정확히 / 일 때만 강조
 *      (이렇게 안 하면 /members 에 있어도 대시보드가 같이 강조되기 때문)
 *    - 나머지 메뉴: 주소가 같거나, 그 아래 주소일 때 강조
 *      (예: 나중에 /members/3 상세 화면에 있어도 "회원 관리"가 강조되게)
 * 4) isActive 가 참이면 진한 색, 거짓이면 보통 색으로 그립니다.
 * 5) 다른 메뉴를 누르면 주소가 바뀌고, 모든 메뉴가 2)부터 다시 계산해서 강조가 옮겨 갑니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: "next/link" 의 Link (페이지 이동), "next/navigation" 의 usePathname (지금 주소 읽기)
 * - 이 파일을 부르는 것: src/features/admin/components/organisms/AdminSidebar.tsx
 * - 쓰는 디자인 이름: bg-primary, text-white, font-bold, text-ink-nav, hover:bg-subtle, hover:text-ink, text-label-14
 *
 * [값의 출처]
 * - ★ 변경 (2026-12-01): 규칙 8-2 에 빠졌던 값의 출처를 채움. 코드 줄은 그대로.
 * - 메뉴 글자와 주소는 AdminSidebar 가 넘깁니다. DDL 데이터는 없습니다.
 * - 강조 색(bg-primary)과 보통 글자색(text-ink-nav)은 팀 디자인 이름입니다. Figma 선 그림의 검은 배경이 아닙니다. (사이드바 색은 팀 확인 중)
 *
 * [Client Component]
 * - 맨 위 'use client' = "이 부품은 브라우저에서도 실행된다"는 표시입니다.
 * - usePathname 같은 "use…" 로 시작하는 훅(hook)은 Client Component 에서만 쓸 수 있습니다.
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 브라우저에서도 실행되는 Client Component 라는 표시입니다. 반드시 파일 맨 위 코드 줄에 있어야 합니다.
"use client";

// Next.js 링크 부품: 새로고침 없이 빠르게 페이지를 이동합니다.
import Link from "next/link";
// usePathname: 지금 브라우저 주소의 경로 부분(예: "/members")을 알려 주는 Next.js 훅입니다.
import { usePathname } from "next/navigation";

// 이 부품이 받는 값(props)의 모양
// href: 누르면 이동할 주소, label: 화면에 보이는 메뉴 이름
// Readonly: 받은 값을 이 파일 안에서 바꾸지 않는다는 약속
type AdminSidebarLinkProps = Readonly<{
  href: string;
  label: string;
}>;

// export function: AdminSidebar 에서 import { AdminSidebarLink } 로 가져다 쓸 수 있게 내보냅니다.
export function AdminSidebarLink({ href, label }: AdminSidebarLinkProps) {
  // 지금 브라우저 주소를 읽습니다. 예: / 에 있으면 pathname = "/"
  const pathname = usePathname();

  // "지금 이 메뉴의 화면에 있는가?"를 참(true)/거짓(false)으로 정합니다.
  // 대시보드(/)는 정확히 같을 때만, 나머지는 같거나 그 아래 주소일 때 참입니다.
  const isActive =
    href === "/" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    // li: 목록의 한 줄(메뉴 하나). 메뉴 배경과 글자색은 이 줄에 둡니다.
    // rounded-md: 모서리 둥글게, text-label-14: 14px 글자
    // isActive ? A : B → "지금 여기면 A, 아니면 B"를 고르는 문법(삼항 연산자)입니다.
    //   A(강조): bg-primary 팀 딥그린 배경 + text-white 흰 글자 + font-bold 굵게
    //   B(보통): text-ink-nav 팀 메뉴 글자색 + 마우스를 올리면 연한 배경·진한 글자
    <li
      className={`rounded-md text-label-14 ${
        isActive ? "bg-primary font-bold text-white" : "text-ink-nav hover:bg-subtle hover:text-ink"
      }`}
    >
      {/* block px-3 py-2: 줄 전체를 누를 수 있게 넓히고, 누르기 편한 여백 */}
      {/* aria-current="page": 화면 읽기 프로그램에 "지금 이 페이지"라고 알려 주는 표시 (강조된 메뉴에만) */}
      {/* undefined: 강조가 아니면 이 표시를 아예 붙이지 않는다는 뜻 */}
      <Link href={href} className="block px-3 py-2" aria-current={isActive ? "page" : undefined}>
        {label}
      </Link>
    </li>
  );
}
