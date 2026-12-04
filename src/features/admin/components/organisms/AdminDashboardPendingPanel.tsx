/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminDashboardPendingPanel.tsx
 * 화면: 관리자 대시보드 (/) 오른쪽 위 "처리 대기" 칸
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 처리해야 할 일의 건수를 줄마다 보여 주고, [보기]를 누르면 그 관리 화면으로 갑니다.
 *
 * [화면 배치 — Figma 오른쪽 위]
 * - 제목 "처리 대기" / 줄: 이름 · 건수(굵게) · [보기]
 * - Figma 의 "답변 대기 QnA" 줄은 DDL 에 QnA 표가 없어 넣지 않았습니다. (QnA 관리와 같은 판단)
 *
 * [작동 순서]
 * 1) page.tsx 가 처리 대기 3줄(data/admin-dashboard.ts)을 넘겨줍니다.
 * 2) [보기] = Next.js Link → 새로고침 없이 그 관리 화면으로 이동
 *
 * [연결점]
 * - 가져다 쓰는 것: Link ("next/link"), AdminDashboardPendingItem 타입
 * - 이 부품을 부르는 곳: src/app/(admin)/page.tsx
 * - 이동하는 곳: /operators, /payments, /reports
 *
 * [Server Component]
 * - 'use client' 없음. Link 는 서버 부품에서도 쓸 수 있습니다.
 * ─────────────────────────────────────────────────────────────
 */

// 페이지 이동 링크
import Link from "next/link";
// 처리 대기 한 줄의 모양 (모양만 쓰므로 import type)
import type { AdminDashboardPendingItem } from "@/features/admin/types/admin-dashboard";

// 받는 값: 처리 대기 목록
type AdminDashboardPendingPanelProps = Readonly<{
  items: AdminDashboardPendingItem[];
}>;

// 이름 붙여 내보내기
export function AdminDashboardPendingPanel({ items }: AdminDashboardPendingPanelProps) {
  return (
    // 흰 카드 상자 + 영역 이름
    <section
      aria-labelledby="admin-dashboard-pending-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자) */}
      <h2 id="admin-dashboard-pending-title" className="mb-2 text-body-15 font-bold text-ink">
        처리 대기
      </h2>
      {/* 줄 목록: 줄 사이 경계선 */}
      <ul className="flex flex-col">
        {items.map((item) => (
          <li
            key={item.label}
            className="flex items-center gap-3 border-b border-border py-3 last:border-b-0"
          >
            {/* 줄 이름: 남는 너비를 모두 */}
            <span className="flex-1 text-label-14 text-ink">{item.label}</span>
            {/* 건수: 굵게, 숫자 폭 맞춤 */}
            <span className="text-body-15 font-bold text-ink tabular-nums">{item.count}</span>
            {/* [보기]: 그 관리 화면으로. aria-label 로 무엇을 보러 가는지 알려 줌 */}
            <Link
              href={item.href}
              aria-label={`${item.label} 보기`}
              className="rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink hover:bg-subtle"
            >
              보기
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
