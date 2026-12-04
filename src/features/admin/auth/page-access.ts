/** 관리자 계정 관리 화면은 서버가 확인한 최고 관리자 역할이 필요합니다. */
import type { AdminRole } from "@/features/admin/types/admin-permission";

export const ADMIN_PERMISSIONS_PATH = "/permissions";
export const ADMIN_ACCESS_DENIED_PATH = "/access-denied";

export function canManageAdminAccounts(verifiedRole: AdminRole | null = null) {
  // 로그인 응답은 관리자 유형까지만 확인하므로 현재는 검증된 세부 역할이 없습니다.
  return verifiedRole === "SUPER_ADMIN";
}

export function isAdminPermissionsPath(pathname: string) {
  return pathname === ADMIN_PERMISSIONS_PATH || pathname.startsWith(`${ADMIN_PERMISSIONS_PATH}/`);
}
