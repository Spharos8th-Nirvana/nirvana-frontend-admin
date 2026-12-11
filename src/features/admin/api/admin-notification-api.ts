/**
 * notification-service 관리자 API (서버 전용) — Swagger notification-service
 */
import "server-only";

import type {
  AdminManualEmail,
  AdminNotificationChannel,
  AdminNotificationDelivery,
  AdminNotificationDeliveryDetail,
  AdminNotificationDeliveryStatus,
  AdminNotificationFormValues,
  AdminNotificationTemplate,
} from "../types/admin-notification";
import {
  adminApiGet,
  adminApiPatch,
  adminApiPost,
  adminApiPut,
  type AdminApiResult,
} from "./admin-api";

// ★ 변경 (2026-12-10 — PR #77 리뷰 2번): 예전 pageQuery={"page":0,"size":100} (JSON 한 덩어리) 는 백엔드가 무시해 20건만 왔음
//   AdminTemplateController · AdminDeliveryController 는 PageQuery(page, size 따로) → program-temple 쪽(#75)과 같은 모양으로
const LIST_QUERY = "page=0&size=100";

type PageBody = { content?: unknown };

function parsePageContent(data: unknown): unknown[] | null {
  if (!data || typeof data !== "object") return null;
  const content = (data as PageBody).content;
  if (!Array.isArray(content)) return null;
  return content;
}

// ★ 변경 (2026-12-10 — PR #77 리뷰 4번): 기록 시각(createdAt · sentAt · updatedAt, Swagger date-time)을 한국 시간으로
//   예전: getHours() 등 = 서버 컴퓨터 시계 → Vercel 서버(UTC)에서는 한국보다 9시간 이르게 보였음
//   예전 formatDateOnly: 앞 10글자 자르기 → 한국 0~9시 기록은 날짜가 하루 앞으로 보였음
//   지금: 시간대(Z · +09:00 …)가 붙은 값만 Intl.DateTimeFormat(timeZone "Asia/Seoul") 로 바꿈 (팀 규칙 06 6.16)
//         시간대가 없는 값은 어느 시간대인지 몰라 바꾸지 않고 글자 그대로 씀 (6.16: 오프셋 없는 값을 new Date 로 읽지 않음)
const SEOUL_DATE_TIME = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
// 시간대가 붙은 ISO 시각인지 (끝이 Z 또는 +09:00 같은 모양)
const HAS_OFFSET = /T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$/;
// 시간대 없는 값을 글자 그대로 나눌 때 (예 "2026-12-10T05:40:00" · "2026-12-10")
const PLAIN_DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/;

// 기록 시각 → { 날짜 "2026.12.10", 시각 "14:40" | null }. 모양이 다르면 null
function toSeoulParts(value: unknown): { date: string; time: string | null } | null {
  if (typeof value !== "string" || !value) return null;
  if (HAS_OFFSET.test(value)) {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return null;
    const part = (type: Intl.DateTimeFormatPartTypes) =>
      SEOUL_DATE_TIME.formatToParts(parsed).find((p) => p.type === type)?.value ?? "";
    return {
      date: `${part("year")}.${part("month")}.${part("day")}`,
      time: `${part("hour")}:${part("minute")}`,
    };
  }
  const match = PLAIN_DATE_TIME.exec(value);
  if (!match) return null;
  return {
    date: `${match[1]}.${match[2]}.${match[3]}`,
    time: match[4] ? `${match[4]}:${match[5]}` : null,
  };
}

// 날짜만 (예 템플릿 수정일) — 한국 날짜 기준
function formatDateOnly(value: unknown): string | null {
  return toSeoulParts(value)?.date ?? null;
}

// 날짜 + 시각 (예 발송 요청 시각 · 성공 시각) — 한국 시간 기준
function formatDateTime(value: unknown): string | null {
  const parts = toSeoulParts(value);
  if (!parts) return null;
  return parts.time ? `${parts.date} ${parts.time}` : parts.date;
}

function isChannel(value: unknown): value is AdminNotificationChannel {
  return value === "IN_APP" || value === "EMAIL" || value === "SMS";
}

function isDeliveryStatus(value: unknown): value is AdminNotificationDeliveryStatus {
  return value === "PENDING" || value === "SUCCESS" || value === "FAILED" || value === "SKIPPED";
}

function toTemplate(item: unknown): AdminNotificationTemplate | null {
  if (!item || typeof item !== "object") return null;
  const row = item as Record<string, unknown>;
  const id = row.templateUuid;
  const typeCode = row.typeCode;
  const channel = row.channel;
  const title = row.title;
  const content = row.content;
  const active = row.active;
  const updatedAt = formatDateOnly(row.updatedAt);
  if (
    typeof id !== "string" ||
    !id ||
    typeof typeCode !== "string" ||
    !isChannel(channel) ||
    typeof title !== "string" ||
    typeof content !== "string" ||
    typeof active !== "boolean" ||
    !updatedAt
  ) {
    return null;
  }
  return { id, typeCode, channel, title, content, active, updatedAt };
}

function toDelivery(item: unknown): AdminNotificationDelivery | null {
  if (!item || typeof item !== "object") return null;
  const row = item as Record<string, unknown>;
  const id = row.deliveryUuid;
  const createdAt = formatDateTime(row.createdAt);
  const receiverUuid = row.receiverUuid;
  const maskedAddress = row.maskedAddress;
  const channel = row.channel;
  const status = row.status;
  if (
    typeof id !== "string" ||
    !id ||
    !createdAt ||
    !isChannel(channel) ||
    !isDeliveryStatus(status)
  ) {
    return null;
  }
  let receiverLabel = "—";
  if (typeof maskedAddress === "string" && maskedAddress) {
    receiverLabel = maskedAddress;
  } else if (typeof receiverUuid === "string" && receiverUuid) {
    receiverLabel = `rcv-${receiverUuid.slice(0, 4)}`;
  }
  const failureReason = typeof row.failureReason === "string" ? row.failureReason : null;
  const sentAt = formatDateTime(row.sentAt);
  return {
    id,
    createdAt,
    receiverLabel,
    channel,
    status,
    failureReason,
    sentAt: sentAt ?? null,
  };
}

function parseTemplateResult(
  result: AdminApiResult<unknown>,
): AdminApiResult<AdminNotificationTemplate> {
  if (result.kind !== "ok") return result;
  const template = toTemplate(result.data);
  if (!template) return { kind: "unavailable" };
  return { kind: "ok", data: template };
}

function templateBody(values: AdminNotificationFormValues) {
  return {
    typeCode: values.typeCode.trim(),
    channel: values.channel,
    title: values.title.trim(),
    content: values.content.trim(),
    active: values.active,
  };
}

async function getPagedList<T>(
  path: string,
  mapRow: (item: unknown) => T | null,
): Promise<AdminApiResult<T[]>> {
  const result = await adminApiGet(`${path}?${LIST_QUERY}`);
  if (result.kind !== "ok") return result;
  const content = parsePageContent(result.data);
  if (!content) return { kind: "unavailable" };
  const rows = content.map(mapRow);
  if (rows.some((row) => row === null)) return { kind: "unavailable" };
  return { kind: "ok", data: rows as T[] };
}

export function getAdminNotificationTemplates(): Promise<
  AdminApiResult<AdminNotificationTemplate[]>
> {
  return getPagedList("/api/v1/admin/notification-templates", toTemplate);
}

export function getAdminNotificationTemplate(
  templateUuid: string,
): Promise<AdminApiResult<AdminNotificationTemplate>> {
  return adminApiGet(`/api/v1/admin/notification-templates/${templateUuid}`).then(
    parseTemplateResult,
  );
}

export function createAdminNotificationTemplate(
  values: AdminNotificationFormValues,
): Promise<AdminApiResult<AdminNotificationTemplate>> {
  return adminApiPost("/api/v1/admin/notification-templates", templateBody(values)).then(
    parseTemplateResult,
  );
}

// ★ 변경 (2026-12-10 — PR #77 리뷰 3번): PUT 은 UpdateTemplateRequest(title, content)만 받음
//   예전에는 유형 · 채널 · 사용 여부까지 보내서 "저장했습니다" 가 떠도 그 값은 반영되지 않았음
//   → 제목 · 내용만 보냄. 유형 · 채널은 바꿀 수 없고, 사용 여부는 목록의 [사용/사용 중지](PATCH …/active)로 바꿈
export function updateAdminNotificationTemplate(
  templateUuid: string,
  values: Pick<AdminNotificationFormValues, "title" | "content">,
): Promise<AdminApiResult<AdminNotificationTemplate>> {
  return adminApiPut(`/api/v1/admin/notification-templates/${templateUuid}`, {
    title: values.title.trim(),
    content: values.content.trim(),
  }).then(parseTemplateResult);
}

export function patchAdminNotificationTemplateActive(
  templateUuid: string,
  active: boolean,
): Promise<AdminApiResult<AdminNotificationTemplate>> {
  return adminApiPatch(`/api/v1/admin/notification-templates/${templateUuid}/active`, {
    active,
  }).then(parseTemplateResult);
}

export function getAdminNotificationDeliveries(): Promise<
  AdminApiResult<AdminNotificationDelivery[]>
> {
  return getPagedList("/api/v1/admin/notification-deliveries", toDelivery);
}

// ★ 변경 (2026-12-11, #102): 관리자 수동 이메일 보내기 (검사는 actions 에서 먼저)
export function sendAdminManualEmail(email: AdminManualEmail) {
  return adminApiPost("/api/v1/admin/notification-deliveries/manual-send", email);
}

// ★ 변경 (#102): 발송 번호가 UUID 모양인지 (아니면 서버에 보내지 않음)
function isDeliveryUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}

// ★ 변경 (#102): 상세 · 재발송 응답(Swagger DeliveryResponse) → 화면용 상세
//   목록 한 줄 모양(toDelivery) + 알림 유형 · 수정 시각 · 재발송 가능 여부
//   받은 번호가 요청한 번호와 다르면 실패 (다른 발송 건을 보여 주지 않게)
//   재발송 가능 = 앱 알림 + 실패 + 알림 번호(notificationUuid) 있음 — 백엔드 resend 규칙과 같음
function parseDeliveryDetail(
  result: AdminApiResult<unknown>,
  deliveryUuid: string,
): AdminApiResult<AdminNotificationDeliveryDetail> {
  if (result.kind !== "ok") return result;
  const delivery = toDelivery(result.data);
  if (!delivery || delivery.id.toLowerCase() !== deliveryUuid.toLowerCase()) {
    return { kind: "unavailable" };
  }
  const row = result.data as Record<string, unknown>;
  return {
    kind: "ok",
    data: {
      ...delivery,
      typeCode: typeof row.typeCode === "string" ? row.typeCode : null,
      updatedAt: formatDateTime(row.updatedAt) ?? null,
      canResend:
        delivery.channel === "IN_APP" &&
        delivery.status === "FAILED" &&
        isDeliveryUuid(row.notificationUuid),
    },
  };
}

// ★ 변경 (#102): 발송 상세 — 예전에는 목록 모양만 돌려주고 쓰는 화면이 없었음
export async function getAdminNotificationDelivery(
  deliveryUuid: string,
): Promise<AdminApiResult<AdminNotificationDeliveryDetail>> {
  if (!isDeliveryUuid(deliveryUuid)) return { kind: "unavailable" };
  const result = await adminApiGet(
    `/api/v1/admin/notification-deliveries/${encodeURIComponent(deliveryUuid)}`,
  );
  return parseDeliveryDetail(result, deliveryUuid);
}

// ★ 변경 (#102): 재발송 — 결과를 상세 모양으로 받아 화면이 바로 바뀐 상태를 보여 줌
export async function resendAdminNotificationDelivery(
  deliveryUuid: string,
): Promise<AdminApiResult<AdminNotificationDeliveryDetail>> {
  if (!isDeliveryUuid(deliveryUuid)) return { kind: "unavailable" };
  const result = await adminApiPost(
    `/api/v1/admin/notification-deliveries/${encodeURIComponent(deliveryUuid)}/resend`,
  );
  return parseDeliveryDetail(result, deliveryUuid);
}
