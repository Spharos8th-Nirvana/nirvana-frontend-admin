/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-member.ts
 * 화면: 관리자 회원 관리 (/members) 에서 쓰는 "회원 한 명"의 데이터 모양
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 회원 한 명이 어떤 정보를 갖는지 "모양(타입)"만 정해 두는 파일입니다. (붕어빵 틀)
 * - 화면 코드는 없습니다. 실제 값은 data/admin-members.ts(임시 데이터)에 있습니다.
 * - TypeScript가 이 모양을 보고, 칸 이름을 틀리거나 빠뜨리면 미리 빨간 줄로 알려 줍니다.
 *
 * [값의 출처 — 기준: DDL로 데이터, Figma로 배치]
 * - 계정 상태: DDL userAccounts.status (ACTIVE · INACTIVE · SUSPENDED · WITHDRAWN_PENDING · WITHDRAWN · PENDING_REGISTRATION)
 *   ★ 변경 (2026-12-10): 개발 서버 DDL 12-02 접수분에 PENDING_REGISTRATION 이 추가됨
 *   (가입 접수 뒤 member 프로필 생성(ProfileCreated) 을 기다리는 잠깐의 상태, 받으면 ACTIVE)
 * - 가입 방식: DDL userAccounts.signupType (GENERAL · SOCIAL). 소셜이면 userSocialAccounts.provider (KAKAO · NAVER · GOOGLE)
 * - 화면 글자(정상, 카카오 등)는 아래 이름표로만 바꿉니다. 저장 값은 영어 코드입니다.
 * - 회원 유형 "일반 / 사찰"은 userAccounts 에 칸이 없습니다. 일반 회원과 운영자(operatorAccounts)는 다른 표입니다.
 *   한 목록에 섞을지는 팀 확인이라 이 칸은 Figma 글자 그대로 둡니다.
 *
 * [작동 순서]
 * - ★ 변경 (2026-12-01): 규칙 8-2 에 빠졌던 [작동 순서]를 채움. 코드 줄은 그대로.
 * 1) 이 파일이 회원 한 명의 칸 이름과 이름표(상태, 가입 방식)만 정합니다.
 * 2) data/admin-members.ts 가 그 모양으로 임시 회원을 채웁니다.
 * 3) 회원 표와 이용 제한 칸이 그 칸을 읽어 화면에 그립니다.
 *
 * [Server / Client]
 * - ★ 변경 (2026-12-01): 규칙 8-2 에 빠졌던 [Server/Client]를 채움. 코드 줄은 그대로.
 * - 'use client' 없음. 화면을 그리지 않는 타입 파일이라 서버·클라이언트 어디서 가져다 쓰든 됩니다.
 *
 * [연결점]
 * - 이 모양을 쓰는 곳:
 *     src/features/admin/data/admin-members.ts (임시 데이터)
 *     src/features/admin/components/organisms/AdminMemberTable.tsx (회원 표)
 *     src/features/admin/components/organisms/AdminMemberRestrictionPanel.tsx (이용 제한 칸) — Issue #18
 * - 본보기로 삼은 팀 코드: src/features/booking/types/booking.ts (type + 줄마다 설명 방식)
 * ─────────────────────────────────────────────────────────────
 */

/** 회원 유형. Figma 글자. userAccounts 에 없는 칸이라 팀 확인 전까지 한글 그대로 */
export type AdminMemberType = "일반" | "사찰";

/** 최초 가입 방식. DDL userAccounts.signupType */
export type AdminMemberSignupType = "GENERAL" | "SOCIAL";

/** 소셜 제공자. DDL userSocialAccounts.provider. 일반 가입이면 없음 */
export type AdminMemberSocialProvider = "KAKAO" | "NAVER" | "GOOGLE";

/** 계정 상태. DDL userAccounts.status */
// ★ 변경 (2026-12-10): PENDING_REGISTRATION(가입 처리 중) 추가 — DDL 12-02 변경과 맞춤
export type AdminMemberStatus =
  "ACTIVE" | "INACTIVE" | "SUSPENDED" | "WITHDRAWN_PENDING" | "WITHDRAWN" | "PENDING_REGISTRATION";

/** 계정 상태 코드 → 화면 글자 (Figma 배지) */
export const adminMemberStatusLabels: Record<AdminMemberStatus, string> = {
  ACTIVE: "정상",
  INACTIVE: "비활성",
  SUSPENDED: "이용 제한",
  WITHDRAWN_PENDING: "탈퇴 대기",
  WITHDRAWN: "탈퇴",
  // ★ 변경 (2026-12-10): Figma 에 없는 상태라 뜻 그대로 적음 (가입 접수 → 프로필 생성 대기)
  PENDING_REGISTRATION: "가입 처리 중",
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
// export: 다른 파일에서 import 해서 쓸 수 있게 내보냅니다.
// type 이름 = { 칸이름: 값의 종류; ... } 모양으로 정합니다.
export type AdminMember = {
  /** 회원을 서로 구분하는 번호. 표의 key 로 씁니다. (DB 기본키 이름은 DDL 확인 필요) */
  id: string;
  /** 이메일. 표 1번째 칸 */
  email: string;
  /** 이름. 표 2번째 칸 */
  name: string;
  /** 회원 유형. 표 3번째 칸. userAccounts 에 없는 칸 (팀 확인) */
  memberType: AdminMemberType;
  /** 최초 가입 방식. DDL userAccounts.signupType */
  signupType: AdminMemberSignupType;
  /** 소셜 제공자. SOCIAL 일 때만. DDL userSocialAccounts.provider */
  socialProvider?: AdminMemberSocialProvider;
  /** 가입일. 표 5번째 칸. "2026.11.01" 처럼 화면에 보일 글자 그대로 (임시) */
  joinedAt: string;
  /** 계정 상태. 표 6번째 칸 (위 AdminMemberStatus 중 하나) */
  status: AdminMemberStatus;
  /** ★ 변경: 마지막 로그인 날짜. 오른쪽 "이용 제한 / 해제" 칸의 대상 회원 정보에 보입니다. (임시) */
  lastLoginAt: string;
  /**
   * ★ 변경: 탈퇴 요청일. 계정 상태가 "탈퇴 대기"일 때만 있는 값입니다. (임시)
   * 이름 뒤의 ? 는 "있을 수도, 없을 수도 있는 칸"이라는 뜻입니다. (다른 상태의 회원은 이 칸을 비워 둠)
   */
  withdrawalRequestedAt?: string;
};
