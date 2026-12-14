/**
 * 운영자 증빙 서류 S3 보기 주소 서명 (서버에서만 실행) — #115
 *
 * - 증빙은 공개 주소가 없어서, 관리자 서버가 storageKey 로 5분짜리 S3 보기 주소를 만듭니다.
 * - documents/{파일 UUID}.pdf|jpg|png 모양만 서명합니다. (Auth · Media 의 증빙 저장 규칙)
 * - AWS 키와 서명 주소는 화면 HTML 에 넣지 않습니다. [열기]를 누를 때마다 보기 경로에서 새로 만듭니다.
 * - 환경변수: MEDIA_S3_BUCKET, MEDIA_S3_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY
 *   (지역은 Vercel 이 함수 실행 지역으로 채우는 AWS_REGION 대신 MEDIA_S3_REGION 을 읽음 — 운영자 화면과 같은 방식)
 */
import "server-only";

import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const DOCUMENT_KEY_PATTERN =
  /^documents\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(?:pdf|jpg|png)$/i;
const VIEW_URL_SECONDS = 300;

type DocumentS3Config = { bucket: string; client: S3Client };

let cachedConfig: DocumentS3Config | null | undefined;

// 설정이 하나라도 없으면 null (화면은 "서류를 열 수 없습니다" 안내)
// ★ 변경 (#117): 공지 사진 업로드(api/s3-media-upload.ts)도 같은 버킷 설정을 쓰므로 export
export function getDocumentS3Config(): DocumentS3Config | null {
  if (cachedConfig !== undefined) return cachedConfig;

  const bucket = process.env.MEDIA_S3_BUCKET;
  const region = process.env.MEDIA_S3_REGION;
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
  cachedConfig =
    bucket && region && accessKeyId && secretAccessKey
      ? {
          bucket,
          client: new S3Client({ region, credentials: { accessKeyId, secretAccessKey } }),
        }
      : null;
  return cachedConfig;
}

export function isDocumentStorageKey(storageKey: string) {
  return DOCUMENT_KEY_PATTERN.test(storageKey);
}

// 새 탭에서 바로 보이도록 inline, 저장할 때 원래 파일명이 쓰이도록 filename* 을 붙임
function contentDisposition(fileName: string) {
  return `inline; filename*=UTF-8''${encodeURIComponent(fileName)}`;
}

export async function createDocumentViewUrl(
  storageKey: string,
  fileName: string,
  mimeType: string,
): Promise<string | null> {
  if (!isDocumentStorageKey(storageKey)) return null;
  const config = getDocumentS3Config();
  if (!config) return null;

  try {
    return await getSignedUrl(
      config.client,
      new GetObjectCommand({
        Bucket: config.bucket,
        Key: storageKey,
        ResponseContentType: mimeType,
        ResponseContentDisposition: contentDisposition(fileName),
      }),
      { expiresIn: VIEW_URL_SECONDS },
    );
  } catch {
    return null;
  }
}
