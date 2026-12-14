/**
 * 공지 사진을 S3 media/ 에 올리고 media 서비스에 등록 (서버에서만 실행) — #117
 *
 * [왜 서버를 거치나]
 * - 사용자 사이트는 브라우저가 S3에 바로 올리지만, S3 CORS가 관리자 주소를 허용하지 않아 관리자 화면에서는 막힙니다.
 * - 그래서 관리자 서버가 파일을 받아 S3에 올립니다. (Vercel 함수 요청 크기 4.5MB 제한 → 사진 1장 4MB까지)
 *
 * [작동 순서]
 * 1) 파일 앞부분으로 진짜 JPG·PNG·WEBP 인지 확인 (확장자·브라우저가 알려 준 형식만 믿지 않음)
 * 2) media/{새 UUID}.{확장자} 로 S3에 올림 (사용자 사이트와 같은 저장 규칙)
 * 3) POST /api/v1/media 로 등록 → mediaUuid · mediaUrl(CDN 주소) 를 돌려줌
 *    community 는 본문 img 가 이 CDN 주소일 때만 남깁니다.
 */
import "server-only";

import { PutObjectCommand } from "@aws-sdk/client-s3";
import { adminApiPost, type AdminApiResult } from "./admin-api";
import { getDocumentS3Config } from "./s3-document-url";

/** 사진 1장 최대 크기 (Vercel 요청 크기 제한 안쪽) */
export const NOTICE_IMAGE_MAX_BYTES = 4 * 1024 * 1024;

type ImageType = { mimeType: "image/jpeg" | "image/png" | "image/webp"; extension: string };

// 파일 첫 바이트로 형식 확인
function detectImageType(bytes: Uint8Array): ImageType | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mimeType: "image/jpeg", extension: "jpg" };
  }
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a
  ) {
    return { mimeType: "image/png", extension: "png" };
  }
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.slice(start, end));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") {
    return { mimeType: "image/webp", extension: "webp" };
  }
  return null;
}

export type UploadedNoticeImage = { mediaUuid: string; mediaUrl: string };

export type NoticeImageUploadResult =
  | { kind: "ok"; data: UploadedNoticeImage }
  | { kind: "invalid"; message: string }
  | Exclude<AdminApiResult<never>, { kind: "ok" }>;

const UUID_PATTERN = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function uploadNoticeImage(file: File): Promise<NoticeImageUploadResult> {
  if (file.size <= 0 || file.size > NOTICE_IMAGE_MAX_BYTES) {
    return { kind: "invalid", message: "사진은 1장에 4MB까지 올릴 수 있습니다." };
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = detectImageType(bytes);
  if (!type) return { kind: "invalid", message: "JPG, PNG, WEBP 사진만 올릴 수 있습니다." };

  const config = getDocumentS3Config();
  if (!config) return { kind: "unavailable" };

  const storageKey = `media/${crypto.randomUUID()}.${type.extension}`;
  try {
    await config.client.send(
      new PutObjectCommand({
        Bucket: config.bucket,
        Key: storageKey,
        Body: bytes,
        ContentType: type.mimeType,
        ContentLength: bytes.length,
      }),
    );
  } catch {
    return { kind: "unavailable" };
  }

  const originalFileName = (file.name || `notice-image.${type.extension}`).slice(0, 255);
  const registered = await adminApiPost("/api/v1/media", {
    files: [{ originalFileName, mimeType: type.mimeType, fileSize: bytes.length, storageKey }],
  });
  if (registered.kind !== "ok") return registered;

  const first = Array.isArray(registered.data) ? (registered.data[0] as unknown) : null;
  const { mediaUuid, mediaUrl } = (first ?? {}) as Record<string, unknown>;
  if (
    typeof mediaUuid !== "string" ||
    !UUID_PATTERN.test(mediaUuid) ||
    typeof mediaUrl !== "string" ||
    !/^https?:\/\//.test(mediaUrl)
  ) {
    return { kind: "unavailable" };
  }
  return { kind: "ok", data: { mediaUuid, mediaUrl } };
}
