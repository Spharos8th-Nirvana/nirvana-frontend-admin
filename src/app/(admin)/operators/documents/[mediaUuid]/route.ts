/**
 * 운영자 증빙 서류 보기 경로 (브라우저 주소 /operators/documents/{mediaUuid}) — #115
 *
 * [작동 순서]
 * 1) 검토 칸의 [열기](새 탭)가 이 주소를 엽니다. 로그인하지 않았으면 proxy.ts 가 먼저 /login 으로 보냅니다.
 * 2) 관리자 토큰으로 파일 정보를 조회합니다. (media API 가 ADMIN 인지 다시 확인)
 * 3) storageKey 가 증빙 위치(documents/…)일 때만 5분짜리 S3 보기 주소를 만들어 그곳으로 보냅니다.
 * - 서명 주소는 화면에 남기지 않도록 캐시 · Referer 를 막습니다.
 */
import { NextResponse, type NextRequest } from "next/server";

import { getAdminMediaInfo } from "@/features/admin/api/admin-media-api";
import { createDocumentViewUrl } from "@/features/admin/api/s3-document-url";

const noStoreHeaders = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
};

function notice(message: string, status: number) {
  return new NextResponse(message, {
    status,
    headers: { ...noStoreHeaders, "Content-Type": "text/plain; charset=utf-8" },
  });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ mediaUuid: string }> },
) {
  const { mediaUuid } = await params;
  const info = await getAdminMediaInfo(mediaUuid);

  if (info.kind === "unauthorized") {
    return NextResponse.redirect(new URL("/login", request.url), { headers: noStoreHeaders });
  }
  if (info.kind === "forbidden") {
    return notice("이 계정에는 증빙 서류를 볼 권한이 없습니다.", 403);
  }
  if (info.kind !== "ok") {
    return info.httpStatus === 404 || info.httpStatus === 400
      ? notice("증빙 서류를 찾을 수 없습니다.", 404)
      : notice("증빙 서류 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.", 503);
  }

  const viewUrl = await createDocumentViewUrl(
    info.data.storageKey,
    info.data.originalFileName,
    info.data.mimeType,
  );
  if (!viewUrl) return notice("지금은 증빙 서류를 열 수 없습니다.", 503);

  return NextResponse.redirect(viewUrl, { status: 303, headers: noStoreHeaders });
}
