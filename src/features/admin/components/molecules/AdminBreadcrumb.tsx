/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/molecules/AdminBreadcrumb.tsx
 * 화면: 관리자 공지 작성·수정 (/notices/new, /notices/[id]/edit) 제목 위의 "현재 위치" 줄
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - "관리자 > 공지 관리 > 공지 작성" 처럼 지금 어디에 있는지 보여 주는 작은 줄입니다. (빵 부스러기 길잡이)
 * - 마지막 칸은 지금 화면이라 글자만, 앞 칸들은 누르면 그 화면으로 갑니다.
 *
 * [왜 molecules 인가]
 * - 글자 여러 개 + 구분 기호 + 링크를 "현재 위치"라는 하나의 역할로 묶은 작은 부품이라 molecules 에 둡니다.
 *   목록 아래 단계(작성·수정·상세) 화면이 늘어나면 같이 쓸 수 있게 칸 목록(items)을 받는 모양으로 만들었습니다.
 *
 * [화면 배치 — Figma "9-1. 공지 작성·수정"]
 * - 제목 위 왼쪽에 작고 흐린 글자 "관리자 > 공지 관리 > 공지 작성" (Figma 글자 그대로, 수정 화면은 마지막만 "공지 수정")
 *
 * [작동 순서]
 * 1) 페이지가 칸 목록(items)을 넘겨줍니다. 예: [{ label: "관리자", href: "/" }, …, { label: "공지 작성" }]
 * 2) 한 칸씩 .map() 으로 그리고, 두 번째 칸부터는 앞에 ">" 를 붙입니다.
 * 3) href 가 있으면 링크, 없으면 "지금 화면"(aria-current)으로 그립니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: next/link
 * - 이 부품을 부르는 곳: src/app/(admin)/notices/new/page.tsx, src/app/(admin)/notices/[id]/edit/page.tsx
 *
 * [Server Component]
 * - 'use client' 없음. 링크만 그립니다.
 * - 글자색은 <ol> 에 줍니다. 팀 globals.css 의 `a { color: inherit }` 때문에 링크에 직접 준 글자색은 무시되기 때문입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 화면 이동 링크 (Next.js 공용)
import Link from "next/link";

// 칸 하나: label = 보이는 글자, href = 누르면 갈 주소 (없으면 지금 화면)
type AdminBreadcrumbItem = Readonly<{
  label: string;
  href?: string;
}>;

// 이 부품이 받는 값: items = 칸 목록 (왼쪽부터 순서대로)
type AdminBreadcrumbProps = Readonly<{
  items: AdminBreadcrumbItem[];
}>;

// 이름 붙여 내보내기
export function AdminBreadcrumb({ items }: AdminBreadcrumbProps) {
  return (
    // nav + aria-label: 화면 읽기 프로그램이 "현재 위치"라고 읽어 줌
    <nav aria-label="현재 위치">
      {/* 글자색은 여기(ol)에. 가로로 놓고 칸 사이 6px */}
      <ol className="flex flex-wrap items-center gap-1.5 text-label-12 text-muted">
        {items.map((item, index) => (
          // 칸마다 li 하나. key 는 글자 (칸 글자는 서로 다름)
          <li key={item.label} className="flex items-center gap-1.5">
            {/* 두 번째 칸부터 앞에 ">" (장식이라 읽지 않게 aria-hidden) */}
            {index > 0 && <span aria-hidden="true">&gt;</span>}
            {item.href ? (
              // 눌러서 갈 수 있는 칸. hover:underline = 마우스를 올리면 밑줄
              <Link href={item.href} className="hover:underline">
                {item.label}
              </Link>
            ) : (
              // 지금 화면 칸: 링크 없이 글자만 (조금 진하게)
              <span aria-current="page" className="text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
