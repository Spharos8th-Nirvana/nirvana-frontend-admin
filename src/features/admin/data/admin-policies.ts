/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/data/admin-policies.ts
 * 화면: 관리자 정책 관리 (/policies) 의 "신고 숨김 기준" 표에 보여 줄 "임시" 데이터
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - API 가 아직 없어서 쓰는 가짜 신고 숨김 기준 3줄(게시글·댓글·후기)입니다. 모양은 types/admin-policy.ts 의 AdminReportThreshold 를 따릅니다.
 * - 기준 횟수는 새로 지어내지 않고, 신고 관리 화면(#46)이 쓰는 임시 기준(data/admin-reports.ts 의 adminReportThresholds)을 그대로 가져옵니다.
 *   → 두 화면의 숫자가 항상 같습니다. (게시글 5, 댓글 3, 후기 3)
 * - 마지막 수정 일시·관리자 이름은 지어낸 예시입니다. (임시)
 *
 * [작동 순서]
 * 1) 페이지(src/app/(admin)/policies/page.tsx)가 adminReportThresholdPolicies 를 가져와 묶음 부품에 넘겨줍니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminReportThreshold 타입 (types/admin-policy.ts), adminReportThresholds (data/admin-reports.ts — #46 임시 기준)
 * - 이 데이터를 쓰는 곳: src/app/(admin)/policies/page.tsx
 *
 * [Server/Client Component]
 * - 해당 없음. 값만 담긴 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 기준 한 줄의 모양
import type { AdminReportThreshold } from "@/features/admin/types/admin-policy";
// 신고 관리(#46)와 같은 임시 기준 숫자 (게시글 5, 댓글 3, 후기 3)
import { adminReportThresholds } from "@/features/admin/data/admin-reports";

// 기준 3줄 (DDL reportThresholds 는 대상 유형마다 한 줄 — Figma 표 순서: 게시글 → 댓글 → 후기)
export const adminReportThresholdPolicies: AdminReportThreshold[] = [
  {
    // 게시글
    targetType: "POST",
    // 신고 관리 화면과 같은 값
    threshold: adminReportThresholds.POST,
    // 마지막 수정 (지어낸 예시)
    updatedAt: "2026.11.20 14:00",
    updatedByName: "관리자 예시",
  },
  {
    // 댓글
    targetType: "COMMENT",
    threshold: adminReportThresholds.COMMENT,
    updatedAt: "2026.11.20 14:00",
    updatedByName: "관리자 예시",
  },
  {
    // 후기
    targetType: "REVIEW",
    threshold: adminReportThresholds.REVIEW,
    updatedAt: "2026.11.25 10:30",
    updatedByName: "관리자 예시",
  },
];
