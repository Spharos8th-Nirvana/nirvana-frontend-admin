/**
 * 관리자 파일 정보 조회 (서버에서만 실행) — #115
 *
 * GET /api/v1/admin/media/{mediaUuid} (media MED-GET-02, ADMIN만 호출 가능)
 * - 파일 형식 · 원래 파일명 · 크기 · storageKey 를 받습니다.
 * - 운영자 증빙(FILE)은 공개 주소(mediaUrl)가 없어서, 관리자 서버가 storageKey 로 S3 보기 주소를 서명합니다.
 *   (서명: api/s3-document-url.ts, 보기 경로: app/(admin)/operators/documents/[mediaUuid]/route.ts)
 */
import "server-only";

import type { AdminApplicationDocument } from "../types/admin-operator-application";
import { adminApiGet, type AdminApiResult } from "./admin-api";

export type AdminMediaInfo = {
  mediaUuid: string;
  mimeType: string;
  originalFileName: string;
  fileSize: number;
  storageKey: string;
};

const UUID_PATTERN = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function isMediaUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

function toMediaInfo(data: unknown, requestedUuid: string): AdminMediaInfo | null {
  if (!data || typeof data !== "object") return null;
  const row = data as Record<string, unknown>;
  const { mediaUuid, mimeType, originalFileName, fileSize, storageKey } = row;
  if (
    typeof mediaUuid !== "string" ||
    mediaUuid.toLowerCase() !== requestedUuid.toLowerCase() ||
    typeof mimeType !== "string" ||
    typeof originalFileName !== "string" ||
    typeof fileSize !== "number" ||
    !Number.isSafeInteger(fileSize) ||
    typeof storageKey !== "string" ||
    !storageKey
  ) {
    return null;
  }
  return { mediaUuid, mimeType, originalFileName, fileSize, storageKey };
}

// UUID 모양이 아니면 서버에 보내지 않음. 받은 번호가 요청한 번호와 다르면 실패로 (다른 파일을 보여 주지 않게)
export async function getAdminMediaInfo(
  mediaUuid: string,
): Promise<AdminApiResult<AdminMediaInfo>> {
  if (!isMediaUuid(mediaUuid)) return { kind: "unavailable", httpStatus: 400 };
  const result = await adminApiGet(`/api/v1/admin/media/${encodeURIComponent(mediaUuid)}`);
  if (result.kind !== "ok") return result;
  const info = toMediaInfo(result.data, mediaUuid);
  return info ? { kind: "ok", data: info } : { kind: "unavailable" };
}

// ★ 검토 칸 서류 목록: 서류마다 파일 정보를 함께 조회. 실패한 서류는 이름 없이 번호만 (열기 경로가 다시 안내)
export async function getApplicationDocuments(
  fileUuids: readonly string[],
): Promise<AdminApplicationDocument[]> {
  const results = await Promise.all(fileUuids.map((uuid) => getAdminMediaInfo(uuid)));
  return fileUuids.map((mediaUuid, index) => {
    const result = results[index];
    return result?.kind === "ok"
      ? {
          mediaUuid,
          fileName: result.data.originalFileName,
          mimeType: result.data.mimeType,
          fileSize: result.data.fileSize,
        }
      : { mediaUuid, fileName: null, mimeType: null, fileSize: null };
  });
}
