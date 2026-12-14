/**
 * 공지 사진 올리기 (POST /notices/images) — #117
 *
 * - 공지 작성·수정 화면이 사진을 고르면 1장씩 여기로 보냅니다. (multipart 의 file 칸 하나)
 * - 관리자 로그인과 같은 사이트에서 보낸 요청인지 확인한 뒤 S3 에 올리고 media 서비스에 등록합니다.
 * - 응답: 200 { mediaUuid, mediaUrl } / 400·401·403·413·503 { message }
 * - 실제 일은 features/admin/api/s3-media-upload.ts 가 합니다.
 */
import { NextResponse } from "next/server";
import { getAdminSession } from "@/features/admin/auth/session";
import { NOTICE_IMAGE_MAX_BYTES, uploadNoticeImage } from "@/features/admin/api/s3-media-upload";

const noStore = { "Cache-Control": "private, no-store" };

const fail = (status: number, message: string) =>
  NextResponse.json({ message }, { status, headers: noStore });

// 다른 사이트에서 관리자 쿠키를 실어 보내는 요청을 막음 (Origin 의 호스트 = 이 사이트 호스트)
function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "허용되지 않은 요청입니다.");
  if (!(await getAdminSession()))
    return fail(401, "로그인이 만료되었습니다. 다시 로그인해 주세요.");

  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > NOTICE_IMAGE_MAX_BYTES + 64 * 1024) {
    return fail(413, "사진은 1장에 4MB까지 올릴 수 있습니다.");
  }

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return fail(400, "사진을 받지 못했습니다. 다시 시도해 주세요.");
  }
  if (!(file instanceof File)) return fail(400, "사진을 받지 못했습니다. 다시 시도해 주세요.");

  const result = await uploadNoticeImage(file);
  if (result.kind === "ok") return NextResponse.json(result.data, { headers: noStore });
  if (result.kind === "invalid") return fail(400, result.message);
  if (result.kind === "unauthorized") {
    return fail(401, "로그인이 만료되었습니다. 다시 로그인해 주세요.");
  }
  if (result.kind === "forbidden") return fail(403, "이 계정에는 권한이 없습니다.");
  return fail(503, "지금은 사진을 올릴 수 없습니다. 잠시 후 다시 시도해 주세요.");
}
