"use server";

import { revalidatePath } from "next/cache";
import { fromApiResult, type AdminActionResult } from "../api/admin-action-result";
import {
  createAdminNotificationTemplate,
  patchAdminNotificationTemplateActive,
  updateAdminNotificationTemplate,
} from "../api/admin-notification-api";
import type {
  AdminNotificationFormValues,
  AdminNotificationTemplate,
} from "../types/admin-notification";

const LIST_PATH = "/notifications";
const FAIL = "알림 템플릿을 저장하지 못했습니다.";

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
