import type { Metadata } from "next";
import { logoutAdmin } from "@/features/admin/auth/actions";
import { AdminMemberSearchBar } from "@/features/admin/components/molecules/AdminMemberSearchBar";
import { AdminMembersTemplate } from "@/features/admin/components/templates/AdminMembersTemplate";
import {
  getAdminMember,
  isMemberUuid,
  listAdminMembers,
} from "@/features/admin/members/member-api";
import {
  firstMemberParam,
  parseAdminMemberSearch,
} from "@/features/admin/utils/admin-member-search";

type AdminMembersPageProps = Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

export const metadata: Metadata = { title: "회원 관리" };

export default async function AdminMembersPage({ searchParams }: AdminMembersPageProps) {
  const params = await searchParams;
  const search = parseAdminMemberSearch(params);
  const selectedId = firstMemberParam(params.member);
  const [list, detail] = await Promise.all([
    listAdminMembers(search),
    isMemberUuid(selectedId) ? getAdminMember(selectedId) : null,
  ]);

  return (
    <main className="flex flex-col gap-6 p-8">
      <h1 className="text-display-30 font-bold text-ink">회원 관리</h1>
      <AdminMemberSearchBar values={search} />
      {list.kind === "ok" ? (
        <AdminMembersTemplate
          {...list.data}
          search={search}
          member={detail?.kind === "ok" ? detail.data : null}
          detailFailed={Boolean(selectedId) && detail?.kind !== "ok"}
        />
      ) : (
        <div role="alert" className="rounded-xl border border-border bg-surface p-5 text-ink">
          <p>
            {list.kind === "unauthorized"
              ? "관리자 세션을 다시 확인해 주세요."
              : list.kind === "forbidden"
                ? "회원 목록을 조회할 권한이 없습니다."
                : "회원 목록을 불러오지 못했습니다."}
          </p>
          {list.kind === "unauthorized" && (
            <form action={logoutAdmin}>
              <button type="submit" className="mt-3 underline">
                다시 로그인
              </button>
            </form>
          )}
        </div>
      )}
    </main>
  );
}
