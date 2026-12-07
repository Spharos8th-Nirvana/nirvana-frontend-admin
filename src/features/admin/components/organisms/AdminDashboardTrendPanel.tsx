/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminDashboardTrendPanel.tsx
 * 화면: 관리자 대시보드 (/) "예약·결제 추이" 칸
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 기간별 예약·결제 추이 차트가 들어갈 **자리**입니다. Figma 도 회색 빈 상자("기간별 예약·결제 추이 차트")입니다.
 * - 날짜별로 센 숫자를 주는 API 가 없어서 차트는 그리지 않습니다. (확인 필요)
 *
 * [화면 배치 — Figma 왼쪽 위]
 * - 제목 "예약·결제 추이" → 회색 상자 → 아래 [7일] [30일] [90일]
 * - [7일] 은 진하게(골라진 상태), 나머지는 테두리. 버튼은 모양만 (다른 관리자 화면의 "모양만" 버튼과 같음)
 *
 * [작동 순서]
 * 1) page.tsx 가 그대로 부릅니다. 받는 값이 없습니다.
 *
 * [연결점]
 * - 이 부품을 부르는 곳: src/app/(admin)/page.tsx
 * - 나중: 추이 API 가 생기면 차트 부품을 회색 상자 자리에 넣고, 기간 버튼에 동작을 붙입니다.
 *
 * [Server Component]
 * - 'use client' 없음. 버튼에 동작이 없어서 그리기만 합니다.
 * ─────────────────────────────────────────────────────────────
 */

// 기간 버튼 3개 (Figma 글자)
const periods = ["7일", "30일", "90일"];

// 이름 붙여 내보내기
export function AdminDashboardTrendPanel() {
  return (
    // 흰 카드 상자 + 영역 이름 (아래 제목)
    <section
      aria-labelledby="admin-dashboard-trend-title"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자) */}
      <h2 id="admin-dashboard-trend-title" className="text-body-15 font-bold text-ink">
        예약·결제 추이
      </h2>

      {/* 차트 자리: 회색 상자 가운데 안내 글 (Figma 와 같음) */}
      {/* ★ 변경 (2026-12-07 — 화면 메모 정리): "(날짜별 집계 API 확정 후)" 는 개발 상태라 관리자용 말로 바꿈 (차트는 날짜별 집계 API 가 생긴 뒤 연결) */}
      <div className="flex h-52 items-center justify-center rounded-md border border-border bg-subtle px-4 text-center text-label-13 text-muted">
        기간별 예약·결제 추이 차트는 준비 중이에요.
      </div>

      {/* 기간 버튼: 첫 번째(7일)만 골라진 모양. aria-pressed 로 눌린 상태를 알려 줌 */}
      <div className="flex gap-2" aria-label="추이 기간 (모양만)" role="group">
        {periods.map((period, index) => (
          // ★ 변경 (2026-12-03): 30일·90일을 눌러도 바뀌는 것이 없어, 누를 수 없게(disabled) + 이유. 7일은 "지금 보이는 기간" 표시로 둠
          <button
            key={period}
            type="button"
            aria-pressed={index === 0}
            disabled={index !== 0}
            // ★ 변경 (2026-12-07 — 화면 메모 정리): 마우스를 올리면 보이는 이유 글에서 "API" 같은 개발 말을 뺌
            title={index !== 0 ? "준비 중인 기간이에요" : undefined}
            className={`rounded-md px-4 py-2 text-label-13 font-bold disabled:cursor-not-allowed disabled:opacity-60 ${
              index === 0 ? "bg-primary text-white" : "border border-border text-ink"
            }`}
          >
            {period}
          </button>
        ))}
      </div>
    </section>
  );
}
