/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/data/admin-members.ts
 * 화면: 관리자 회원 관리 (/members) 의 회원 목록 표와 이용 제한 칸에 보여 줄 "임시" 회원 데이터
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - API(백엔드 서버)가 아직 없어서, 화면을 먼저 만들기 위해 쓰는 가짜 회원 8명입니다. (붕어빵)
 * - 모양은 types/admin-member.ts 의 AdminMember 틀을 그대로 따릅니다.
 * - 이메일은 실제로 쓰이지 않는 예시 주소(example.com)이고, 이름도 지어낸 예시입니다. 실제 개인정보가 아닙니다.
 * - ★ 변경: 계정 상태 5가지(정상·비활성·이용 제한·탈퇴 대기·탈퇴)가 모두 보이도록 골고루 섞었습니다. (Issue #18)
 *
 * [나중에 바뀌는 점]
 * - 회원 API가 생기면 이 파일 대신 서버에서 받은 데이터를 씁니다. (팀 규칙: API 확정 전까지 data/ 의 임시 데이터)
 *
 * [작동 순서]
 * 1) 페이지(src/app/(admin)/members/page.tsx)가 이 adminMembers 배열을 가져옵니다.
 * 2) 페이지가 배열을 회원 표와 이용 제한 칸이 있는 화면 부품에 넘겨줍니다.
 * 3) 표 부품이 배열을 한 줄씩 꺼내(.map) 표의 줄로 그리고, 고른 회원은 오른쪽 칸에 보입니다.
 *
 * [Server Component]
 * - ★ 변경 (2026-12-01): 규칙 8-2 에 빠졌던 [Server/Client]를 채움. 코드 줄은 그대로.
 * - 'use client' 없음. 회원 페이지(서버)가 이 임시 목록을 읽어 화면 부품에 넘깁니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminMember 타입 (src/features/admin/types/admin-member.ts)
 * - 이 데이터를 쓰는 곳: 회원 관리 페이지 → 회원 표, 이용 제한 칸
 * - 이름 규칙: 팀 admin README 규칙 2 → data/admin-화면이름.ts (예: data/admin-programs.ts)
 * ─────────────────────────────────────────────────────────────
 */

// AdminMember 라는 "모양(타입)"만 가져옵니다. (실제 코드는 아니라서 import type 을 씁니다)
import type { AdminMember } from "@/features/admin/types/admin-member";

// adminMembers: 회원 여러 명을 담은 배열(목록)
// : AdminMember[] → "AdminMember 모양의 것들이 여러 개 들어 있는 목록"이라는 뜻입니다. ([] = 목록)
// 각 회원의 값이 틀(모양)과 다르면 TypeScript가 빨간 줄로 알려 줍니다.
// ★ 변경: 모든 회원에 lastLoginAt(마지막 로그인)을 추가했습니다. (틀에서 "꼭 있어야 하는 칸"이 되었기 때문)
export const adminMembers: AdminMember[] = [
  {
    id: "1",
    email: "user0001@example.com",
    name: "김하늘",
    memberType: "일반",
    signupType: "SOCIAL",
    socialProvider: "KAKAO",
    joinedAt: "2026.11.01",
    status: "ACTIVE",
    lastLoginAt: "2026.11.26",
  },
  {
    id: "2",
    email: "user0002@example.com",
    name: "이바다",
    memberType: "일반",
    signupType: "SOCIAL",
    socialProvider: "GOOGLE",
    joinedAt: "2026.11.03",
    status: "SUSPENDED",
    lastLoginAt: "2026.11.20",
  },
  {
    id: "3",
    email: "user0003@example.com",
    name: "박구름",
    memberType: "일반",
    signupType: "SOCIAL",
    socialProvider: "NAVER",
    joinedAt: "2026.11.05",
    status: "WITHDRAWN_PENDING",
    lastLoginAt: "2026.11.18",
    // ★ 변경: 탈퇴 대기인 회원만 탈퇴 요청일이 있습니다.
    withdrawalRequestedAt: "2026.11.24",
  },
  {
    id: "4",
    email: "temple0001@example.com",
    name: "최산사",
    memberType: "사찰",
    signupType: "GENERAL",
    joinedAt: "2026.11.07",
    status: "ACTIVE",
    lastLoginAt: "2026.11.25",
  },
  {
    id: "5",
    email: "user0005@example.com",
    name: "정새벽",
    memberType: "일반",
    signupType: "SOCIAL",
    socialProvider: "KAKAO",
    joinedAt: "2026.11.10",
    status: "INACTIVE",
    lastLoginAt: "2026.11.12",
  },
  {
    id: "6",
    email: "user0006@example.com",
    name: "한노을",
    memberType: "일반",
    signupType: "GENERAL",
    joinedAt: "2026.11.12",
    status: "ACTIVE",
    lastLoginAt: "2026.11.26",
  },
  {
    id: "7",
    email: "temple0002@example.com",
    name: "윤고요",
    memberType: "사찰",
    signupType: "GENERAL",
    joinedAt: "2026.11.15",
    status: "SUSPENDED",
    lastLoginAt: "2026.11.21",
  },
  {
    id: "8",
    email: "user0008@example.com",
    name: "서달빛",
    memberType: "일반",
    signupType: "SOCIAL",
    socialProvider: "GOOGLE",
    joinedAt: "2026.11.20",
    status: "WITHDRAWN",
    lastLoginAt: "2026.11.22",
  },
];
