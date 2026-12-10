/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-member.ts
 * 화면: 관리자 회원 관리 (/members) 에서 쓰는 "회원 한 명"의 데이터 모양
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 회원 한 명이 어떤 정보를 갖는지 "모양(타입)"만 정해 두는 파일입니다. (붕어빵 틀)
 * - 화면 코드는 없습니다. 실제 값은 API(member-api.ts)에서 옵니다.
 * - TypeScript가 이 모양을 보고, 칸 이름을 틀리거나 빠뜨리면 미리 빨간 줄로 알려 줍니다.
 *
 * [값의 출처 — 기준: DDL로 데이터, Figma로 배치]
 * - 계정 상태: DDL userAccounts.status (ACTIVE · INACTIVE · SUSPENDED · WITHDRAWN_PENDING · WITHDRAWN · PENDING_REGISTRATION · PENDING_APPROVAL)
 *   ★ 변경 (2026-12-10): 개발 서버 DDL 12-02 접수분에 PENDING_REGISTRATION 이 추가됨
 * - 가입 방식: DDL userAccounts.signupType (GENERAL · SOCIAL). 소셜이면 userSocialAccounts.provider (KAKAO · NAVER · GOOGLE)
 * - 화면 글자(정상, 카카오 등)는 아래 이름표로만 바꿉니다. 저장 값은 영어 코드입니다.
 * - 회원 유형 "일반 / 사찰"은 userAccounts 에 칸이 없습니다. 일반 회원과 운영자(operatorAccounts)는 다른 표입니다.
 *   한 목록에 섞을지는 팀 확인이라 이 칸은 Figma 글자 그대로 둡니다.
 * ─────────────────────────────────────────────────────────────
 */

/** 회원 유형. Figma 글자. userAccounts 에 없는 칸이라 팀 확인 전까지 한글 그대로 */
export type AdminMemberType = "일반" | "사찰";

/** 최초 가입 방식. DDL userAccounts.signupType */
export type AdminMemberSignupType = "GENERAL" | "SOCIAL";

/** 소셜 제공자. DDL userSocialAccounts.provider. 일반 가입이면 없음 */
export type AdminMemberSocialProvider = "KAKAO" | "NAVER" | "GOOGLE";

/** 계정 상태. DDL userAccounts.status */
export type AdminMemberStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "SUSPENDED"
  | "WITHDRAWN_PENDING"
  | "WITHDRAWN"
  | "PENDING_REGISTRATION"
  | "PENDING_APPROVAL";

/** 계정 상태 코드 → 화면 글자 (Figma 배지) */
export const adminMemberStatusLabels: Record<AdminMemberStatus, string> = {
  ACTIVE: "정상",
  INACTIVE: "비활성",
  SUSPENDED: "이용 제한",
  PENDING_REGISTRATION: "가입 처리 중",
  PENDING_APPROVAL: "승인 대기",
  WITHDRAWN_PENDING: "탈퇴 대기",
  WITHDRAWN: "탈퇴",
};

/** 소셜 제공자 → 화면 글자 */
export const adminMemberSocialLabels: Record<AdminMemberSocialProvider, string> = {
  KAKAO: "카카오",
  NAVER: "네이버",
  GOOGLE: "구글",
};

/** 가입 방식 칸에 보일 글자. 일반 가입은 "일반", 소셜은 제공자 이름 */
export function adminMemberJoinLabel(member: {
  signupType: AdminMemberSignupType;
  socialProvider?: AdminMemberSocialProvider;
}): string {
  if (member.signupType === "GENERAL") {
    return "일반";
  }
  if (!member.socialProvider) {
    return "소셜";
  }
  return adminMemberSocialLabels[member.socialProvider];
}

/** 회원 목록 표의 한 줄(회원 한 명) */
export type AdminMember = {
  id: string;
  email: string;
  name: string;
  memberType: AdminMemberType;
  signupType: AdminMemberSignupType;
  socialProvider?: AdminMemberSocialProvider;
  joinedAt: string;
  status: AdminMemberStatus;
  lastLoginAt?: string;
  withdrawalRequestedAt?: string;
};