/**
 * notification-service 관리자 API (서버 전용) — Swagger notification-service
 */
import "server-only";

import type {
  AdminNotificationChannel,
  AdminNotificationDelivery,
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

const LIST_QUERY = `pageQuery=${encodeURIComponent(JSON.stringify({ page: 0, size: 100 }))}`;

type PageBody = { content?: unknown };

function parsePageContent(data: unknown): unknown[] | null {
  if (!data || typeof data !== "object") return null;
  const content = (data as PageBody).content;
  if (!Array.isArray(content)) return null;
  return content;
}

function formatDateOnly(value: unknown): string | null {
  if (typeof value !== "string" || !value) return null;
  const datePart = value.slice(0, 10);
  const [y, m, d] = datePart.split("-");
  if (!y || !m || !d) return null;
  return `${y}.${m}.${d}`;
}

function formatDateTime(value: unknown): string | null {
  if (typeof value !== "string" || !value) return null;
  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, "0");
    const d = String(parsed.getDate()).padStart(2, "0");
    const h = String(parsed.getHours()).padStart(2, "0");
    const min = String(parsed.getMinutes()).padStart(2, "0");
    return `${y}.${m}.${d} ${h}:${min}`;
  }
  const dateOnly = formatDateOnly(value);
  return dateOnly;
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

export function updateAdminNotificationTemplate(
  templateUuid: string,
  values: AdminNotificationFormValues,
): Promise<AdminApiResult<AdminNotificationTemplate>> {
  return adminApiPut(
    `/api/v1/admin/notification-templates/${templateUuid}`,
    templateBody(values),
  ).then(parseTemplateResult);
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

export function getAdminNotificationDelivery(
  deliveryUuid: string,
): Promise<AdminApiResult<AdminNotificationDelivery>> {
  return adminApiGet(`/api/v1/admin/notification-deliveries/${deliveryUuid}`).then((result) => {
    if (result.kind !== "ok") return result;
    const delivery = toDelivery(result.data);
    if (!delivery) return { kind: "unavailable" };
    return { kind: "ok", data: delivery };
  });
}

export function resendAdminNotificationDelivery(
  deliveryUuid: string,
): Promise<AdminApiResult<unknown>> {
  return adminApiPost(`/api/v1/admin/notification-deliveries/${deliveryUuid}/resend`);
}
