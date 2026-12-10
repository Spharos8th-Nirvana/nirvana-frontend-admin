/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/utils/admin-member-search.ts
 * 화면: 관리자 회원 관리 (/members) 검색줄 → 회원 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 주소 뒤에 붙은 검색 조건(예: /members?status=ACTIVE&join=KAKAO)을 읽고,
 *   그 조건에 맞는 회원만 골라내는 "도우미 함수" 2개를 모아 둔 파일입니다.
 *   ① parseAdminMemberSearch: 주소의 글자 → 검색 조건 (모르는 값은 버림)
 *   ② filterAdminMembers: 검색 조건 → 맞는 회원만 남김
 * - 화면(JSX)은 없습니다. 그래서 page.tsx(서버)에서도 그대로 부를 수 있습니다.
 *
 * [왜 주소에 조건을 붙이나]
 * - [검색]을 누르면 브라우저가 주소를 /members?keyword=...&status=... 로 바꿉니다.
 *   새로고침해도 조건이 남고, 주소를 복사해 남에게 보내도 같은 결과가 나옵니다.
 * - 나중에 회원 목록 API 가 생기면, 이 조건을 그대로 API 에 넘기고 filterAdminMembers 만 빼면 됩니다.
 *
 * [값의 출처]
 * - 계정 상태 5가지: DDL userAccounts.status (types/admin-member.ts 와 같음)
 * - 가입 방식: DDL userAccounts.signupType(GENERAL) + userSocialAccounts.provider(KAKAO·NAVER·GOOGLE)
 * - 회원 유형(일반/사찰): DDL 에 없음 — 임시 (Issue #17 팀 확인 중)
 *
 * [작동 순서]
 * 1) page.tsx 가 주소의 검색 조건(searchParams)을 parseAdminMemberSearch 에 넘김
 * 2) 정리된 조건으로 filterAdminMembers(임시 회원 목록, 조건) → 맞는 회원만
 * 3) 걸러진 목록은 표로, 조건은 검색줄(칸에 다시 채워 넣기)로
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminMember 타입, 상태 코드 (types/admin-member.ts)
 * - 이 파일을 쓰는 곳: src/app/(admin)/members/page.tsx, molecules/AdminMemberSearchBar.tsx
 *
 * [Server / Client]
 * - 'use client' 없음. 함수만 있어서 서버·브라우저 어디서나 쓸 수 있습니다.
 * ─────────────────────────────────────────────────────────────
 */

// 회원 한 명의 모양과 계정 상태 코드 (모양만 쓰므로 import type)
import type { AdminMember, AdminMemberStatus } from "@/features/admin/types/admin-member";

// 가입 방식 선택지 코드: 일반 가입 1가지 + 소셜 3가지 (검색줄 ▼ 와 같은 값)
export const adminMemberJoinMethods = ["GENERAL", "KAKAO", "NAVER", "GOOGLE"] as const;
export type AdminMemberJoinMethod = (typeof adminMemberJoinMethods)[number];

// 계정 상태 코드 6가지 (DDL userAccounts.status 순서)
// ★ 변경 (2026-12-10): PENDING_REGISTRATION 추가 — 주소에 ?status=PENDING_REGISTRATION 이 와도 버리지 않게
const memberStatuses: AdminMemberStatus[] = [
  "ACTIVE",
  "INACTIVE",
  "SUSPENDED",
  "WITHDRAWN_PENDING",
  "WITHDRAWN",
  "PENDING_REGISTRATION",
];

// 회원 유형 2가지 (임시 — DDL 에 없음)
const memberTypes = ["일반", "사찰"] as const;

/** 정리된 검색 조건. 빈 글자("")는 "전체"(그 조건 안 씀) */
export type AdminMemberSearch = {
  /** 검색어 — 이메일·이름 안에 들어 있으면 맞음 (대소문자 무시) */
  keyword: string;
  /** 계정 상태 코드 또는 "" */
  status: AdminMemberStatus | "";
  /** 회원 유형 "일반"/"사찰" 또는 "" */
  memberType: (typeof memberTypes)[number] | "";
  /** 가입 방식 코드 또는 "" */
  join: AdminMemberJoinMethod | "";
};

// 주소에서 온 값 하나: 글자 / 같은 이름이 여러 번이면 배열 / 없으면 undefined
type RawParam = string | string[] | undefined;

// 주소 값 → 글자 하나 (배열이면 첫 번째, 없으면 "")
function firstValue(value: RawParam): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

// 허락된 값 목록에 있을 때만 그 값을, 아니면 "" (주소를 손으로 바꿔 넣은 이상한 값은 "전체"로)
function pick<T extends string>(value: string, allowed: readonly T[]): T | "" {
  return (allowed as readonly string[]).includes(value) ? (value as T) : "";
}

/** ① 주소의 검색 조건 → 정리된 검색 조건 */
export function parseAdminMemberSearch(raw: Record<string, RawParam>): AdminMemberSearch {
  return {
    // 검색어는 너무 길면 100자에서 자름 (주소에 긴 글자를 넣어도 화면이 깨지지 않게)
    keyword: firstValue(raw.keyword).slice(0, 100),
    status: pick(firstValue(raw.status), memberStatuses),
    memberType: pick(firstValue(raw.type), memberTypes),
    join: pick(firstValue(raw.join), adminMemberJoinMethods),
  };
}

/** ② 검색 조건에 맞는 회원만 남김 (빈 조건은 건너뜀) */
export function filterAdminMembers(members: AdminMember[], search: AdminMemberSearch) {
  // 검색어는 소문자로 맞춰 비교 (Kim@… 도 kim 으로 찾게)
  const keyword = search.keyword.toLowerCase();
  return members.filter((member) => {
    if (search.status !== "" && member.status !== search.status) return false;
    if (search.memberType !== "" && member.memberType !== search.memberType) return false;
    if (search.join !== "") {
      // 일반 가입: signupType 이 GENERAL / 소셜: 그 제공자(KAKAO 등)
      const join = member.signupType === "GENERAL" ? "GENERAL" : member.socialProvider;
      if (join !== search.join) return false;
    }
    if (keyword !== "") {
      const text = `${member.email} ${member.name}`.toLowerCase();
      if (!text.includes(keyword)) return false;
    }
    return true;
  });
}
