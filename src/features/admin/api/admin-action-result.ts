/**
 * Server Action 이 클라이언트로 돌려 주는 공통 결과 모양
 */
import type { AdminApiResult } from "./admin-api";

export type AdminActionResult<T = void> =
  | { ok: true; data?: T }
  | {
      ok: false;
      reason: "unauthorized" | "forbidden" | "unavailable" | "validation";
      message: string;
    };

export function fromApiResult<T>(
  result: AdminApiResult<T>,
  failMessage: string,
): AdminActionResult<T> {
  if (result.kind === "ok") return { ok: true, data: result.data };
  if (result.kind === "unauthorized") {
    return {
      ok: false,
      reason: "unauthorized",
      message: "로그인이 만료되었습니다. 다시 로그인해 주세요.",
    };
  }
  if (result.kind === "forbidden") {
    return { ok: false, reason: "forbidden", message: "이 계정에는 권한이 없습니다." };
  }
  return { ok: false, reason: "unavailable", message: failMessage };
}
