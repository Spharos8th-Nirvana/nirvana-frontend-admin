/**
 * program-temple-service 관리자 목록 API (서버 전용) — API 연결 2단계
 *
 * GET /api/v1/admin/temples/approval-requests
 * GET /api/v1/admin/temples
 * GET /api/v1/admin/programs
 */
import "server-only";

import type { AdminApiFailureType, AdminOperatorApplication } from "../types/admin-operator-application";
import type { AdminProgram, AdminProgramCategory, AdminProgramStatus } from "../types/admin-program";
import type { AdminTemple, AdminTempleRegion, AdminTempleStatus } from "../types/admin-temple";
import { adminApiGet, type AdminApiResult } from "./admin-api";

const LIST_QUERY = `pageQuery=${encodeURIComponent(JSON.stringify({ page: 0, size: 100 }))}`;

type PageBody = {
  content?: unknown;
};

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

function isApprovalStatus(value: unknown): value is AdminOperatorApplication["status"] {
  return value === "PENDING" || value === "APPROVED" || value === "REJECTED";
}

function isRegistrationType(value: unknown): value is AdminOperatorApplication["registrationType"] {
  return value === "BUSINESS" || value === "UNIQUE_NUMBER";
}

function isApiFailureType(value: unknown): value is AdminApiFailureType {
  return value === "API_ERROR" || value === "UNSUPPORTED";
}

function toApprovalApplication(item: unknown): AdminOperatorApplication | null {
  if (!item || typeof item !== "object") return null;
  const row = item as Record<string, unknown>;
  const id = row.approvalRequestUuid;
  const operatorUuid = row.operatorUuid;
  const registrationType = row.registrationType;
  const registrationNumber = row.registrationNumber;
  const businessName = row.businessName;
  const representativeName = row.representativeName;
  const openingDate = formatDateOnly(row.openingDate);
  const status = row.status;
  const createdAt = formatDateOnly(row.createdAt);
  if (
    typeof id !== "string" ||
    !id ||
    typeof operatorUuid !== "string" ||
    !operatorUuid ||
    !isRegistrationType(registrationType) ||
    typeof registrationNumber !== "string" ||
    typeof businessName !== "string" ||
    typeof representativeName !== "string" ||
    !openingDate ||
    !isApprovalStatus(status) ||
    !createdAt
  ) {
    return null;
  }
  const apiFailureType = isApiFailureType(row.apiFailureType) ? row.apiFailureType : "API_ERROR";
  const reviewedAt = formatDateOnly(row.reviewedAt) ?? undefined;
  const rejectReason = typeof row.rejectReason === "string" ? row.rejectReason : undefined;
  return {
    id,
    operatorLoginId: operatorUuid,
    registrationType,
    registrationNumber,
    businessName,
    representativeName,
    openingDate,
    apiFailureType,
    status,
    createdAt,
    ...(reviewedAt ? { reviewedAt } : {}),
    ...(rejectReason ? { rejectReason } : {}),
  };
}

function isTempleStatus(value: unknown): value is AdminTempleStatus {
  return value === "PREPARING" || value === "ACTIVE" || value === "INACTIVE" || value === "CLOSED";
}

function isTempleRegion(value: unknown): value is AdminTempleRegion {
  return (
    typeof value === "string" &&
    [
      "서울",
      "부산",
      "대구",
      "인천",
      "광주",
      "대전",
      "울산",
      "세종",
      "경기",
      "강원",
      "충북",
      "충남",
      "전북",
      "전남",
      "경북",
      "경남",
      "제주",
    ].includes(value)
  );
}

function toTemple(item: unknown): AdminTemple | null {
  if (!item || typeof item !== "object") return null;
  const row = item as Record<string, unknown>;
  const id = row.templeUuid;
  const name = row.name;
  const region = row.region;
  const status = row.status;
  if (
    typeof id !== "string" ||
    !id ||
    typeof name !== "string" ||
    !isTempleRegion(region) ||
    !isTempleStatus(status)
  ) {
    return null;
  }
  return {
    id,
    name,
    region,
    ownerLoginId: "—",
    programCount: 0,
    status,
    statusChanging: false,
    createdAt: "—",
  };
}

function isProgramCategory(value: unknown): value is AdminProgramCategory {
  return value === "OVERNIGHT" || value === "DAY" || value === "EXPERIENCE" || value === "REST";
}

function isProgramStatus(value: unknown): value is AdminProgramStatus {
  return value === "ACTIVE" || value === "SUSPENDED";
}

function toProgram(item: unknown): AdminProgram | null {
  if (!item || typeof item !== "object") return null;
  const row = item as Record<string, unknown>;
  const id = row.programUuid;
  const name = row.name;
  const category = row.category;
  const status = row.status;
  const templeUuid = row.templeUuid;
  if (
    typeof id !== "string" ||
    !id ||
    typeof name !== "string" ||
    !isProgramCategory(category) ||
    !isProgramStatus(status)
  ) {
    return null;
  }
  const templeLabel = typeof templeUuid === "string" && templeUuid ? templeUuid.slice(0, 8) : "—";
  return {
    id,
    name,
    templeName: templeLabel,
    category,
    status,
    adminSuspended: false,
    schedules: [],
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

export function getAdminTempleApprovalRequests(): Promise<AdminApiResult<AdminOperatorApplication[]>> {
  return getPagedList("/api/v1/admin/temples/approval-requests", toApprovalApplication);
}

export function getAdminTemples(): Promise<AdminApiResult<AdminTemple[]>> {
  return getPagedList("/api/v1/admin/temples", toTemple);
}

export function getAdminPrograms(): Promise<AdminApiResult<AdminProgram[]>> {
  return getPagedList("/api/v1/admin/programs", toProgram);
}