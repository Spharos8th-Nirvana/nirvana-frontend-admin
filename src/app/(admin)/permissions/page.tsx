/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/permissions/page.tsx
 * 화면: 관리자 권한 관리 (브라우저 주소 /permissions)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /permissions 에 들어왔을 때 보는 "권한 관리" 페이지입니다. (Figma "16. 권한 관리")
 * - "조립만" 합니다: 제목 + 묶음 부품(AdminPermissionsTemplate: 관리자 계정 표 + 관리자 추가 칸) + 아래 규칙 안내
 *
 * [Figma 에 있지만 만들지 않은 것] — DDL로 데이터, Figma로 배치 (03_AI_RULES.md 8-7)
 * - "역할 관리" 카드 (역할 코드 SUPER · OPS · CONTENT, 역할 이름, [수정], [+ 역할 추가])
 *   → DDL admins.role 은 ADMIN · SUPER_ADMIN 두 값뿐이고, 역할 코드 표가 없습니다.
 * - "역할별 접근 권한" 표 (메뉴 × 최고 관리자 · 운영 관리자 · 콘텐츠 관리자 체크, [저장])
 *   → 관리자 메뉴 권한을 저장하는 표가 없습니다.
 *     templeRolePermissions 는 사찰 운영자 권한, boardPermissions 는 게시판 읽기·쓰기라 이 화면이 아닙니다.
 * - "마지막 로그인" 칸 → admins 에 그 칸이 없습니다.
 * - 위쪽 "알림 · 관리자 · 로그아웃" 줄 → 이 페이지 범위 밖 (다른 관리자 화면과 같음)
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/permissions/page.tsx  →  /permissions
 * - 사이드바 "권한 관리" 메뉴 주소와 같습니다. 이 파일이 생기기 전에는 404 였습니다.
 *
 * [작동 순서]
 * 1) 사이드바 "권한 관리" → 루트 틀 → 관리자 틀(사이드바 강조) → 이 파일
 * 2) ★ 변경 (2026-12-14, #113): 서버가 확인한 역할(auth/admin-role.ts)이 최고 관리자면 관리자 계정 API 의 실제 목록을 넘김
 *    (예전: 임시 계정 3명. 최고 관리자가 아니거나 역할을 모르면 "접근할 수 없습니다")
 * 3) 탭 제목 "권한 관리 | NIRVANA"
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminPermissionsTemplate (templates), ★ 변경 (#113): getAdminAccounts (api/admin-account-api.ts) · getVerifiedAdminRole (auth/admin-role.ts)
 * - 이 파일을 부르는 것: Next.js (주소 /permissions)
 * - 본보기: src/app/(admin)/policies/page.tsx (#56)
 *
 * [Server Component]
 * - 'use client' 없음. 클릭 반응은 AdminPermissionsTemplate 안에서만.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
import { canManageAdminAccounts } from "@/features/admin/auth/page-access";
import { requireAdminSession } from "@/features/admin/auth/session";
import { AdminAccessDenied } from "@/features/admin/components/organisms/AdminAccessDenied";
// 계정 표 + 추가 칸 묶음 (유일한 Client Component)
import { AdminPermissionsTemplate } from "@/features/admin/components/templates/AdminPermissionsTemplate";
// ★ 변경 (2026-12-14, #113): 임시 계정 3명 대신 관리자 계정 API + 서버가 확인한 내 역할
import { getAdminAccounts } from "@/features/admin/api/admin-account-api";
import { getVerifiedAdminRole } from "@/features/admin/auth/admin-role";

// 탭 제목: "권한 관리 | NIRVANA"
export const metadata: Metadata = {
  title: "권한 관리",
};

// ★ 변경 (2026-12-07 — 화면 메모 정리): 개발 · 검토용 메모(DB 표 이름 · Figma · 팀 확인 · 임시 상태)를 화면에서 빼고,
//   관리자에게 필요한 안내만 짧게 남김. 뺀 메모는 아래 주석에 그대로 보관 (화면에는 안 보임)
// 아래 규칙 안내 (관리자용)
const ruleNotes = [
  "관리자 역할은 최고 관리자와 관리자 두 가지입니다.",
  "사찰 운영자 권한과 게시판 권한은 이 화면에서 관리하지 않습니다.",
  "비밀번호는 이 화면에서 받지 않습니다.",
  // ★ 변경 (#113): 실제 목록이 되면서 바뀌는 점 안내
  "관리자 목록은 서버의 실제 계정입니다. 역할 변경과 관리자 추가는 서버 기능이 생기면 열립니다.",
];
// [화면에서 뺀 개발 메모 — 보관]
// - 관리자 계정 = DB admins (이메일 · 이름 · 역할 ADMIN/SUPER_ADMIN · 상태 ACTIVE/INACTIVE/SUSPENDED · 생성 일시)
// - 역할 변경 · 추가는 아직 화면 안에서만 바뀌고 새로고침하면 처음 3명으로 (API 연결 전)
// - Figma 의 운영 관리자 · 콘텐츠 관리자 · SUPER/OPS/CONTENT · 메뉴별 권한 표 · 마지막 로그인 칸은 DB 에 없어 안 만듦 — 팀 확인 필요
// - 사찰 운영자 권한 = templeRolePermissions, 게시판 읽기 · 쓰기 = boardPermissions
// - admins.password 는 해시. 계정을 실제로 만드는 방법은 API 가 정해진 뒤에 연결

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page
export default async function AdminPermissionsPage() {
  await requireAdminSession();
  // ★ 변경 (#113): 관리자 계정 API 로 확인한 역할이 최고 관리자일 때만 (모르면 막음)
  if (!canManageAdminAccounts(await getVerifiedAdminRole())) return <AdminAccessDenied />;
  // 역할 확인에 쓴 목록과 같은 결과 (cache — API 는 한 번만). 여기까지 왔으면 목록을 받은 상태
  const accountsResult = await getAdminAccounts();
  if (accountsResult.kind !== "ok") return <AdminAccessDenied />;

  return (
    // 본문: 여백 32px, 위에서 아래로(사이 24px) — 다른 관리자 화면과 같음
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (Figma 글자 "권한 관리") */}
      <h1 className="text-display-30 font-bold text-ink">권한 관리</h1>

      {/* 계정 표 + 추가 칸 (역할 변경·추가는 화면 안에서만) */}
      {/* ★ 변경 (#113): 실제 관리자 목록 · 역할 변경과 추가는 잠금 */}
      <AdminPermissionsTemplate accounts={accountsResult.data} serverConnected />

      {/* 규칙 안내 (Figma 메모 + 만들지 않은 칸) */}
      <ul className="flex flex-col gap-1 text-label-12 text-muted">
        {ruleNotes.map((note) => (
          <li key={note}>· {note}</li>
        ))}
      </ul>
    </main>
  );
}
