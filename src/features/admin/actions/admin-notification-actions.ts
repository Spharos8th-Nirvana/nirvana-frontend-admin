"use server";

import { revalidatePath } from "next/cache";
import { fromApiResult, type AdminActionResult } from "../api/admin-action-result";
// ★ 변경 (2026-12-11, #102): 상세 조회 실패 안내 (#89 공용)
import { adminApiDetailNotice } from "../api/admin-api-notice";
import {
  createAdminNotificationTemplate,
  getAdminNotificationDelivery,
  patchAdminNotificationTemplateActive,
  resendAdminNotificationDelivery,
  sendAdminManualEmail,
  updateAdminNotificationTemplate,
} from "../api/admin-notification-api";
import {
  adminManualEmailLimits,
  // ★ 변경 (PR #103 리뷰): 수동 이메일 결과를 모를 때 안내 문장 ("use server" 파일은 함수만 내보낼 수 있어 types 에 둠)
  adminManualEmailUnknownMessage,
  type AdminNotificationFormValues,
  type AdminNotificationTemplate,
} from "../types/admin-notification";
// ★ 변경 (#102): 새 Action 3개는 서버 호출 전에 로그인을 먼저 확인 (팀 규칙: Server Action 에서 인증 검증)
import { getAdminSession } from "../auth/session";

// 로그인이 없을 때 돌려줄 안내 (fromApiResult 와 같은 문장)
const LOGIN_EXPIRED = "로그인이 만료되었습니다. 다시 로그인해 주세요.";

// ★ 변경 (2026-12-11, #102): 발송 상세 불러오기 — 표의 [상세] 가 부름
//   성공 → { ok: true, data: 상세 }, 실패 → { ok: false, message } (404 → "알림 발송 상세 항목을 찾을 수 없습니다.")
export async function loadNotificationDeliveryAction(deliveryUuid: string) {
  if (!(await getAdminSession())) return { ok: false as const, message: LOGIN_EXPIRED };
  const result = await getAdminNotificationDelivery(deliveryUuid);
  return result.kind === "ok"
    ? { ok: true as const, data: result.data }
    : { ok: false as const, message: adminApiDetailNotice(result, "알림 발송 상세") };
}

const LIST_PATH = "/notifications";
const FAIL = "알림 템플릿을 저장하지 못했습니다.";

// ★ 변경 (2026-12-11, #102): 관리자 수동 이메일 — POST /api/v1/admin/notification-deliveries/manual-send
//   Swagger ManualSendRequest 와 같은 검사를 서버에서 한 번 더: 주소(이메일 모양 · 254자) · 제목(200자 · 줄바꿈 금지) · 본문(5,000자), 셋 다 필수
//   본문의 줄바꿈 \r\n 은 \n 으로 맞춤 (브라우저가 \r\n 으로 보내면 글자 수가 늘어나 5,000자 검사가 어긋나지 않게)
//   ★ 변경 (PR #103 리뷰): 결과를 모를 때(500 · 연결 끊김)는 메일이 이미 갔을 수 있고 이력이 없을 수도 있어 adminManualEmailUnknownMessage 안내 + 목록 새로 고침
export async function sendManualEmailAction(form: FormData): Promise<AdminActionResult> {
  if (!(await getAdminSession())) {
    return fromApiResult({ kind: "unauthorized" }, "이메일을 발송하지 못했습니다.");
  }
  const address = form.get("address");
  const subject = form.get("subject");
  const rawContent = form.get("content");
  const content = typeof rawContent === "string" ? rawContent.replace(/\r\n/g, "\n") : rawContent;
  if (
    typeof address !== "string" ||
    address.length > adminManualEmailLimits.address ||
    !/^[^\s@]+@[^\s@]+$/.test(address.trim())
  ) {
    return { ok: false, reason: "validation", message: "받는 이메일 주소를 확인해 주세요." };
  }
  if (
    typeof subject !== "string" ||
    !subject.trim() ||
    subject.length > adminManualEmailLimits.subject ||
    /[\r\n]/.test(subject)
  ) {
    return {
      ok: false,
      reason: "validation",
      message: "제목을 줄바꿈 없이 200자 이내로 입력해 주세요.",
    };
  }
  if (
    typeof content !== "string" ||
    !content.trim() ||
    content.length > adminManualEmailLimits.content
  ) {
    return { ok: false, reason: "validation", message: "본문을 5,000자 이내로 입력해 주세요." };
  }

  const result = await sendAdminManualEmail({
    address: address.trim(),
    subject: subject.trim(),
    content,
  });
  if (result.kind === "ok") {
    revalidatePath(LIST_PATH);
    return { ok: true };
  }
  const status = result.kind === "unavailable" ? result.httpStatus : undefined;
  if (status === 400) {
    return { ok: false, reason: "validation", message: "받는 이메일, 제목, 본문을 확인해 주세요." };
  }
  if (result.kind === "unavailable") revalidatePath(LIST_PATH);
  // 401 · 403 은 로그인 · 권한 안내, 그 밖(500 · 연결 끊김 등 결과를 모름)은 adminManualEmailUnknownMessage
  return fromApiResult<void>(result, adminManualEmailUnknownMessage);
}

// ★ 변경 (2026-12-11, #102): 앱 알림 발송 상태 재확인 — POST …/{deliveryUuid}/resend
//   ★ 변경 (PR #103 리뷰): 주소 이름은 resend 지만 다시 보내는 게 아님. 백엔드가 기존 앱 알림이 있는지 확인해
//   발송 이력을 SUCCESS 로 갱신함 → 화면 글자를 "발송 상태 재확인" 으로 맞춤 (함수 이름은 API 주소와 맞춰 그대로)
//   백엔드 DeliveryAdminCommandService.resend: 실패(FAILED) + 앱 알림 번호가 있는 건만, 이미 성공했으면 거절
//   409(상태가 바뀌어 재확인 불가) → 최신 상세를 다시 받아 함께 돌려줌 (화면이 바뀐 상태를 바로 보여 주게)
export async function resendNotificationDeliveryAction(deliveryUuid: string) {
  if (!(await getAdminSession())) return { ok: false as const, message: LOGIN_EXPIRED };
  const result = await resendAdminNotificationDelivery(deliveryUuid);
  if (result.kind === "ok") {
    revalidatePath(LIST_PATH);
    return { ok: true as const, data: result.data };
  }

  const status = result.kind === "unavailable" ? result.httpStatus : undefined;
  if (status === 409) {
    const latest = await getAdminNotificationDelivery(deliveryUuid);
    revalidatePath(LIST_PATH);
    return {
      ok: false as const,
      data: latest.kind === "ok" ? latest.data : undefined,
      message: "이 발송 건은 지금 발송 상태를 재확인할 수 없습니다. 최신 상태를 확인해 주세요.",
    };
  }
  const failure = fromApiResult(
    result,
    status === 404 ? "발송 이력을 찾을 수 없습니다." : "발송 상태를 재확인하지 못했습니다.",
  );
  return {
    ok: false as const,
    message: failure.ok ? "발송 상태를 재확인하지 못했습니다." : failure.message,
  };
}

export async function createNotificationTemplateAction(
  values: AdminNotificationFormValues,
): Promise<AdminActionResult<AdminNotificationTemplate>> {
  if (values.channel === "")
    return { ok: false, reason: "validation", message: "발송 채널을 선택해 주세요." };
  const result = await createAdminNotificationTemplate(values);
  if (result.kind === "ok") revalidatePath(LIST_PATH);
  return fromApiResult(result, FAIL);
}

export async function updateNotificationTemplateAction(
  templateUuid: string,
  values: AdminNotificationFormValues,
): Promise<AdminActionResult<AdminNotificationTemplate>> {
  if (values.channel === "")
    return { ok: false, reason: "validation", message: "발송 채널을 선택해 주세요." };
  const result = await updateAdminNotificationTemplate(templateUuid, values);
  if (result.kind === "ok") revalidatePath(LIST_PATH);
  return fromApiResult(result, FAIL);
}

export async function toggleNotificationTemplateActiveAction(
  templateUuid: string,
  active: boolean,
): Promise<AdminActionResult<AdminNotificationTemplate>> {
  const result = await patchAdminNotificationTemplateActive(templateUuid, active);
  if (result.kind === "ok") revalidatePath(LIST_PATH);
  return fromApiResult(result, FAIL);
}
