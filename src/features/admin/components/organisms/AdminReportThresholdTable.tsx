/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminReportThresholdTable.tsx
 * 화면: 관리자 정책 관리 (/policies) 왼쪽의 "신고 숨김 기준" 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 게시글·댓글·후기마다 "몇 번 신고되면 자동 숨김하는지"를 표로 보여 주고, 줄마다 [수정]을 누르면
 *   "이 기준을 고칠게요!" 하고 위(묶음 부품)에 알립니다. 고른 줄을 직접 기억하지 않습니다. (기억은 templates/AdminPoliciesTemplate.tsx 한 곳)
 * - 고른 줄은 연한 배경으로 칠해서, 오른쪽 "정책 수정" 칸에 어떤 기준이 떠 있는지 알 수 있게 합니다.
 *
 * [화면 배치 — Figma "12. 정책 관리"]
 * - 제목 "신고 숨김 기준"
 * - 칸: 대상 유형 / 숨김 기준 (이 횟수 이상 신고되면 자동 숨김) / 마지막 수정 / [수정]
 *   "마지막 수정" 은 Figma 표에 없지만 DDL updatedAt·updatedBy 와 Figma 메모 "변경 시 수정자·수정일 기록" 때문에 넣음 (규칙 8-7)
 *
 * [작동 순서]
 * 1) 묶음 부품이 기준 목록, 지금 고른 대상 유형, "고르면 부를 함수"를 넘겨줍니다.
 * 2) .map() 으로 줄을 그림. 대상 유형 코드(POST 등)는 신고 관리(#46)와 같은 이름표로 "게시글" 등으로 바꿈
 * 3) [수정] → onSelect(그 기준)
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminReportThreshold 타입 (types/admin-policy.ts), AdminReportTargetType 타입·대상 유형 이름표 (types/admin-report.ts)
 * - 이 부품을 부르는 곳: templates/AdminPoliciesTemplate.tsx
 * - 함께 동작하는 파일: organisms/AdminPolicyEditPanel.tsx (고른 기준을 고치는 칸)
 * - 본보기: organisms/AdminPaymentTable.tsx (#44 — 표 + 오른쪽 칸 고르기)
 *
 * [Server / Client]
 * - 'use client' 는 없지만, onSelect(함수)를 받아서 Client Component(묶음 부품) 안에서만 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// 대상 유형 이름표 ("게시글"·"댓글"·"후기") — 신고 관리 화면과 같은 글자
import { adminReportTargetTypeLabels } from "@/features/admin/types/admin-report";
// 대상 유형 값의 모양 (모양만 쓰므로 import type)
import type { AdminReportTargetType } from "@/features/admin/types/admin-report";
// 기준 한 줄의 모양
import type { AdminReportThreshold } from "@/features/admin/types/admin-policy";

// 받는 값: 기준 목록 / 지금 고른 대상 유형(없으면 null) / [수정]을 누르면 부를 함수
type AdminReportThresholdTableProps = Readonly<{
  thresholds: AdminReportThreshold[];
  selectedType: AdminReportTargetType | null;
  onSelect: (threshold: AdminReportThreshold) => void;
}>;

// 표 칸 이름 (Figma 순서 + DDL 에서 더한 "마지막 수정". 마지막 "관리"는 버튼 칸)
const columnTitles = [
  "대상 유형",
  "숨김 기준 (이 횟수 이상 신고되면 자동 숨김)",
  "마지막 수정",
  "관리",
];

// 표 안 작은 버튼 모양 (다른 관리자 표와 같음)
const smallButtonClassName =
  "rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink hover:bg-subtle";

// ★ 변경 (2026-12-07 — 중간 폭 관리 칸 고정)
const actionHeaderClassName =
  "sticky right-0 z-20 bg-subtle px-3 py-3 text-label-13 font-bold whitespace-nowrap shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";
const actionCellClassName =
  "sticky right-0 z-10 px-3 py-3 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";

// 이름 붙여 내보내기
export function AdminReportThresholdTable({
  thresholds,
  selectedType,
  onSelect,
}: AdminReportThresholdTableProps) {
  return (
    // 흰 카드 상자 + 영역 이름 (아래 h2 와 연결)
    <section
      aria-labelledby="admin-report-threshold-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자 "신고 숨김 기준") */}
      <h2 id="admin-report-threshold-title" className="mb-4 text-body-15 font-bold text-ink">
        신고 숨김 기준
      </h2>

      <p className="mb-2 text-label-12 text-muted md:hidden">
        오른쪽 관리 칸은 화면에 고정되어 있어요. 앞쪽 칸은 표를 옆으로 밀면 볼 수 있어요.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-label-14 text-ink">
          <thead className="bg-subtle">
            <tr>
              {columnTitles.map((title) => (
                <th
                  key={title}
                  scope="col"
                  className={
                    title === "관리"
                      ? actionHeaderClassName
                      : "px-3 py-3 text-label-13 font-bold whitespace-nowrap"
                  }
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* 기준 한 줄마다 tr 하나. key = 대상 유형 (DDL 에서 유형마다 한 줄뿐이라 겹치지 않음) */}
            {thresholds.map((item) => {
              // 지금 오른쪽 칸에 떠 있는 기준인지 → 줄 칠하기
              const isSelected = item.targetType === selectedType;
              return (
                <tr
                  key={item.targetType}
                  className={`border-b border-border ${isSelected ? "bg-subtle" : ""}`}
                >
                  {/* 대상 유형: POST → "게시글" */}
                  <td className="px-3 py-3 whitespace-nowrap">
                    {adminReportTargetTypeLabels[item.targetType]}
                  </td>
                  {/* 숨김 기준: Figma "[N]건" 모양. tabular-nums: 숫자 폭을 같게 */}
                  <td className="px-3 py-3 font-bold whitespace-nowrap tabular-nums">
                    {item.threshold}건
                  </td>
                  {/* 마지막 수정: 일시 · 관리자 이름 (흐린 작은 글자) */}
                  <td className="px-3 py-3 text-label-12 whitespace-nowrap text-muted tabular-nums">
                    {item.updatedAt} · {item.updatedByName}
                  </td>
                  <td
                    className={`${actionCellClassName} ${isSelected ? "bg-subtle" : "bg-surface"}`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelect(item)}
                      aria-pressed={isSelected}
                      className={smallButtonClassName}
                    >
                      수정
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
