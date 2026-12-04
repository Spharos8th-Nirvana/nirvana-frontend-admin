/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminReportDetailPanel.tsx
 * 화면: 관리자 신고 관리 (/reports) 오른쪽 "신고 내역" 칸
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 표에서 [상세]로 고른 대상 하나의 신고 내역을 보여 주는 조회 전용 칸입니다.
 *     ① 요약 상자: 유형·상태 배지, 지금 내용, 작성자 · 작성일 · 누적 신고 N / 기준 M건
 *     ② [원문 보기 ↗ (새 탭)] — 모양만 (원문 주소 규칙이 아직 없음, 확인 필요)
 *     ③ 신고 당시 내용 (스냅샷) — 앞 두 줄만 (Figma 메모: 전문은 원문 보기로)
 *     ④ 개별 신고 목록 — 신고 유형(기타면 직접 입력 사유) · 신고자 구분 · 날짜
 *
 * [만들지 않은 것]
 * - Figma 의 [숨김 해제 (고려 대상)] 버튼: Figma 메모 "아직 확정 아님 (고려 대상), 해제 이력 컬럼도 DB 에 없음, 팀 논의 필요"
 *   → 만들지 않고 이 주석과 작업 현황 페이지에 적음
 *
 * [작동 순서]
 * 1) 묶음 부품이 지금 고른 대상(없으면 null)과 숨김 기준표를 넘겨줍니다.
 * 2) null 이면 안내 글, 있으면 ①~④ 순서로 그립니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: 타입 2개와 이름표 목록 4개 (types/admin-report.ts)
 * - 이 부품을 부르는 곳: templates/AdminReportsTemplate.tsx
 * - 본보기: organisms/AdminPaymentDetailPanel.tsx (#44)
 *
 * [Server / Client]
 * - 'use client' 없음. 보여 주기만 합니다. (묶음 부품 안에서 불려 함께 그려짐)
 * ─────────────────────────────────────────────────────────────
 */

// 모양
import type { AdminReportTarget, AdminReportTargetType } from "@/features/admin/types/admin-report";
// 이름표 목록 4개
import {
  adminReportReasonLabels,
  adminReportTargetStatusLabels,
  adminReportTargetTypeLabels,
  adminReporterTypeLabels,
} from "@/features/admin/types/admin-report";

// 받는 값: 지금 고른 대상(없으면 null), 유형별 숨김 기준
type AdminReportDetailPanelProps = Readonly<{
  target: AdminReportTarget | null;
  thresholds: Record<AdminReportTargetType, number>;
}>;

// 배지 모양 (표와 같음)
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;

// 이름 붙여 내보내기
export function AdminReportDetailPanel({ target, thresholds }: AdminReportDetailPanelProps) {
  return (
    // 흰 카드 상자
    <section
      aria-labelledby="admin-report-detail-title"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자 "신고 내역") */}
      <h2 id="admin-report-detail-title" className="text-body-15 font-bold text-ink">
        신고 내역
      </h2>

      {target === null ? (
        // 고르기 전 안내
        <p className="rounded-md bg-subtle p-4 text-label-13 text-muted">
          목록에서 [상세]를 누르면 여기에 신고 내역이 표시됩니다.
        </p>
      ) : (
        <>
          {/* ── ① 요약 상자 (회색) ── */}
          <div className="rounded-md bg-subtle p-4">
            {/* 배지 두 개: 대상 유형(테두리) + 상태(숨김이면 진하게) */}
            <div className="flex flex-wrap gap-2">
              <span className={badgeNormalClassName}>
                {adminReportTargetTypeLabels[target.targetType]}
              </span>
              <span className={target.hiddenAt ? badgeStrongClassName : badgeNormalClassName}>
                {adminReportTargetStatusLabels[target.hiddenAt ? "HIDDEN" : "VISIBLE"]}
              </span>
            </div>
            {/* 지금 내용 (굵게) */}
            <p className="mt-2 text-label-14 font-bold text-ink">{target.contentPreview}</p>
            {/* 작성자 · 작성일 · 누적 신고 N / 기준 M건 */}
            <p className="mt-1 text-label-12 text-muted">
              {target.authorName} · {target.postedAt} · 누적 신고 {target.reportCount} / 기준{" "}
              {target.hiddenThreshold ?? thresholds[target.targetType]}건
            </p>
          </div>

          {/* ── ② 원문 보기 ── 모양만 (원문 주소 규칙 확인 필요). 눌러도 아무 일 없음을 disabled 로 알림 */}
          <button
            type="button"
            disabled
            title="원문 주소 규칙이 정해지면 새 탭으로 엽니다"
            className="h-11 rounded-md bg-primary text-label-14 font-bold text-white disabled:opacity-60"
          >
            원문 보기 ↗ (새 탭)
          </button>

          {/* ── ③ 신고 당시 내용 (스냅샷) ── */}
          <div>
            <h3 className="text-label-13 font-bold text-ink">신고 당시 내용 (스냅샷)</h3>
            <div className="mt-2 rounded-md border border-border p-3 text-label-12 text-muted">
              {/* 작성자 · 제목(있을 때) */}
              <p className="text-ink">
                {target.snapshot.authorName}
                {target.snapshot.title ? ` · ${target.snapshot.title}` : ""}
              </p>
              {/* 본문은 앞 두 줄만 (line-clamp-2). 전체는 원문 보기로 (Figma 메모) */}
              <p className="mt-1 line-clamp-2">{target.snapshot.body}</p>
            </div>
          </div>

          {/* ── ④ 개별 신고 목록 ── */}
          <div>
            <h3 className="text-label-13 font-bold text-ink">개별 신고 목록</h3>
            <ul className="mt-1">
              {target.reports.map((report) => (
                // 한 줄: 왼쪽 유형·신고자, 오른쪽 날짜, 아래 경계선
                <li
                  key={report.id}
                  className="flex items-start justify-between gap-3 border-b border-border py-2.5"
                >
                  <div className="text-label-13">
                    {/* 신고 유형 (기타면 직접 입력 사유를 괄호로) */}
                    <p className="text-ink">
                      {adminReportReasonLabels[report.reasonType]}
                      {report.reasonDetail ? ` (${report.reasonDetail})` : ""}
                    </p>
                    {/* 신고자 구분 */}
                    <p className="text-label-12 text-muted">
                      · {adminReporterTypeLabels[report.reporterType]}
                    </p>
                  </div>
                  {/* 신고 일시 */}
                  <span className="text-label-12 whitespace-nowrap text-muted tabular-nums">
                    {report.reportedAt}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </section>
  );
}
