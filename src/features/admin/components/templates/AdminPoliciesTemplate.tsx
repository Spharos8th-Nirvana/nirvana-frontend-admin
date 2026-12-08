/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminPoliciesTemplate.tsx
 * 화면: 관리자 정책 관리 (/policies) 의 "신고 숨김 기준 표 + 정책 수정 칸" 묶음 (기억하는 곳)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 왼쪽 신고 숨김 기준 표와 오른쪽 정책 수정 칸을 나란히 놓고, 아래 세 가지를 이 파일 한 곳에서만 기억합니다. (학교 비유: 선생님)
 *     ① 기준 목록 (저장하면 화면 안에서 숫자가 바뀌어야 해서)  ② 지금 고른 대상 유형  ③ 수정 칸에 보여 줄 안내 글
 * - 표는 [수정]이 눌리면 알리기만 하고, 수정 칸은 [저장]/[취소]가 눌리면 알리기만 합니다.
 *
 * [화면 안에서만 반응하는 것] — 저장 API 없음
 * - [저장]: 값이 1 이상의 정수면 표의 숫자를 바꾸고 "화면 안에서만 바뀌었습니다" 안내. 아니면 빨간 안내
 *   (새로고침하면 처음 값으로 돌아갑니다. "마지막 수정" 칸은 실제 저장이 아니라서 바꾸지 않습니다)
 * - [취소]: 고른 기준을 내려놓고 수정 칸이 처음 안내로 돌아감
 * - ⚠️ 이 검사는 화면 도우미일 뿐, 최종 검사·기록(updatedAt·updatedBy)은 서버(Spring Boot)가 합니다.
 *
 * [화면 배치 — Figma "12. 정책 관리"]
 * - 큰 화면(1280px 이상): 왼쪽 표 + 오른쪽 360px 정책 수정 칸 / 작은 화면: 위아래로
 *
 * [작동 순서]
 * 1) 페이지가 기준 목록을 thresholds 로 넘겨줍니다.
 * 2) useState 로 목록·고른 유형(처음 null)·안내 글(처음 null)을 기억합니다.
 * 3) 표 [수정] → handleSelect: 그 유형을 기억, 안내 글 지움
 * 4) 칸 [저장] → handleSave: 값 검사 → 맞으면 목록의 그 줄 숫자를 바꾼 새 목록으로, 안내 글 설정
 * 5) 칸 [취소] → handleCancel: 고른 유형·안내 글을 비움
 *
 * [연결점]
 * - 가져다 쓰는 것: useState, AdminReportThreshold 타입·최소값 (types/admin-policy.ts), AdminReportTargetType (types/admin-report.ts),
 *   AdminReportThresholdTable, AdminPolicyEditPanel
 * - 이 부품을 부르는 것: src/app/(admin)/policies/page.tsx
 * - 본보기: templates/AdminProgramsTemplate.tsx (#40 — 고르기 + [취소]), templates/AdminFaqsTemplate.tsx (#54 — 목록을 화면 안에서 바꾸기)
 *
 * [Client Component]
 * - "use client": 기억 상자(useState)와 클릭 반응은 브라우저에서만 되므로. 이 화면에서 이 파일 하나뿐입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 Client Component 라는 표시 (맨 위 코드 줄)
"use client";

// 기억 상자
import { useState } from "react";
// 최소값 (값)
import { ADMIN_REPORT_THRESHOLD_MIN } from "@/features/admin/types/admin-policy";
// 기준 한 줄의 모양, 대상 유형 값의 모양 (모양만 쓰므로 import type)
import type { AdminReportThreshold } from "@/features/admin/types/admin-policy";
import type { AdminReportTargetType } from "@/features/admin/types/admin-report";
// 왼쪽 표, 오른쪽 수정 칸
import { AdminReportThresholdTable } from "@/features/admin/components/organisms/AdminReportThresholdTable";
import { AdminPolicyEditPanel } from "@/features/admin/components/organisms/AdminPolicyEditPanel";

// 받는 값: thresholds = 기준 목록
type AdminPoliciesTemplateProps = Readonly<{
  thresholds: AdminReportThreshold[];
}>;

// 안내 글 하나: kind = error(빨강) / info(보통), text = 보여 줄 글
type PolicyMessage = Readonly<{
  kind: "error" | "info";
  text: string;
}>;

// 이름 붙여 내보내기
export function AdminPoliciesTemplate({ thresholds }: AdminPoliciesTemplateProps) {
  // ① 기준 목록 (처음 값 = 받은 목록, 저장하면 새 목록으로 바꿈)
  const [thresholdList, setThresholdList] = useState<AdminReportThreshold[]>(thresholds);
  // ② 지금 고른 대상 유형 (처음 null = 아무것도 안 고름)
  const [selectedType, setSelectedType] = useState<AdminReportTargetType | null>(null);
  // ③ 수정 칸 안내 글 (처음 null)
  const [message, setMessage] = useState<PolicyMessage | null>(null);

  // 고른 유형으로 목록에서 그 줄 찾기 (없으면 null)
  const selectedThreshold = thresholdList.find((item) => item.targetType === selectedType) ?? null;

  // 표 [수정]: 그 유형을 기억하고 예전 안내 글은 지움
  function handleSelect(threshold: AdminReportThreshold) {
    setSelectedType(threshold.targetType);
    setMessage(null);
  }

  // 칸 [저장]: 적은 글자를 검사하고, 맞으면 표 숫자를 화면 안에서 바꿈
  function handleSave(value: string) {
    // 고른 기준이 없으면 할 일 없음 (버튼이 보일 때는 항상 고른 상태라 거의 없는 경우)
    if (selectedType === null) return;
    // Number(...): 글자를 숫자로. 빈칸·글자면 NaN(숫자 아님)
    const next = Number(value);
    // Number.isInteger: 정수인지 (2.5 같은 값은 거짓). 최소값보다 작으면 안 됨
    if (value.trim() === "" || !Number.isInteger(next) || next < ADMIN_REPORT_THRESHOLD_MIN) {
      setMessage({
        kind: "error",
        text: `${ADMIN_REPORT_THRESHOLD_MIN} 이상의 정수를 입력해 주세요.`,
      });
      return;
    }
    // 그 유형의 줄만 숫자를 바꾼 새 목록으로 (다른 줄은 그대로)
    setThresholdList((current) =>
      current.map((item) =>
        item.targetType === selectedType ? { ...item, threshold: next } : item,
      ),
    );
    // 저장은 아직 없다고 알림
    setMessage({
      kind: "info",
      // ★ 변경 (2026-12-07 — 버튼 안내 글 정리): 개발 상태 안내 "지금은 화면 안에서만 바뀌고 저장되지 않습니다" 는 화면에서 뺌 (API 연결 전이라 실제로는 아직 저장 안 됨)
      // ★ 변경 (2026-12-08 — PR #64 리뷰 반영): 저장 API 연결 전이라 실제 서비스에 반영되지 않는다는 사실을 함께 안내 (미현 님 리뷰: 운영자가 실제로 반영됐다고 오해할 수 있음)
      text: `기준을 ${next}건으로 바꿨습니다. 현재 화면에서만 바뀌었으며 실제 서비스에는 반영되지 않습니다.`,
    });
  }

  // 칸 [취소]: 고른 기준과 안내 글을 비움 → 수정 칸이 처음 안내로
  function handleCancel() {
    setSelectedType(null);
    setMessage(null);
  }

  return (
    // 바둑판 배치: 작은 화면 한 칸(minmax(0,1fr) — #38 교훈), 큰 화면 왼쪽 표 + 오른쪽 360px. items-start: 위쪽 맞춤
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      {/* 왼쪽: 신고 숨김 기준 표 */}
      <AdminReportThresholdTable
        thresholds={thresholdList}
        selectedType={selectedType}
        onSelect={handleSelect}
      />
      {/* 오른쪽: 정책 수정 칸 */}
      <AdminPolicyEditPanel
        threshold={selectedThreshold}
        message={message}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    </div>
  );
}
