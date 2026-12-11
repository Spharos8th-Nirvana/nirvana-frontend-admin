/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-board.ts  (★ 새 파일 2026-12-11, #104)
 * 하는 일: 커뮤니티 "게시판 종류" 관리 화면이 쓰는 모양(타입)과 한글 이름표
 * ─────────────────────────────────────────────────────────────
 * - 값의 출처: Swagger community-service CreateBoardTypeRequest · UpdateBoardTypeRequest · BoardTypeResponse · Permission
 * - 화면 코드는 없습니다. api · actions · 폼이 함께 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// 기능 스위치 7개 → 화면 글자 (Swagger CreateBoardTypeRequest 의 boolean 칸, 모두 필수)
export const boardFeatureLabels = {
  allowComment: "댓글",
  allowLike: "좋아요",
  allowImage: "이미지",
  allowScheduledPublish: "예약 공개",
  useCategory: "카테고리",
  allowPin: "상단 고정",
  canSortOrder: "고정 순서 정렬",
} as const;

// 기능 스위치 이름 (위 이름표의 키) · 순서대로 꺼낸 목록 (폼 체크박스 · 서버 검사에 씀)
export type BoardFeature = keyof typeof boardFeatureLabels;
export const boardFeatures = Object.keys(boardFeatureLabels) as BoardFeature[];

// 바꿀 수 있는 설정 = 기능 스위치 7개 + 이름(50자) + 상단 고정 최대 개수(0~10) — Swagger UpdateBoardTypeRequest
export type BoardSettings = Record<BoardFeature, boolean> & {
  name: string;
  maxPinCount: number;
};

// 게시판 한 개 = 설정 + 코드 (코드는 등록 때만 정하고 그 뒤 못 바꿈) — Swagger BoardTypeResponse
export type AdminBoard = BoardSettings & { code: string };

// 권한 역할 4개 → 화면 글자 (Swagger Permission.role)
export const boardRoleLabels = {
  GUEST: "비회원",
  USER: "일반 회원",
  OPERATOR: "운영자",
  ADMIN: "관리자",
} as const;

export type BoardRole = keyof typeof boardRoleLabels;
// 역할 하나의 열람 · 작성 권한 (비회원 GUEST 는 작성 불가 — 백엔드 규칙)
export type BoardPermission = { role: BoardRole; canRead: boolean; canWrite: boolean };
