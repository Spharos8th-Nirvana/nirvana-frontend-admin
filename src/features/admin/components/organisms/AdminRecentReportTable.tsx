/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminRecentReportTable.tsx
 * 화면: 관리자 신고 관리 (/reports) 왼쪽 아래 "최근 접수·처리된 신고" 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 대상별로 묶지 않고, 개별 신고를 최근 순서로 보여 주는 표입니다. 그 신고로 자동 숨김이 일어났는지도 표시합니다.
 * - 처리 결과 (Figma 배지):
 *     "자동 숨김 발생" = 그 신고로 누적 수가 숨김 기준에 닿음 (진하게)
 *     "신고 누적 중"   = 그 외 (테두리)
 *   DDL 에 이 칸은 없습니다 → 대상의 hiddenThreshold 와 "몇 번째 신고인지"로 **화면에서 계산**합니다.
 *
 * [화면 배치 — Figma "8. 신고 관리"]
 * - 칸: 신고 일시 / 대상(배지) / 대상 내용 / 신고 유형 / 신고자 / 처리 결과(배지)
 * - 아래 안내: "최근 접수된 개별 신고와 그 신고로 자동 숨김이 발생했는지 표시"
 *
 * [작동 순서]
 * 1) 페이지가 대상 목록을 넘겨줍니다.
 * 2) 모든 대상의 신고를 한 줄 목록으로 펼치면서(flatMap), 각 신고가 그 대상의 몇 번째 신고인지 셉니다.
 * 3) 신고 일시가 늦은 순서로 정렬해 앞 6개만 그립니다.
 *
 * [★ 변경 — 2026-12-07 표가 카드보다 넓던 문제]
 * - 모든 칸이 한 줄(whitespace-nowrap)이라 표는 최소 664px 이 필요했는데, 1366px 화면의 카드 안쪽은 606px 이라
 *   표가 58px 넘쳐 옆으로 밀어야 했습니다 (1024px +17, 700px +85 — Orca 측정).
 * - 칸 내용은 그대로 두고 글자 모양만 줄였습니다:
 *     신고 일시 = 날짜 / 시간 두 줄, 대상 내용 = 최대 160px → 128px (넘치면 … 그대로),
 *     신고 유형 · 신고자 = 길 때만 띄어쓰기에서 줄바꿈 (break-keep: "사찰 운영자" → "사찰 / 운영자")
 * - 칸 이름(머리줄)은 그대로 한 줄입니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminReportTarget 타입, 이름표 목록 3개 (types/admin-report.ts)
 * - 이 부품을 부르는 곳: src/app/(admin)/reports/page.tsx (묶음 부품의 children 으로 넘김)
 *
 * [Server Component]
 * - 'use client' 없음. 클릭 반응 없이 계산하고 그리기만 합니다.
 * ─────────────────────────────────────────────────────────────
 */

// 모양
import type { AdminReportTarget } from "@/features/admin/types/admin-report";
// 이름표 목록 3개
import {
  adminReportReasonLabels,
  adminReportTargetTypeLabels,
  adminReporterTypeLabels,
} from "@/features/admin/types/admin-report";

// 받는 값: 대상 목록
type AdminRecentReportTableProps = Readonly<{
  targets: AdminReportTarget[];
}>;

// 표 칸 이름 (Figma 순서)
const columnTitles = ["신고 일시", "대상", "대상 내용", "신고 유형", "신고자", "처리 결과"];

// 최근 몇 건을 보여 줄지 (Figma 예시는 5~6줄)
const RECENT_LIMIT = 6;

// 배지 모양
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;

// 이름 붙여 내보내기
export function AdminRecentReportTable({ targets }: AdminRecentReportTableProps) {
  // 대상마다 신고를 펼쳐서 한 줄 목록으로. 각 신고에 "그 대상과 몇 번째 신고인지"를 붙임
  const rows = targets
    .flatMap((target) =>
      // target.reports 는 최신이 앞 → 몇 번째(1부터) = 전체 개수 - 지금 위치
      target.reports.map((report, index) => ({
        report,
        target,
        order: target.reports.length - index,
      })),
    )
    // "2026.11.29 21:10" 모양 글자는 글자 순서 = 시간 순서 → 큰 것이 앞(최신)
    .sort((a, b) => b.report.reportedAt.localeCompare(a.report.reportedAt))
    // 앞 6개만
    .slice(0, RECENT_LIMIT);

  return (
    <section
      aria-labelledby="admin-recent-report-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자) */}
      <h2 id="admin-recent-report-title" className="mb-4 text-body-15 font-bold text-ink">
        최근 접수·처리된 신고
      </h2>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-label-14 text-ink">
          <thead className="bg-subtle">
            <tr>
              {columnTitles.map((title) => (
                <th
                  key={title}
                  scope="col"
                  className="px-3 py-3 text-label-13 font-bold whitespace-nowrap"
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ report, target, order }) => {
              // 이 신고로 숨김 기준에 닿았는지: 숨김된 대상이고, 몇 번째 신고 = 숨김 당시 기준
              const triggeredHide =
                target.hiddenThreshold !== undefined && order === target.hiddenThreshold;

              return (
                <tr key={report.id} className="border-b border-border">
                  {/* 신고 일시 */}
                  {/* ★ 변경 (2026-12-07 — 표 넓이 줄이기): "2026.11.29 21:10" 을 띄어쓰기에서 나눠 날짜 / 시간 두 줄로 */}
                  {/* (데이터는 그대로, 보여 주는 모양만. 각 줄은 whitespace-nowrap 으로 중간에서 안 끊김) */}
                  <td className="px-3 py-3 tabular-nums">
                    {report.reportedAt.split(" ").map((part) => (
                      <span key={part} className="block whitespace-nowrap">
                        {part}
                      </span>
                    ))}
                  </td>
                  {/* 대상 유형 배지 */}
                  <td className="px-3 py-3">
                    <span className={badgeNormalClassName}>
                      {adminReportTargetTypeLabels[target.targetType]}
                    </span>
                  </td>
                  {/* 대상 내용 (한 줄로 자르기) */}
                  {/* ★ 변경 (2026-12-07 — 표 넓이 줄이기): 최대 160px(max-w-40) → 128px(max-w-32). 넘치는 글자는 … 로 (truncate 그대로) */}
                  <td className="max-w-32 px-3 py-3">
                    <span className="block truncate">{target.contentPreview}</span>
                  </td>
                  {/* 신고 유형 */}
                  {/* ★ 변경 (2026-12-07 — 표 넓이 줄이기): whitespace-nowrap → break-keep */}
                  {/* break-keep: 한글을 글자 중간이 아니라 띄어쓰기에서만 줄바꿈 ("음란·선정적 내용" → "음란·선정적 / 내용") */}
                  <td className="px-3 py-3 break-keep">
                    {adminReportReasonLabels[report.reasonType]}
                  </td>
                  {/* 신고자 구분 */}
                  {/* ★ 변경 (2026-12-07 — 표 넓이 줄이기): 위와 같음 ("사찰 운영자" → "사찰 / 운영자") */}
                  <td className="px-3 py-3 break-keep">
                    {adminReporterTypeLabels[report.reporterType]}
                  </td>
                  {/* 처리 결과 배지 (화면 계산) */}
                  <td className="px-3 py-3">
                    <span className={triggeredHide ? badgeStrongClassName : badgeNormalClassName}>
                      {triggeredHide ? "자동 숨김 발생" : "신고 누적 중"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 표 아래 안내 (Figma 글자) */}
      <p className="mt-3 text-label-12 text-muted">
        최근 접수된 개별 신고와 그 신고로 자동 숨김이 발생했는지 표시합니다.
      </p>
    </section>
  );
}
