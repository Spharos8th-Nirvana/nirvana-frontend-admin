/** 관리자 계정 관리 화면은 서버가 확인한 최고 관리자 역할이 필요합니다. */
import type { AdminRole } from "@/features/admin/types/admin-permission";

export const ADMIN_PERMISSIONS_PATH = "/permissions";
export const ADMIN_ACCESS_DENIED_PATH = "/access-denied";

// ★ 변경 (2026-12-14, #113): verifiedRole = auth/admin-role.ts 가 관리자 계정 API 로 확인한 역할 (모르면 null → 막음)
//   예전: 로그인 응답이 관리자 유형까지만 알려 줘서 확인된 역할이 없었고, 그래서 항상 막혀 있었음
export function canManageAdminAccounts(verifiedRole: AdminRole | null = null) {
  return verifiedRole === "SUPER_ADMIN";
}

export function isAdminPermissionsPath(pathname: string) {
  return pathname === ADMIN_PERMISSIONS_PATH || pathname.startsWith(`${ADMIN_PERMISSIONS_PATH}/`);
}
