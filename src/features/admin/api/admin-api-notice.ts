/**
 * 관리자 API 목록 조회 실패 시 화면에 보여 줄 한 줄 안내 (PR #65 · #24 패턴 공통화)
 */
// ★ 변경 (#89): 401 · 403 문장은 Server Action 결과와 같은 문장을 쓰려고 가져옴
import { fromApiResult } from "./admin-action-result";
import type { AdminApiResult } from "./admin-api";

// ★ 변경 (2026-12-11, #89): 상세 조회 실패 안내 (목록용 adminApiFallbackNotice 와 달리 "임시 목록" 문장 없음)
//   - 404 → "<이름> 항목을 찾을 수 없습니다." / 그 밖 → "<이름> 정보를 불러오지 못했습니다."
//   - 401 · 403 → fromApiResult 와 같은 문장 (로그인 만료 · 권한 없음) / 성공이면 null
export function adminApiDetailNotice<T>(result: AdminApiResult<T>, resourceLabel: string) {
  const failMessage =
    result.kind === "unavailable" && result.httpStatus === 404
      ? `${resourceLabel} 항목을 찾을 수 없습니다.`
      : `${resourceLabel} 정보를 불러오지 못했습니다.`;
  const actionResult = fromApiResult(result, failMessage);
  return actionResult.ok ? null : actionResult.message;
}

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
