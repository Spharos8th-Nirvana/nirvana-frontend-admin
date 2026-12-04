/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminReportsTemplate.tsx
 * 화면: 관리자 신고 관리 (/reports) 의 "왼쪽(대상별 표 + 최근 신고) + 오른쪽 신고 내역" 묶음
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 왼쪽 대상별 표와 오른쪽 신고 내역 칸을 나란히 놓고, "지금 고른 대상"을 이 파일 한 곳에서만 기억합니다. (학교 비유: 선생님)
 * - 왼쪽 아래 "최근 접수·처리된 신고" 표는 페이지가 children 으로 넘겨줍니다.
 *   → 그 표는 클릭 반응이 없어서 서버 부품 그대로 두고, 자리만 이 묶음 안에 잡아 줍니다.
 *
 * [화면 배치 — Figma "8. 신고 관리"]
 * - 큰 화면(1280px 이상): 왼쪽 (표 위 + 최근 신고 아래) + 오른쪽 360px 신고 내역 / 작은 화면: 위아래로
 *
 * [작동 순서]
 * 1) 페이지가 대상 목록, 숨김 기준, 최근 신고 표(children)를 넘겨줍니다.
 * 2) useState 로 "지금 고른 대상 번호"를 기억 (처음 null)
 * 3) 표의 [상세] → handleSelectTarget 이 번호를 기억 → 줄이 칠해지고 오른쪽에 그 대상
 *
 * [연결점]
 * - 가져다 쓰는 것: useState, ReactNode, 타입 2개, AdminReportTargetTable, AdminReportDetailPanel
 * - 이 부품을 부르는 것: src/app/(admin)/reports/page.tsx
 * - 본보기: templates/AdminPaymentsTemplate.tsx (#44)
 *
 * [Client Component]
 * - "use client": 기억 상자(useState)와 클릭 반응은 브라우저에서만 되므로. 이 화면에서 이 파일 하나뿐입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 Client Component 라는 표시 (맨 위 코드 줄)
"use client";

// 기억 상자, children 의 모양(ReactNode = 화면 조각)
import { useState, type ReactNode } from "react";
// 모양
import type { AdminReportTarget, AdminReportTargetType } from "@/features/admin/types/admin-report";
// 왼쪽 표, 오른쪽 신고 내역
import { AdminReportTargetTable } from "@/features/admin/components/organisms/AdminReportTargetTable";
import { AdminReportDetailPanel } from "@/features/admin/components/organisms/AdminReportDetailPanel";

// 받는 값: 대상 목록 / 유형별 숨김 기준 / 왼쪽 아래에 놓을 화면 조각(최근 신고 표)
type AdminReportsTemplateProps = Readonly<{
  targets: AdminReportTarget[];
  thresholds: Record<AdminReportTargetType, number>;
  children: ReactNode;
}>;

// 이름 붙여 내보내기
export function AdminReportsTemplate({ targets, thresholds, children }: AdminReportsTemplateProps) {
  // 지금 고른 대상 번호 (처음 null)
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);

  // 기억한 번호로 대상 찾기 (없으면 null)
  const selectedTarget = targets.find((target) => target.id === selectedTargetId) ?? null;

  // [상세]가 눌리면 그 대상 번호를 기억
  function handleSelectTarget(target: AdminReportTarget) {
    setSelectedTargetId(target.id);
  }

  return (
    // 바둑판 배치: 작은 화면 한 칸(minmax(0,1fr) — #38 교훈), 큰 화면 왼쪽 + 오른쪽 360px
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      {/* 왼쪽: 위 대상별 표, 아래 최근 신고 표 (사이 24px) */}
      <div className="flex min-w-0 flex-col gap-6">
        <AdminReportTargetTable
          targets={targets}
          thresholds={thresholds}
          selectedTargetId={selectedTargetId}
          onSelectTarget={handleSelectTarget}
        />
        {/* 페이지가 넘겨준 최근 접수·처리된 신고 표 */}
        {children}
      </div>
      {/* 오른쪽: 신고 내역 (고른 대상, 없으면 null) */}
      <AdminReportDetailPanel target={selectedTarget} thresholds={thresholds} />
    </div>
  );
}
