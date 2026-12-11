import "server-only";

import { backendUrl } from "@/features/admin/auth/admin-login-api";
import { getAdminSession } from "@/features/admin/auth/session";
import type { AdminMember } from "@/features/admin/types/admin-member";
import type { AdminMemberSearch } from "@/features/admin/utils/admin-member-search";

const membersPath = "/api/v1/admin/members";
const uuidPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

type MemberDto = Omit<AdminMember, "id" | "memberType" | "email" | "name"> & {
  userUuid: string;
  memberType: "USER" | "OPERATOR";
  email: string | null;
  name: string | null;
};

type MemberPage = {
  items: MemberDto[];
  page: number;
  size: number;
  totalElements: number;
};

export type MemberApiResult<T> =
  | { kind: "ok"; data: T }
  | { kind: "unauthorized" | "forbidden" | "not-found" | "conflict" | "unavailable" };

export function isMemberUuid(value: string) {
  return uuidPattern.test(value);
}

async function memberRequest<T>(
  method: "GET" | "PATCH",
  path: string,
  body?: unknown,
): Promise<MemberApiResult<T>> {
  const session = await getAdminSession();
  if (!session) return { kind: "unauthorized" };

  const url = backendUrl(path);
  if (!url) return { kind: "unavailable" };

  const headers: Record<string, string> = {
    Accept: "application/json",
    Authorization: `Bearer ${session.accessToken}`,
  };
  const init: RequestInit = {
    method,
    headers,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, init);
    if (response.status === 401) return { kind: "unauthorized" };
    if (response.status === 403) return { kind: "forbidden" };
    if (response.status === 404) return { kind: "not-found" };
    if (response.status === 409) return { kind: "conflict" };
    if (!response.ok) return { kind: "unavailable" };

    const payload = (await response.json()) as { success?: boolean; data?: T } | null;
    if (payload?.success === true && payload.data != null)
      return { kind: "ok", data: payload.data };
    return { kind: "unavailable" };
  } catch {
    return { kind: "unavailable" };
  }
}

function toMember(dto: MemberDto): AdminMember {
  return {
    id: dto.userUuid,
    memberType: dto.memberType === "OPERATOR" ? "사찰" : "일반",
    name: dto.name ?? "—",
    email: dto.email ?? "—",
    signupType: dto.signupType,
    socialProvider: dto.socialProvider ?? undefined,
    status: dto.status,
    joinedAt: dto.joinedAt.slice(0, 10).replaceAll("-", "."),
    withdrawalRequestedAt: dto.withdrawalRequestedAt?.slice(0, 10).replaceAll("-", "."),
  };
}

export async function listAdminMembers(search: AdminMemberSearch) {
  const params = new URLSearchParams({ page: String(search.page), size: String(search.size) });
  if (search.keyword) params.set("email", search.keyword);
  if (search.status) params.set("status", search.status);
  if (search.memberType)
    params.set("memberType", search.memberType === "사찰" ? "OPERATOR" : "USER");
  if (search.join === "GENERAL") params.set("signupType", "GENERAL");
  else if (search.join) params.set("socialProvider", search.join);

  const result = await memberRequest<MemberPage>("GET", `${membersPath}?${params}`);
  if (result.kind !== "ok") return result;
  const { items, ...page } = result.data;
  return { kind: "ok" as const, data: { ...page, members: items.map(toMember) } };
}

export async function getAdminMember(id: string): Promise<MemberApiResult<AdminMember>> {
  const result = await memberRequest<MemberDto>("GET", `${membersPath}/${id}`);
  return result.kind === "ok" ? { kind: "ok", data: toMember(result.data) } : result;
}

export function updateAdminMemberRestriction(id: string, action: "SUSPEND" | "RELEASE") {
  return memberRequest<{ userUuid: string; status: "ACTIVE" | "SUSPENDED" }>(
    "PATCH",
    `${membersPath}/${id}/restriction`,
    { action },
  );
}
