/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-report.ts
 * 화면: 관리자 신고 관리 (/reports) 에서 쓰는 "신고된 대상"과 "신고 한 건"의 데이터 모양
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 신고 관리 화면이 다루는 두 가지의 "모양(타입)"만 정하는 파일입니다. (붕어빵 틀)
 *     ① 신고된 대상 (게시글·댓글·후기 하나) — 누적 신고 수, 숨김 여부  → DDL reportTargets
 *     ② 신고 한 건 (누가·무슨 이유로·언제)                          → DDL reports
 * - 화면 글자를 정한 "이름표 목록"(DDL 영어 코드 → 한글)도 함께 둡니다.
 *
 * [값의 출처 — 기준: DDL로 데이터, Figma로 배치 (03_AI_RULES.md 8-7)]
 * - DDL 후보 nirvana_all.sql 커뮤니티 서비스: reportTargets, reports, reportThresholds
 * - 화면 글자: Figma "8. 신고 관리 (자동 숨김 기준)" (refs\8. 신고 관리.png)
 *
 * [신고 처리 규칙 — Figma 메모]
 * - 승인 과정 없음: 대상별 누적 신고 수가 "숨김 기준"을 넘으면 **자동 숨김**. 관리자는 조회만 합니다.
 * - 숨김 기준은 대상 유형(게시글·댓글·후기)마다 하나씩, "정책 관리"에서 설정 (DDL reportThresholds)
 * - 신고 유형 6가지. "기타"는 직접 입력한 사유를 함께 보여 줌 (DDL reasonDetail: ETC면 필수)
 * - 신고 당시 내용은 작성자가 고치거나 지워도 남는 "스냅샷" (DDL reports.targetSnapshot)
 *
 * [작동 순서]
 * 1) 이 파일이 값 종류와 모양, 이름표 목록을 내보냅니다.
 * 2) data/admin-reports.ts 가 이 모양대로 임시 데이터를 만듭니다.
 * 3) 표·상세 칸·최근 신고 표가 코드 값을 이름표로 한글로 바꿔 그립니다.
 *
 * [연결점]
 * - 이 모양을 쓸 곳: data/admin-reports.ts, molecules/AdminReportSearchBar.tsx, organisms/AdminReportTargetTable.tsx,
 *   organisms/AdminReportDetailPanel.tsx, organisms/AdminRecentReportTable.tsx, templates/AdminReportsTemplate.tsx
 * - 본보기: types/admin-payment.ts (#44 — 표 + 오른쪽 상세 칸 구조가 같음)
 *
 * [Server/Client Component]
 * - 해당 없음. "모양"과 "글자 목록"만 있는 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

/** 신고 대상 유형. DDL reportTargets.targetType 3가지 — POST: 게시글 / COMMENT: 댓글 / REVIEW: 후기 */
// | 는 "또는". 이 값들 말고 다른 글자를 넣으면 TypeScript가 오류로 알려 줍니다.
export type AdminReportTargetType = "POST" | "COMMENT" | "REVIEW";

/** 신고 유형. DDL reports.reasonType 6가지 (Figma 메모 "신고 유형 6개" 와 같음) */
export type AdminReportReasonType = "SPAM" | "ABUSE" | "OBSCENE" | "PRIVACY" | "FALSE_INFO" | "ETC";

/** 신고자 구분. DDL reports.reporterType — USER: 회원 / OPERATOR: 사찰 운영자 */
export type AdminReporterType = "USER" | "OPERATOR";

/**
 * 대상 상태 (화면용). DDL 에는 상태 칸이 없고 reportTargets.hiddenAt 이 "NULL이면 숨김 아님" 입니다.
 * → hiddenAt 이 있으면 HIDDEN(자동 숨김), 없으면 VISIBLE(노출) 로 **화면에서 계산**합니다. (검색줄 선택지에만 씀)
 */
export type AdminReportTargetStatus = "VISIBLE" | "HIDDEN";

/** 신고 당시 내용 (스냅샷). DDL reports.targetSnapshot JSON "신고 당시 작성자, 제목, 본문" */
export type AdminReportSnapshot = {
  /** 신고 당시 작성자 이름 (화면용, 임시) */
  authorName: string;
  /** 신고 당시 제목. 댓글·후기는 제목이 없을 수 있음 → 없으면 생략 */
  title?: string;
  /** 신고 당시 본문 (화면에서는 앞 두 줄만 보여 줌 — Figma 메모) */
  body: string;
};

/** 신고 한 건 (오른쪽 "개별 신고 목록" 한 줄, 아래 "최근 접수된 신고" 표 한 줄) */
export type AdminReport = {
  /** 신고를 구분하는 값. DDL reports.uuid (임시 글자) */
  id: string;
  /** 신고 유형. DDL reasonType */
  reasonType: AdminReportReasonType;
  /** 직접 입력한 사유. "기타"일 때만. DDL reasonDetail (ETC면 필수, 500자) */
  reasonDetail?: string;
  /** 신고자 구분 (회원 / 사찰 운영자). DDL reporterType. 신고자 이름은 보여 주지 않음 (Figma 도 구분만) */
  reporterType: AdminReporterType;
  /** 신고 일시. "2026.11.29 14:03" 처럼 화면 글자 그대로 (임시). DDL createdAt */
  reportedAt: string;
};

/** 신고된 대상 하나 (가운데 "신고된 콘텐츠" 표 한 줄 + 오른쪽 "신고 내역") */
export type AdminReportTarget = {
  /** 대상을 구분하는 값. DDL reportTargets.id (임시 글자) */
  id: string;
  /** 대상 유형 (게시글·댓글·후기). DDL targetType */
  targetType: AdminReportTargetType;
  /**
   * 표 "내용" 칸과 상세 칸 큰 글자. 지금 글의 제목(댓글·후기는 본문 앞부분)
   * ⚠️ DDL reportTargets 에는 글 내용이 없음 (targetUuid 로 커뮤니티 글을 찾아야 함) → 다른 표 값, 확인 필요
   */
  contentPreview: string;
  /** 지금 글의 작성자 이름 (다른 표 값, 확인 필요) */
  authorName: string;
  /** 글 작성일 (다른 표 값, 확인 필요) */
  postedAt: string;
  /** 누적 신고 수. DDL reportCount */
  reportCount: number;
  /** 자동 숨김된 시각. 없으면 노출 중. DDL hiddenAt ("NULL이면 숨김 아님") */
  hiddenAt?: string;
  /** 숨김 당시 적용된 기준 횟수. 숨김됐을 때만. DDL hiddenThreshold */
  hiddenThreshold?: number;
  /** 가장 최근 신고 일시 (Figma "최종 신고일"). DDL 칸 없음 → reports.createdAt 중 가장 늦은 값으로 계산 가능 (임시로 데이터에 둠) */
  lastReportedAt: string;
  /** 가장 최근 신고의 스냅샷 (Figma "신고 당시 내용") — DDL reports.targetSnapshot */
  snapshot: AdminReportSnapshot;
  /** 이 대상에 들어온 개별 신고들 (최신이 앞). DDL reports (reportTargetId 로 묶임) */
  reports: AdminReport[];
};

/** 대상 유형 → 화면 글자 (Figma 배지 "게시글", "댓글", "후기") */
export const adminReportTargetTypeLabels: Record<AdminReportTargetType, string> = {
  // 커뮤니티 게시글
  POST: "게시글",
  // 게시글의 댓글
  COMMENT: "댓글",
  // 프로그램 후기
  REVIEW: "후기",
};

/** 신고 유형 → 화면 글자 (Figma 메모 "스팸·광고 / 욕설·비방 / 음란·선정적 내용 / 개인정보 노출 / 허위 정보 / 기타") */
export const adminReportReasonLabels: Record<AdminReportReasonType, string> = {
  SPAM: "스팸·광고",
  ABUSE: "욕설·비방",
  OBSCENE: "음란·선정적 내용",
  PRIVACY: "개인정보 노출",
  FALSE_INFO: "허위 정보",
  // 기타는 직접 입력한 사유를 함께 보여 줌
  ETC: "기타",
};

/** 신고자 구분 → 화면 글자 (Figma "회원", "사찰 운영자") */
export const adminReporterTypeLabels: Record<AdminReporterType, string> = {
  USER: "회원",
  OPERATOR: "사찰 운영자",
};

/** 대상 상태 → 화면 글자 (Figma 배지 "노출", "자동 숨김") */
export const adminReportTargetStatusLabels: Record<AdminReportTargetStatus, string> = {
  // 숨김 기준을 아직 넘지 않음 → 테두리 배지
  VISIBLE: "노출",
  // 숨김 기준을 넘어 자동으로 숨겨짐 → 진한 배지
  HIDDEN: "자동 숨김",
};
