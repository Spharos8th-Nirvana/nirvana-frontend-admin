/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/data/admin-reports.ts
 * 화면: 관리자 신고 관리 (/reports) 의 표·상세 칸·최근 신고 표에 보여 줄 "임시" 데이터
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - API 가 아직 없어서 쓰는 가짜 데이터입니다. 모양은 types/admin-report.ts 를 따릅니다.
 *     adminReportThresholds : 대상 유형별 숨김 기준 (DDL reportThresholds — 정책 관리에서 설정)
 *     adminReportTargets    : 신고된 대상 6개 + 각 대상의 개별 신고
 * - 이름·글 내용은 모두 지어낸 예시입니다.
 *
 * [어떻게 섞었나]
 * - 게시글·댓글·후기 각 2개, 노출 3 · 자동 숨김 3 (Figma 표와 같은 비율)
 * - 신고 유형 6가지가 모두 한 번 이상 나오게, "기타"는 직접 입력 사유와 함께
 * - 신고자: 회원 대부분 + 사찰 운영자 1건
 * - 숨김된 대상은 reportCount ≥ hiddenThreshold (기준을 넘어 숨김) — 규칙과 맞게
 *
 * [작동 순서]
 * 1) 페이지가 두 값을 가져와 묶음 부품(표 + 상세)과 최근 신고 표에 넘겨줍니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminReportTarget, AdminReportTargetType 타입 (types/admin-report.ts)
 * - 이 데이터를 쓰는 곳: src/app/(admin)/reports/page.tsx
 *
 * [Server/Client Component]
 * - 해당 없음. 값만 담긴 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 모양만 가져옵니다
import type { AdminReportTarget, AdminReportTargetType } from "@/features/admin/types/admin-report";

/** 대상 유형별 숨김 기준 (이 횟수 이상 신고되면 자동 숨김). DDL reportThresholds.threshold — 임시 값 */
export const adminReportThresholds: Record<AdminReportTargetType, number> = {
  // 게시글은 5번
  POST: 5,
  // 댓글은 3번
  COMMENT: 3,
  // 후기는 3번
  REVIEW: 3,
};

// 신고된 대상 6개 (최종 신고일이 늦은 것이 앞)
export const adminReportTargets: AdminReportTarget[] = [
  // ① 게시글 · 노출 (기준 5 중 1번)
  {
    id: "rt-006",
    targetType: "POST",
    contentPreview: "주말 템플스테이 같이 가실 분 구해요 (오픈채팅)",
    authorName: "김하늘",
    postedAt: "2026.11.28",
    reportCount: 1,
    lastReportedAt: "2026.11.29 21:10",
    snapshot: {
      authorName: "김하늘",
      title: "주말 템플스테이 같이 가실 분 구해요 (오픈채팅)",
      body: "이번 주말 산사 체험 같이 가실 분 구합니다. 오픈채팅 링크 남겨요. 링크로 들어오시면 할인 코드도 드려요.",
    },
    reports: [
      { id: "r-012", reasonType: "SPAM", reporterType: "USER", reportedAt: "2026.11.29 21:10" },
    ],
  },
  // ② 댓글 · 자동 숨김 (기준 3 도달)
  {
    id: "rt-005",
    targetType: "COMMENT",
    contentPreview: "이런 글 왜 올리는지 모르겠네요 …",
    authorName: "이바다",
    postedAt: "2026.11.27",
    reportCount: 3,
    hiddenAt: "2026.11.29 18:42",
    hiddenThreshold: 3,
    lastReportedAt: "2026.11.29 18:42",
    snapshot: {
      authorName: "이바다",
      body: "이런 글 왜 올리는지 모르겠네요. 읽는 사람 생각은 안 하시나 봐요. (이하 비방 내용)",
    },
    reports: [
      // 3번째 신고로 기준(3)에 닿아 자동 숨김 발생
      { id: "r-011", reasonType: "ABUSE", reporterType: "USER", reportedAt: "2026.11.29 18:42" },
      { id: "r-009", reasonType: "ABUSE", reporterType: "USER", reportedAt: "2026.11.28 22:05" },
      { id: "r-006", reasonType: "ABUSE", reporterType: "USER", reportedAt: "2026.11.28 09:30" },
    ],
  },
  // ③ 후기 · 자동 숨김 (사찰 운영자 신고 포함)
  {
    id: "rt-004",
    targetType: "REVIEW",
    contentPreview: "프로그램이 소개와 전혀 달랐어요. 아예 진행하지 않았…",
    authorName: "박구름",
    postedAt: "2026.11.25",
    reportCount: 3,
    hiddenAt: "2026.11.29 10:15",
    hiddenThreshold: 3,
    lastReportedAt: "2026.11.29 10:15",
    snapshot: {
      authorName: "박구름",
      title: "산사에서 보내는 주말 후기",
      body: "프로그램이 소개와 전혀 달랐어요. 아예 진행하지 않았고 환불도 안 해 줬습니다. (사실과 다른 내용)",
    },
    reports: [
      // 사찰 운영자가 신고
      {
        id: "r-010",
        reasonType: "FALSE_INFO",
        reporterType: "OPERATOR",
        reportedAt: "2026.11.29 10:15",
      },
      {
        id: "r-007",
        reasonType: "FALSE_INFO",
        reporterType: "USER",
        reportedAt: "2026.11.28 15:20",
      },
      {
        id: "r-004",
        reasonType: "FALSE_INFO",
        reporterType: "USER",
        reportedAt: "2026.11.27 11:02",
      },
    ],
  },
  // ④ 게시글 · 노출 (기준 5 중 2번, "기타" 포함)
  {
    id: "rt-003",
    targetType: "POST",
    contentPreview: "사찰 체험 다녀온 사진 공유합니다",
    authorName: "최산사",
    postedAt: "2026.11.26",
    reportCount: 2,
    lastReportedAt: "2026.11.28 20:11",
    snapshot: {
      authorName: "최산사",
      title: "사찰 체험 다녀온 사진 공유합니다",
      body: "지난주에 다녀온 사진이에요. 같이 간 분들 얼굴과 연락처가 나온 사진도 함께 올립니다.",
    },
    reports: [
      // 기타 → 직접 입력 사유가 있음
      {
        id: "r-008",
        reasonType: "ETC",
        reasonDetail: "제 얼굴이 동의 없이 사진에 나와 있어요",
        reporterType: "USER",
        reportedAt: "2026.11.28 20:11",
      },
      { id: "r-005", reasonType: "PRIVACY", reporterType: "USER", reportedAt: "2026.11.27 19:40" },
    ],
  },
  // ⑤ 후기 · 노출 (기준 3 중 1번)
  {
    id: "rt-002",
    targetType: "REVIEW",
    contentPreview: "공양 시간이 너무 짧았어요",
    authorName: "정새벽",
    postedAt: "2026.11.24",
    reportCount: 1,
    lastReportedAt: "2026.11.26 08:55",
    snapshot: {
      authorName: "정새벽",
      title: "새벽 숲 프로그램 후기",
      body: "공양 시간이 너무 짧았어요. 그래도 새벽 숲길은 좋았습니다.",
    },
    reports: [
      {
        id: "r-003",
        reasonType: "ETC",
        reasonDetail: "후기와 관계없는 내용",
        reporterType: "USER",
        reportedAt: "2026.11.26 08:55",
      },
    ],
  },
  // ⑥ 댓글 · 자동 숨김
  {
    id: "rt-001",
    targetType: "COMMENT",
    contentPreview: "(선정적인 내용으로 숨김된 댓글)",
    authorName: "한노을",
    postedAt: "2026.11.23",
    reportCount: 3,
    hiddenAt: "2026.11.25 23:30",
    hiddenThreshold: 3,
    lastReportedAt: "2026.11.25 23:30",
    snapshot: {
      authorName: "한노을",
      body: "(선정적인 표현이 들어간 댓글 — 예시라 내용 생략)",
    },
    reports: [
      { id: "r-002", reasonType: "OBSCENE", reporterType: "USER", reportedAt: "2026.11.25 23:30" },
      { id: "r-001", reasonType: "OBSCENE", reporterType: "USER", reportedAt: "2026.11.24 13:12" },
      { id: "r-000", reasonType: "OBSCENE", reporterType: "USER", reportedAt: "2026.11.24 09:01" },
    ],
  },
];
