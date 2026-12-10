import { adminMemberStatusLabels } from "@/features/admin/types/admin-member";
import type { AdminMemberStatus } from "@/features/admin/types/admin-member";

const joinMethods = ["GENERAL", "KAKAO", "NAVER", "GOOGLE"] as const;
const memberTypes = ["일반", "사찰"] as const;
const statuses = Object.keys(adminMemberStatusLabels) as AdminMemberStatus[];
const pageSizes = ["20", "50", "100"] as const;

export type AdminMemberSearch = {
  keyword: string;
  status: AdminMemberStatus | "";
  memberType: (typeof memberTypes)[number] | "";
  join: (typeof joinMethods)[number] | "";
  page: number;
  size: number;
};

type RawParam = string | string[] | undefined;

export function firstMemberParam(value: RawParam): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

function pick<T extends string>(value: string, allowed: readonly T[]): T | "" {
  return allowed.find((item) => item === value) ?? "";
}

export function parseAdminMemberSearch(raw: Record<string, RawParam>): AdminMemberSearch {
  const page = Number(firstMemberParam(raw.page));
  return {
    keyword: firstMemberParam(raw.keyword).slice(0, 100),
    status: pick(firstMemberParam(raw.status), statuses),
    memberType: pick(firstMemberParam(raw.type), memberTypes),
    join: pick(firstMemberParam(raw.join), joinMethods),
    page: Number.isSafeInteger(page) && page > 0 && page <= 2_147_483_647 ? page - 1 : 0,
    size: Number(pick(firstMemberParam(raw.size), pageSizes) || "20"),
  };
}

export function adminMemberFilterParams(search: AdminMemberSearch) {
  const params = new URLSearchParams();
  if (search.keyword) params.set("keyword", search.keyword);
  if (search.status) params.set("status", search.status);
  if (search.memberType) params.set("type", search.memberType);
  if (search.join) params.set("join", search.join);
  return params;
}

export function adminMembersHref(search: AdminMemberSearch, page: number, memberId?: string) {
  const params = adminMemberFilterParams(search);
  if (search.size !== 20) params.set("size", String(search.size));
  if (page > 0) params.set("page", String(page + 1));
  if (memberId) params.set("member", memberId);
  return params.size ? `/members?${params}` : "/members";
}