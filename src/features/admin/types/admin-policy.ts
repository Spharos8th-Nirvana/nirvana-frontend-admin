/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-policy.ts
 * 화면: 관리자 정책 관리 (/policies) 에서 쓰는 "신고 숨김 기준 한 줄"의 데이터 모양
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 정책 관리 화면의 "신고 숨김 기준" 표 한 줄(게시글·댓글·후기 중 하나)이 어떤 정보를 갖는지 "모양(타입)"만 정하는 파일입니다. (붕어빵 틀)
 * - 기준 값을 바꿀 때 지킬 최소값(1)도 함께 둡니다.
 *
 * [값의 출처 — 기준: DDL로 데이터, Figma로 배치 (03_AI_RULES.md 8-7)]
 * - DDL 후보 nirvana_all.sql 커뮤니티 서비스 **reportThresholds** 표 (대상 유형마다 한 줄, targetType UNIQUE)
 *     targetType ENUM('POST','COMMENT','REVIEW') / threshold INT "이 횟수 이상 신고되면 자동 숨김"
 *     updatedAt "마지막 수정 시각" / updatedBy "마지막 수정 관리자 UUID"
 * - 화면 글자: Figma "12. 정책 관리" (refs\12. 정책 관리.png)
 *
 * [DDL 과 Figma 를 맞춘 곳] — 발표 때 짚을 점
 * - Figma 표는 "대상 유형 / 숨김 기준" 두 칸뿐이지만, Figma 아래 메모에 "변경 시 수정자·수정일 기록" 이 있고
 *   DDL 에도 updatedAt·updatedBy 가 있어 "마지막 수정" 칸을 넣었습니다. (규칙 8-7: DDL 에 있고 Figma 에 없으면 DDL대로 + 주석)
 * - updatedBy 는 관리자 번호(UUID)라 이름은 다른 표 admins.name 을 거쳐야 합니다 → API 가 이름을 함께 줄지 확인 필요
 * - Figma 의 "결제·입금 기한" 카드(가상계좌 입금 기한 [N]시간 / 결제 대기 만료 [N]분)는 DDL 에 설정 표가 없습니다.
 *   bookings.expiresAt 설명이 "신청 시각 + 3시간, 연장하지 않음 (BK-07, BK-12)" 이고 virtualAccounts.dueDate 도 같은 값이라
 *   만들지 않았습니다. (Figma 메모도 "별도 설정 화면 없이 코드·설정값으로 두면 되는 것 아닌지? 팀 논의 필요")
 * - 숨김 기준 최소값 1: DDL 은 INT 라 범위 규칙이 없습니다. 0 이하면 "신고 0번에도 숨김" 이 되어 뜻이 없어 1 이상만 받게 했습니다. (판단, 팀 확인 필요)
 *
 * [작동 순서]
 * 1) 이 파일이 기준 한 줄의 모양과 최소값을 내보냅니다.
 * 2) data/admin-policies.ts 가 이 모양대로 임시 기준 3줄을 만듭니다.
 * 3) 표(organisms/AdminReportThresholdTable.tsx)·수정 칸(organisms/AdminPolicyEditPanel.tsx)·묶음(templates/AdminPoliciesTemplate.tsx)이 이 모양을 씁니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminReportTargetType (types/admin-report.ts — #46 신고 관리와 같은 대상 유형 값)
 * - 이 모양을 쓸 곳: data/admin-policies.ts, organisms/AdminReportThresholdTable.tsx, organisms/AdminPolicyEditPanel.tsx, templates/AdminPoliciesTemplate.tsx
 * - 본보기: types/admin-faq-form.ts (#55), types/admin-report.ts (#46)
 *
 * [Server/Client Component]
 * - 해당 없음. "모양"과 값 하나만 있는 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 신고 대상 유형 (POST·COMMENT·REVIEW) — 신고 관리(#46)와 같은 값을 그대로 씀 (모양만 쓰므로 import type)
import type { AdminReportTargetType } from "@/features/admin/types/admin-report";

/** 숨김 기준으로 받을 수 있는 가장 작은 값 (판단 — DDL 에 범위 규칙 없음, 위 설명 참고) */
export const ADMIN_REPORT_THRESHOLD_MIN = 1;

/** 신고 숨김 기준 한 줄 (표의 한 줄) */
export type AdminReportThreshold = {
  /** 대상 유형. 표 1번째 칸. DDL reportThresholds.targetType (한 유형에 한 줄) */
  targetType: AdminReportTargetType;
  /** 숨김 기준 횟수. 표 2번째 칸 "[N]건". DDL reportThresholds.threshold (이 횟수 이상 신고되면 자동 숨김) */
  threshold: number;
  /** 마지막 수정 일시. "2026.11.20 14:00" 처럼 화면 글자 그대로 (임시). DDL reportThresholds.updatedAt */
  updatedAt: string;
  /**
   * 마지막 수정 관리자 이름 (임시)
   * DDL: 이 표에는 updatedBy(관리자 UUID)만 있고, 이름은 다른 표 admins.name 에 있습니다. → API 가 함께 줄지 확인 필요
   */
  updatedByName: string;
};
