/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/molecules/AdminOperatorTabs.tsx
 * 화면: 관리자 운영자 및 사찰 관리 제목 바로 아래의 "탭 줄" [운영자 신청] [등록 사찰]
 *       /operators (운영자 신청) 와 /operators/temples (등록 사찰) 두 페이지가 함께 씁니다.
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 한 메뉴("운영자 및 사찰 관리") 안의 두 화면을 오가는 탭 줄입니다. (공책의 색인 견출지)
 * - ★ 변경 (Issue #37): 예전(#20)에는 글자만 있고 눌러도 아무 일이 없었는데, 이제 두 탭 모두 "진짜 링크"입니다.
 *     [운영자 신청] → /operators
 *     [등록 사찰]   → /operators/temples
 * - ★ 변경 (Issue #37): 어느 탭이 "지금 탭"인지는 이 부품이 정하지 않고, 페이지가 current 로 알려 줍니다.
 *     (각 페이지는 자기가 어느 탭인지 이미 알고 있어서, 주소를 읽는 브라우저 코드가 필요 없음 → 서버 부품 그대로)
 *
 * [왜 molecules 인가]
 * - 탭 링크 두 개를 "화면 나누기"라는 하나의 역할로 묶은 작은 부품이라 molecules 에 둡니다. (features/README.md)
 *
 * [화면 배치 — Figma "4. 운영자 및 사찰 관리", "4-1. 운영자 및 사찰 관리 (등록 사찰 목록)"]
 * - 제목 아래에 [운영자 신청] [등록 사찰] 이 왼쪽부터 가로로 놓입니다.
 * - 탭 줄 아래로 가는 회색 선이 화면 가로 끝까지 이어지고, 지금 탭 아래에만 진한 굵은 밑줄이 있습니다.
 *
 * [작동 순서]
 * 1) 페이지가 <AdminOperatorTabs current="applications" /> 또는 current="temples" 로 이 부품을 놓습니다.
 * 2) 아래 tabs 목록을 .map() 으로 하나씩 꺼내 탭 링크를 그립니다.
 * 3) 탭의 key 가 current 와 같으면 "지금 탭" 모양(진한 글자 + 밑줄), 아니면 흐린 글자로 그립니다.
 * 4) 탭을 누르면 Next.js 의 Link 가 그 주소로 이동합니다. (새로고침 없이 화면만 바뀜)
 * 5) 두 주소 모두 /operators 로 시작해서, 사이드바 "운영자 및 사찰 관리" 메뉴가 계속 강조됩니다. (#15 AdminSidebarLink 규칙)
 *
 * [연결점]
 * - 가져다 쓰는 것: Link ("next/link" — 페이지 이동)
 * - 이 부품을 부르는 곳:
 *     src/app/(admin)/operators/page.tsx (운영자 신청 — current="applications") ★ 변경
 *     src/app/(admin)/operators/temples/page.tsx (등록 사찰 — current="temples", Issue #37 파일 7)
 * - 쓰는 디자인 이름(globals.css 에 이미 있는 것만): border-border, border-ink, text-ink, text-muted, text-body-15, hover:text-ink
 * - ★ 변경 — 링크 글자색 주의: 팀 globals.css 의 a { color: inherit } 규칙 때문에 링크에 직접 붙인 글자색 클래스는 무시됩니다.
 *   그래서 #15 사이드바와 같은 방법으로, 글자색은 링크를 감싼 <li> 에 주고 링크는 그 색을 물려받게 했습니다.
 *
 * [Server Component]
 * - 'use client' 가 없습니다. Link 는 서버 부품에서도 쓸 수 있고, 지금 탭은 페이지가 알려 주므로 브라우저 코드가 필요 없습니다.
 * ─────────────────────────────────────────────────────────────
 */

// ★ 변경: 페이지 이동용 링크 부품 (a 태그처럼 쓰지만, 새로고침 없이 이동)
import Link from "next/link";

// ★ 변경: 탭의 이름표 종류. "applications"(운영자 신청) 또는 "temples"(등록 사찰) 둘 중 하나만 올 수 있습니다.
// export 해서 페이지가 current 값을 쓸 때 오타를 TypeScript 가 잡아 줍니다.
export type AdminOperatorTabKey = "applications" | "temples";

// ★ 변경: 이 부품이 받는 값(props)의 모양. current = 지금 보고 있는 탭
// Readonly: 받은 값을 이 부품 안에서 함부로 바꾸지 못하게 막음 (팀 코드와 같은 방식)
type AdminOperatorTabsProps = Readonly<{
  current: AdminOperatorTabKey;
}>;

// 탭 목록. 탭 이름표(key), 화면 글자(label), 이동할 주소(href)를 짝지어 둡니다.
// 탭이 늘거나 순서가 바뀌면 이 목록만 고치면 됩니다.
// ★ 변경: isCurrent(고정 값) 대신 key 와 href 를 둡니다. 지금 탭은 current 로 정합니다.
const tabs: { key: AdminOperatorTabKey; label: string; href: string }[] = [
  // 운영자 입점 신청 목록 (Issue #20)
  { key: "applications", label: "운영자 신청", href: "/operators" },
  // 등록된 사찰 목록 (Issue #37)
  { key: "temples", label: "등록 사찰", href: "/operators/temples" },
];

// 이름 붙여 내보내기: 페이지에서 import { AdminOperatorTabs } 로 가져다 씁니다.
// ★ 변경: current 를 받습니다.
export function AdminOperatorTabs({ current }: AdminOperatorTabsProps) {
  return (
    // nav: "이 화면 안에서 이동하는 메뉴 묶음"이라는 뜻의 태그 (화면 읽기 프로그램이 메뉴로 알아들음)
    // aria-label: 화면 읽기 프로그램(시각장애인용)에 "운영자 및 사찰 관리 탭"이라고 읽어 주는 이름표
    // border-b border-border: 탭 줄 아래 가는 회색 선 (Figma 처럼 가로 끝까지)
    <nav aria-label="운영자 및 사찰 관리 탭" className="border-b border-border">
      {/* ul: 목록 태그. flex: 탭을 가로로 나란히, gap-2: 탭 사이 8px */}
      <ul className="flex gap-2">
        {/* .map(): tabs 목록을 하나씩 꺼내 탭 한 칸(<li>)으로 만듭니다 */}
        {tabs.map((tab) => {
          // ★ 변경: 이 탭이 지금 보고 있는 탭인지 (참/거짓) — 페이지가 알려 준 current 와 비교
          const isCurrent = tab.key === current;

          return (
            // key: React가 줄을 구분하는 이름표 (겹치지 않는 tab.key 를 씀)
            // ★ 변경: 글자 크기·굵기·색은 <li> 에 줍니다 (링크는 a { color: inherit } 때문에 이 색을 물려받음)
            //   지금 탭: text-ink(진한 글자) + font-semibold(조금 굵게)
            //   다른 탭: text-muted(흐린 글자), 마우스를 올리면 hover:text-ink(진하게) → 누를 수 있다는 느낌
            <li
              key={tab.key}
              className={
                isCurrent
                  ? "text-body-15 font-semibold text-ink"
                  : "text-body-15 text-muted hover:text-ink"
              }
            >
              {/* ★ 변경: span(글자만) → Link(진짜 링크). 누르면 href 주소로 이동 */}
              {/* aria-current="page": 지금 보고 있는 탭이라고 화면 읽기 프로그램에 알려 줌. 다른 탭은 undefined(속성 없음) */}
              {/* -mb-px: 아래로 1px 내려서, 밑줄이 nav 의 회색 선 위에 겹쳐 보이게 함 (선 하나로 보임) */}
              {/* block px-5 py-3: 누를 수 있는 넓이 (좌우 20px, 위아래 12px) */}
              {/* 지금 탭: border-b-2 border-ink(진한 굵은 밑줄) / 다른 탭: border-transparent(밑줄 자리만 투명 → 높이 같음) */}
              <Link
                href={tab.href}
                aria-current={isCurrent ? "page" : undefined}
                className={
                  isCurrent
                    ? "-mb-px block border-b-2 border-ink px-5 py-3"
                    : "-mb-px block border-b-2 border-transparent px-5 py-3"
                }
              >
                {/* 탭 글자 (운영자 신청 / 등록 사찰) */}
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
