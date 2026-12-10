/**
 * 관리자 API 목록 조회 실패 시 화면에 보여 줄 한 줄 안내 (PR #65 · #24 패턴 공통화)
 */
import type { AdminApiResult } from "./admin-api";

export function adminApiFallbackNotice<T>(
  result: AdminApiResult<T>,
  resourceLabel: string,
): string | null {
  if (result.kind === "ok") return null;
  if (result.kind === "unauthorized") {
    return `로그인이 만료되어 서버 ${resourceLabel} 목록을 불러오지 못했습니다. 다시 로그인해 주세요. 아래는 임시 목록입니다.`;
  }
  if (result.kind === "forbidden") {
    return `이 계정에는 ${resourceLabel} 목록을 조회할 권한이 없어 서버에서 불러오지 못했습니다. 아래는 임시 목록입니다.`;
  }
  return `서버 ${resourceLabel} 목록을 불러오지 못했습니다. 아래는 임시 목록입니다.`;
}
