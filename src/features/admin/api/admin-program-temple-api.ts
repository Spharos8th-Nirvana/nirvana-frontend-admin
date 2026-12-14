/**
 * program-temple-service 관리자 목록 API (서버 전용) — API 연결 2단계
 *
 * GET /api/v1/admin/temples/approval-requests
 * GET /api/v1/admin/temples
 * GET /api/v1/admin/programs
 */
import "server-only";

import type {
  AdminApiFailureType,
  AdminOperatorApplication,
} from "../types/admin-operator-application";
// ★ 변경 (2026-12-11, #91): 카테고리 검사를 types 의 parseAdminProgramCategory 로 (값으로 가져옴)
import {
  parseAdminProgramCategory,
  type AdminProgram,
  type AdminProgramSchedule,
  type AdminProgramStatus,
  type AdminScheduleStatus,
} from "../types/admin-program";
// ★ 변경 (2026-12-10 — PR #75 리뷰): 지역 이름 목록(adminTempleRegions)을 값으로도 가져옴 → 이름이 오면 이 목록으로 확인
import {
  adminTempleRegions,
  type AdminTemple,
  // ★ 변경 (2026-12-11, #98): 사찰 상세 모양
  type AdminTempleDetail,
  type AdminTempleRegion,
  type AdminTempleStatus,
} from "../types/admin-temple";
// ★ 변경 (2026-12-10 — PR #77 정리, develop 합치기): #75 의 가져오기 + #77 의 adminApiPost (승인 · 반려) 를 함께 남김
// ★ 변경 (#98): 사찰 운영 중지(PATCH)를 위해 adminApiPatch 도 가져옴
import { adminApiGet, adminApiPatch, adminApiPost, type AdminApiResult } from "./admin-api";

const LIST_QUERY = "page=0&size=100";
const SCHEDULE_LIST_QUERY = "page=0&size=100";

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
  const createdAt = formatSeoulDateTime(row.createdAt)?.slice(0, 10);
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
  // ★ 변경 (2026-12-11, #96): Swagger BusinessApprovalResponse 에는 apiFailureType 칸이 없음
  //   예전: 칸이 없으면 "API_ERROR"(조회 실패) → 실서버에서는 모든 신청이 "조회 실패" 로 보였음
  //   지금: 칸이 없거나 모르는 값이면 "NOT_PROVIDED"(확인 결과 미제공)
  const apiFailureType = isApiFailureType(row.apiFailureType) ? row.apiFailureType : "NOT_PROVIDED";
  // (develop 합치기, #88): 검토일은 #88 의 한국 날짜 방식
  const reviewedAt = formatSeoulDateTime(row.reviewedAt)?.slice(0, 10);
  const rejectReason = typeof row.rejectReason === "string" ? row.rejectReason : undefined;
  // ★ 변경 (#96): 증명서 파일 번호(Media UUID). 있으면 검토 칸에 "증명서가 제출되었습니다." (파일 열기는 아직 안 됨)
  const certificateMediaUuid =
    typeof row.certificateMediaUuid === "string" ? row.certificateMediaUuid.trim() : "";
  // ★ 변경 (#115): 서류 번호 목록. 글자가 아닌 값은 빼고, 목록이 없으면 대표 파일 하나로
  const fileUuids = Array.isArray(row.fileUuids)
    ? row.fileUuids.filter((value): value is string => typeof value === "string" && value !== "")
    : certificateMediaUuid
      ? [certificateMediaUuid]
      : [];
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
    ...(certificateMediaUuid ? { certificateMediaUuid } : {}),
    ...(fileUuids.length > 0 ? { fileUuids } : {}),
    ...(reviewedAt ? { reviewedAt } : {}),
    ...(rejectReason ? { rejectReason } : {}),
  };
}

function isTempleStatus(value: unknown): value is AdminTempleStatus {
  return value === "PREPARING" || value === "ACTIVE" || value === "INACTIVE" || value === "CLOSED";
}

// ★ 변경 (2026-12-10 — PR #75 리뷰): 서버는 지역을 시·도 코드("11", "41" …)로 보냄
//   (program-temple 의 Temple.region = regions.code, 실서버 GET /api/v1/regions 와 같은 17개)
//   예전에는 "서울" 같은 이름만 받아서, 실제 서버 응답이면 사찰 목록 전체가 실패로 보였음
//   → 코드를 화면용 이름으로 바꾸는 표. 화면 · 검색 · 타입은 지금처럼 이름을 씀
const TEMPLE_REGION_BY_CODE: Readonly<Record<string, AdminTempleRegion>> = {
  "11": "서울",
  "26": "부산",
  "27": "대구",
  "28": "인천",
  "29": "광주",
  "30": "대전",
  "31": "울산",
  "36": "세종",
  "41": "경기",
  "43": "충북",
  "44": "충남",
  "46": "전남",
  "47": "경북",
  "48": "경남",
  "50": "제주",
  "51": "강원",
  "52": "전북",
};

// ★ 변경 (2026-12-10 — PR #75 리뷰): 예전 isTempleRegion(이름만 통과) → 코드 · 이름 둘 다 받아 이름으로 돌려줌
//   - 코드("41")  → 표에서 찾은 이름("경기")
//   - 이름("경기") → 그대로 (검사용 가짜 서버 4010 이 이름으로 보냄)
//   - 그 밖의 값  → null (지금처럼 목록을 실패로 처리. 그 줄만 건너뛰는 것은 따로 진행)
function toTempleRegion(value: unknown): AdminTempleRegion | null {
  if (typeof value !== "string") return null;
  const byCode = TEMPLE_REGION_BY_CODE[value];
  if (byCode) return byCode;
  return adminTempleRegions.find((name) => name === value) ?? null;
}

function toTemple(item: unknown): AdminTemple | null {
  if (!item || typeof item !== "object") return null;
  const row = item as Record<string, unknown>;
  const id = row.templeUuid;
  const name = row.name;
  // ★ 변경 (2026-12-10 — PR #75 리뷰): 서버 값(코드 또는 이름)을 화면용 이름으로 바꿔서 씀
  const region = toTempleRegion(row.region);
  const status = row.status;
  if (
    typeof id !== "string" ||
    !id ||
    typeof name !== "string" ||
    !region ||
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

function isProgramStatus(value: unknown): value is AdminProgramStatus {
  return value === "ACTIVE" || value === "SUSPENDED";
}

function toProgram(item: unknown): AdminProgram | null {
  if (!item || typeof item !== "object") return null;
  const row = item as Record<string, unknown>;
  const id = row.programUuid;
  const name = row.name;
  // ★ 변경 (#91): 서버 새 값 5개(TEMPLE_STAY …)를 받고, 옛 값(OVERNIGHT …)은 백엔드 이전 규칙대로 새 값으로 바꿈
  //   예전 isProgramCategory 는 옛 값 4개만 받아, 새 값이 오면 목록 전체가 실패(임시 목록)로 보였음
  const category = parseAdminProgramCategory(row.category);
  const status = row.status;
  const templeUuid = row.templeUuid;
  if (
    typeof id !== "string" ||
    !id ||
    typeof name !== "string" ||
    !category ||
    !isProgramStatus(status)
  ) {
    return null;
  }
  // ★ 변경 (2026-12-11, 관리자 API 전체 시험에서 찾음): Swagger 목록 응답(ProgramSummaryResponse)에 templeName 이 있어
  //   사찰 이름을 먼저 씀. 이름이 없을 때만 예전처럼 사찰 번호 앞 8자리, 둘 다 없으면 "—"
  const templeName = typeof row.templeName === "string" ? row.templeName.trim() : "";
  const templeLabel = templeName
    ? templeName
    : typeof templeUuid === "string" && templeUuid
      ? templeUuid.slice(0, 8)
      : "—";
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

// ★ 변경 (#122): 서버는 오래된 순(id 오름차순)으로 줌 → 신청일 최신순으로 뒤집어 정렬 (같은 날이면 나중 신청이 위)
export async function getAdminTempleApprovalRequests(): Promise<
  AdminApiResult<AdminOperatorApplication[]>
> {
  const result = await getPagedList(
    "/api/v1/admin/temples/approval-requests",
    toApprovalApplication,
  );
  if (result.kind !== "ok") return result;
  const newestFirst = result.data
    .map((row, index) => ({ row, index }))
    .sort((a, b) => b.row.createdAt.localeCompare(a.row.createdAt) || b.index - a.index)
    .map(({ row }) => row);
  return { kind: "ok", data: newestFirst };
}

export function getAdminTemples(): Promise<AdminApiResult<AdminTemple[]>> {
  return getPagedList("/api/v1/admin/temples", toTemple);
}

// ★ 변경 (2026-12-11, #98): 관리자 사찰 운영 중지 — PATCH /api/v1/admin/temples/{templeUuid}/status
//   Swagger AdminChangeTempleStatusRequest: status · reason 둘 다 필수, reason 255자까지
//   이번에는 "중지"(INACTIVE)만 보냄. 로그인 · 번호 · 사유 검사는 actions/admin-temple-actions.ts 가 먼저 함
export function suspendAdminTemple(templeUuid: string, reason: string) {
  return adminApiPatch(`/api/v1/admin/temples/${encodeURIComponent(templeUuid)}/status`, {
    status: "INACTIVE",
    reason,
  });
}

export function getAdminPrograms(): Promise<AdminApiResult<AdminProgram[]>> {
  return getPagedList("/api/v1/admin/programs", toProgram);
}

function isScheduleStatus(value: unknown): value is AdminScheduleStatus {
  return value === "ACTIVE" || value === "SUSPENDED" || value === "INACTIVE";
}

function formatTimeOnly(value: unknown): string | null {
  if (typeof value !== "string" || !value) return null;
  return value.length >= 5 ? value.slice(0, 5) : value;
}

function toSchedule(item: unknown): AdminProgramSchedule | null {
  if (!item || typeof item !== "object") return null;
  const row = item as Record<string, unknown>;
  const id = row.scheduleUuid;
  const startDate = formatDateOnly(row.operationStartDate);
  const startTime = formatTimeOnly(row.startTime);
  const maxCapacity = row.maxCapacity;
  const status = row.status;
  if (
    typeof id !== "string" ||
    !id ||
    !startDate ||
    !startTime ||
    typeof maxCapacity !== "number" ||
    !Number.isSafeInteger(maxCapacity) ||
    !isScheduleStatus(status)
  ) {
    return null;
  }
  return {
    id,
    startDate,
    startTime,
    maxCapacity,
    confirmedCount: 0,
    pendingCount: 0,
    status,
  };
}

// ★ 변경 (2026-12-11, #96): 번호가 UUID 모양인지 (주소 ?application= 값을 서버에 보내기 전 검사)
export function isAdminTempleUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}

// ★ 변경 (#96): 입점 신청 단건 조회 — [검토] 를 누르면 page.tsx 가 부름
//   UUID 모양이 아니면 서버에 보내지 않고 실패 · encodeURIComponent 로 주소에 안전하게 넣음
//   받은 신청 번호가 요청한 번호와 다르면 실패로 (다른 신청을 보여 주지 않게)
//   실패 이유(404 등)는 #89 의 httpStatus 로 그대로 넘어가 화면이 adminApiDetailNotice 로 안내
export function getAdminTempleApprovalRequest(
  approvalRequestUuid: string,
): Promise<AdminApiResult<AdminOperatorApplication>> {
  if (!isAdminTempleUuid(approvalRequestUuid)) {
    return Promise.resolve({ kind: "unavailable" });
  }
  return adminApiGet(
    `/api/v1/admin/temples/approval-requests/${encodeURIComponent(approvalRequestUuid)}`,
  ).then((response) => {
    const result = parseApprovalResult(response);
    if (
      result.kind === "ok" &&
      result.data.id.toLowerCase() !== approvalRequestUuid.toLowerCase()
    ) {
      return { kind: "unavailable" };
    }
    return result;
  });
}

function parseApprovalResult(
  result: AdminApiResult<unknown>,
): AdminApiResult<AdminOperatorApplication> {
  if (result.kind !== "ok") return result;
  const application = toApprovalApplication(result.data);
  if (!application) return { kind: "unavailable" };
  return { kind: "ok", data: application };
}

// ★ 변경 (2026-12-10 — PR #77 리뷰 5번): 주소 뒤 ?adminUuid=… 를 뺌
//   백엔드는 처리한 관리자를 로그인 토큰(@LoginAccount)에서 읽고 이 값은 쓰지 않음 → 보내면 헷갈리기만 함
export function approveAdminTempleApprovalRequest(
  approvalRequestUuid: string,
): Promise<AdminApiResult<AdminOperatorApplication>> {
  return adminApiPost(
    `/api/v1/admin/temples/approval-requests/${approvalRequestUuid}/approve`,
  ).then(parseApprovalResult);
}

// ★ 변경 (2026-12-10 — PR #77 리뷰 5번): 반려도 같음 (?adminUuid 뺌, 사유는 그대로 본문에)
export function rejectAdminTempleApprovalRequest(
  approvalRequestUuid: string,
  rejectReason: string,
): Promise<AdminApiResult<AdminOperatorApplication>> {
  return adminApiPost(`/api/v1/admin/temples/approval-requests/${approvalRequestUuid}/reject`, {
    rejectReason,
  }).then(parseApprovalResult);
}

// ★ 변경 (#98): 글자 칸을 앞뒤 빈칸을 지워 읽음 (빈 글자 · 글자 아님 → 없음)
function optionalTempleText(value: unknown): string | undefined {
  return typeof value === "string" ? value.trim() || undefined : undefined;
}

// ★ 변경 (2026-12-11, #98): 사찰 상세 — GET /api/v1/admin/temples/{templeUuid} (Swagger TempleDetailResponse)
//   예전: 목록 한 줄 모양(AdminTemple)만 돌려줬고 쓰는 화면도 없었음
//   지금: 주소 · 우편번호 · 연락처 · 시설 · 소개 · 최대 동시 수용 인원 · 등록/수정 시각(한국 시간)까지
//   번호가 UUID 모양이 아니면 서버에 보내지 않고 실패 · 받은 번호가 요청 번호와 다르면 실패
//   실패 이유(404 등)는 #89 의 httpStatus 로 넘어가 화면이 adminApiDetailNotice 로 안내
export async function getAdminTempleDetail(
  templeUuid: string,
): Promise<AdminApiResult<AdminTempleDetail>> {
  if (!isAdminTempleUuid(templeUuid)) return { kind: "unavailable" };

  const result = await adminApiGet(`/api/v1/admin/temples/${encodeURIComponent(templeUuid)}`);
  if (result.kind !== "ok") return result;
  // 이름 · 지역 · 상태 검사는 목록과 같은 toTemple 로 (모양이 틀리면 실패)
  const temple = toTemple(result.data);
  if (!temple || temple.id.toLowerCase() !== templeUuid.toLowerCase()) {
    return { kind: "unavailable" };
  }

  const row = result.data as Record<string, unknown>;
  return {
    kind: "ok",
    data: {
      id: temple.id,
      name: temple.name,
      region: temple.region,
      status: temple.status,
      // 주소 = 기본 주소 + 상세 주소 (없는 쪽은 빼고 한 칸 띄워 이음)
      address: [optionalTempleText(row.address), optionalTempleText(row.addressDetail)]
        .filter(Boolean)
        .join(" "),
      postalCode: optionalTempleText(row.postalCode),
      contactNumber: optionalTempleText(row.contactNumber),
      facilities: optionalTempleText(row.facilities),
      introduction: optionalTempleText(row.introduction),
      maxConcurrentCapacity:
        typeof row.maxConcurrentCapacity === "number" &&
        Number.isSafeInteger(row.maxConcurrentCapacity)
          ? row.maxConcurrentCapacity
          : undefined,
      createdAt: formatSeoulDateTime(row.createdAt),
      updatedAt: formatSeoulDateTime(row.updatedAt),
    },
  };
}

export function getAdminProgramDetail(programUuid: string): Promise<AdminApiResult<AdminProgram>> {
  return adminApiGet(`/api/v1/admin/programs/${programUuid}`).then((result) => {
    if (result.kind !== "ok") return result;
    const program = toProgram(result.data);
    if (!program) return { kind: "unavailable" };
    return { kind: "ok", data: program };
  });
}

export async function getAdminProgramSchedules(
  programUuid: string,
): Promise<AdminApiResult<AdminProgramSchedule[]>> {
  const result = await adminApiGet(
    `/api/v1/admin/programs/${programUuid}/schedules?${SCHEDULE_LIST_QUERY}`,
  );
  if (result.kind !== "ok") return result;
  const content = parsePageContent(result.data);
  if (!content) return { kind: "unavailable" };
  const rows = content.map(toSchedule);
  if (rows.some((row) => row === null)) return { kind: "unavailable" };
  return { kind: "ok", data: rows as AdminProgramSchedule[] };
}

// ───────── ★ 변경 (2026-12-10 — 관리자 API 연결 5단계): 프로그램 관리자 운영 중지 · 재개 ─────────
//   GET  /api/v1/admin/programs/{programUuid}          → 관리자 중지 여부 · 사유 · 시각 (목록 API 에는 이 칸이 없음)
//   POST /api/v1/admin/programs/{programUuid}/suspend  → 본문 { reason } (필수, 500자 이내)
//   POST /api/v1/admin/programs/{programUuid}/resume   → 본문 없음
//   세 API 모두 ProgramManagementResponse 를 돌려주므로, 같은 함수(toProgramSuspension)로 필요한 칸만 꺼냄

/** 프로그램 하나의 관리자 중지 상태 (오른쪽 "운영 상태 조치" 칸에 보임) */
export type AdminProgramSuspension = {
  /** 관리자가 강제로 멈췄는지. DDL programs.adminSuspended */
  adminSuspended: boolean;
  /** 중지 사유. 중지일 때만. DDL adminSuspendReason (VARCHAR 500) */
  adminSuspendReason?: string;
  /** 중지 시각 "2026.12.10 14:40" (한국 시간). 중지일 때만. DDL adminSuspendedAt (DATETIME) */
  adminSuspendedAt?: string;
};

// 기록 시각(Swagger date-time) → 한국 시간 "2026.12.10 14:40"
//   팀 규칙 06 6.16 · PR #77 리뷰 4번과 같은 방식: 시간대가 붙은 값만 Asia/Seoul 로 바꾸고, 없는 값은 글자 그대로
const SEOUL_DATE_TIME = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const HAS_OFFSET = /T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$/;
const PLAIN_DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/;

function formatSeoulDateTime(value: unknown): string | undefined {
  if (typeof value !== "string" || !value) return undefined;
  if (HAS_OFFSET.test(value)) {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return undefined;
    const part = (type: Intl.DateTimeFormatPartTypes) =>
      SEOUL_DATE_TIME.formatToParts(parsed).find((p) => p.type === type)?.value ?? "";
    return `${part("year")}.${part("month")}.${part("day")} ${part("hour")}:${part("minute")}`;
  }
  const match = PLAIN_DATE_TIME.exec(value);
  if (!match) return undefined;
  return match[4]
    ? `${match[1]}.${match[2]}.${match[3]} ${match[4]}:${match[5]}`
    : `${match[1]}.${match[2]}.${match[3]}`;
}

// 서버 응답 → 관리자 중지 상태. adminSuspended 가 참/거짓이 아니면 모양이 다른 것 → null
function toProgramSuspension(item: unknown): AdminProgramSuspension | null {
  if (!item || typeof item !== "object") return null;
  const row = item as Record<string, unknown>;
  if (typeof row.adminSuspended !== "boolean") return null;
  if (!row.adminSuspended) return { adminSuspended: false };
  const reason = typeof row.adminSuspendReason === "string" ? row.adminSuspendReason : undefined;
  const suspendedAt = formatSeoulDateTime(row.adminSuspendedAt);
  return {
    adminSuspended: true,
    ...(reason ? { adminSuspendReason: reason } : {}),
    ...(suspendedAt ? { adminSuspendedAt: suspendedAt } : {}),
  };
}

// 공통: 응답을 관리자 중지 상태로 바꾸고, 모양이 다르면 unavailable
function parseSuspensionResult(
  result: AdminApiResult<unknown>,
): AdminApiResult<AdminProgramSuspension> {
  if (result.kind !== "ok") return result;
  const suspension = toProgramSuspension(result.data);
  if (!suspension) return { kind: "unavailable" };
  return { kind: "ok", data: suspension };
}

// 고른 프로그램의 관리자 중지 상태 불러오기 (상세 API)
export function getAdminProgramSuspension(
  programUuid: string,
): Promise<AdminApiResult<AdminProgramSuspension>> {
  return adminApiGet(`/api/v1/admin/programs/${encodeURIComponent(programUuid)}`).then(
    parseSuspensionResult,
  );
}

// 관리자 운영 중지 (사유 필수). 사유 검사는 Server Action 이 먼저 함
export function suspendAdminProgram(
  programUuid: string,
  reason: string,
): Promise<AdminApiResult<AdminProgramSuspension>> {
  return adminApiPost(`/api/v1/admin/programs/${encodeURIComponent(programUuid)}/suspend`, {
    reason,
  }).then(parseSuspensionResult);
}

// 관리자 운영 재개 (본문 없음)
export function resumeAdminProgram(
  programUuid: string,
): Promise<AdminApiResult<AdminProgramSuspension>> {
  return adminApiPost(`/api/v1/admin/programs/${encodeURIComponent(programUuid)}/resume`).then(
    parseSuspensionResult,
  );
}
