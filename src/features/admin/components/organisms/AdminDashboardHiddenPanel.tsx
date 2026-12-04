/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminDashboardHiddenPanel.tsx
 * 화면: 관리자 대시보드 (/) 오른쪽 "최근 자동 숨김" 칸
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 신고가 기준을 넘어 자동으로 숨겨진 콘텐츠(최근 7일)를 늦은 것부터 보여 줍니다.
 * - 아래 "신고 관리 보기"를 누르면 신고 관리 화면으로 갑니다.
 *
 * [화면 배치 — Figma 오른쪽 아래]
 * - 제목 "최근 자동 숨김" / 줄: 대상 유형 알약(게시글·댓글·후기) · 내용 미리보기 · "신고 N건"
 * - Figma 그림에서 이 칸에 손으로 그린 동그라미가 있는데, 뜻이 적혀 있지 않아 Figma 배치대로 두었습니다. (확인 필요)
 *
 * [값의 출처]
 * - 신고 관리(#46)와 같은 임시 데이터(data/admin-reports.ts)에서 hiddenAt 이 있는 것만 (DDL reportTargets.hiddenAt)
 * - 내용 미리보기 = 신고 관리 표와 같은 contentPreview (임시)
 *
 * [작동 순서]
 * 1) page.tsx 가 최근 7일 숨김 목록(data/admin-dashboard.ts)을 넘겨줍니다.
 * 2) 많으면 앞 3개만 (Figma 줄 수)
 *
 * [연결점]
 * - 가져다 쓰는 것: Link ("next/link"), AdminReportTarget 타입·대상 유형 이름표 (types/admin-report.ts)
 * - 이 부품을 부르는 곳: src/app/(admin)/page.tsx
 *
 * [Server Component]
 * - 'use client' 없음.
 * ─────────────────────────────────────────────────────────────
 */

// 페이지 이동 링크
import Link from "next/link";
// 신고 대상 모양(type)과 대상 유형 이름표 (게시글·댓글·후기)
import {
  adminReportTargetTypeLabels,
  type AdminReportTarget,
} from "@/features/admin/types/admin-report";

// 받는 값: 최근 7일 숨김 목록 (늦은 것부터)
type AdminDashboardHiddenPanelProps = Readonly<{
  targets: AdminReportTarget[];
}>;

// 화면에 보여 줄 최대 줄 수 (Figma 3줄)
const MAX_ROWS = 3;

// 이름 붙여 내보내기
export function AdminDashboardHiddenPanel({ targets }: AdminDashboardHiddenPanelProps) {
  return (
    // 흰 카드 상자 + 영역 이름
    <section
      aria-labelledby="admin-dashboard-hidden-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자) */}
      <h2 id="admin-dashboard-hidden-title" className="mb-2 text-body-15 font-bold text-ink">
        최근 자동 숨김
      </h2>

      {/* 없으면 한 줄 안내, 있으면 앞 3개 (slice(0, 3): 앞에서 3개만 잘라 냄) */}
      {targets.length === 0 ? (
        <p className="py-4 text-label-13 text-muted">
          최근 7일 동안 자동 숨김된 콘텐츠가 없습니다.
        </p>
      ) : (
        <ul className="flex flex-col">
          {targets.slice(0, MAX_ROWS).map((target) => (
            <li key={target.id} className="flex items-start gap-3 border-b border-border py-3">
              {/* 대상 유형 알약 (테두리) */}
              <span className="inline-block shrink-0 rounded-full border border-border px-2.5 py-0.5 text-label-12 whitespace-nowrap text-ink">
                {adminReportTargetTypeLabels[target.targetType]}
              </span>
              {/* 내용 미리보기: 남는 너비, 두 줄 넘으면 … (line-clamp-2) */}
              <span className="line-clamp-2 flex-1 text-label-13 text-ink">
                {target.contentPreview}
              </span>
              {/* 누적 신고 수 */}
              <span className="shrink-0 text-label-12 whitespace-nowrap text-muted">
                신고 {target.reportCount}건
              </span>
            </li>
          ))}
        </ul>
      )}

      {/* 아래 링크 (Figma 글자 "신고 관리 보기") */}
      <Link
        href="/reports"
        className="mt-3 inline-block text-label-13 text-muted underline-offset-4 hover:underline"
      >
        신고 관리 보기
      </Link>
    </section>
  );
}
