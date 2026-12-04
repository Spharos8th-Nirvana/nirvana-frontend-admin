/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminDashboardStatCards.tsx
 * 화면: 관리자 대시보드 (/) 맨 위 요약 카드 5장
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 전체 회원 / 등록 사찰 / 게시 중 프로그램 / 예약 / 결제 숫자를 카드 5장으로 보여 줍니다.
 *
 * [화면 배치 — Figma "2. 대시보드 · 서비스 운영 현황" 맨 위]
 * - 흰 카드: 작은 이름 → 큰 숫자 → 작은 글자 한 줄
 * - Figma 작은 글자 "전일 대비 0%" 는 날짜별 기록이 DDL 에 없어, 무엇을 셌는지(basis)를 대신 보여 줍니다. (확인 필요)
 * - 넓은 화면 5칸, 중간 3칸, 좁은 화면 2칸으로 줄바꿈
 *
 * [작동 순서]
 * 1) page.tsx 가 카드 5장 값(data/admin-dashboard.ts)을 넘겨줍니다.
 * 2) .map() 으로 카드 하나씩 그림. 숫자는 toLocaleString 으로 "1,234" 처럼 쉼표
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminDashboardStat 타입 (types/admin-dashboard.ts)
 * - 이 부품을 부르는 곳: src/app/(admin)/page.tsx
 *
 * [Server Component]
 * - 'use client' 없음. 그리기만 합니다.
 * ─────────────────────────────────────────────────────────────
 */

// 카드 한 장의 모양 (모양만 쓰므로 import type)
import type { AdminDashboardStat } from "@/features/admin/types/admin-dashboard";

// 받는 값: 카드 목록
type AdminDashboardStatCardsProps = Readonly<{
  stats: AdminDashboardStat[];
}>;

// 이름 붙여 내보내기
export function AdminDashboardStatCards({ stats }: AdminDashboardStatCardsProps) {
  return (
    // 카드 줄: 좁으면 2칸, md(768px~) 3칸, xl(1280px~) 5칸, 사이 16px
    // ul/li: "카드 5장의 목록"이라고 화면 읽기 프로그램에 알려 줌
    <ul
      aria-label="서비스 운영 현황 요약"
      className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5"
    >
      {stats.map((stat) => (
        // 흰 카드 상자, 안을 세로로(사이 4px)
        <li
          key={stat.label}
          className="flex flex-col gap-1 rounded-xl border border-border bg-surface p-5"
        >
          {/* 카드 이름 (Figma 글자) */}
          <span className="text-label-13 text-muted">{stat.label}</span>
          {/* 큰 숫자: 숫자 폭을 맞추고(tabular-nums), 한국식 쉼표 */}
          <span className="text-display-30 font-bold text-ink tabular-nums">
            {stat.value.toLocaleString("ko-KR")}
          </span>
          {/* 무엇을 셌는지 (Figma "전일 대비" 자리) */}
          <span className="text-label-12 text-muted">{stat.basis}</span>
        </li>
      ))}
    </ul>
  );
}
