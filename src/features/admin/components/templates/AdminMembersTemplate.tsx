import type { AdminMember } from "@/features/admin/types/admin-member";
import type { AdminMemberSearch } from "@/features/admin/utils/admin-member-search";
import { AdminMemberTable } from "@/features/admin/components/organisms/AdminMemberTable";
import { AdminMemberRestrictionPanel } from "@/features/admin/components/organisms/AdminMemberRestrictionPanel";

type AdminMembersTemplateProps = Readonly<{
  members: AdminMember[];
  member: AdminMember | null;
  search: AdminMemberSearch;
  page: number;
  size: number;
  totalElements: number;
  detailFailed: boolean;
}>;

export function AdminMembersTemplate({
  members,
  member,
  search,
  page,
  size,
  totalElements,
  detailFailed,
}: AdminMembersTemplateProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <AdminMemberTable
        members={members}
        selectedMemberId={member?.id}
        search={search}
        page={page}
        size={size}
        totalElements={totalElements}
      />
      <AdminMemberRestrictionPanel
        key={member?.id ?? "empty"}
        member={member}
        failed={detailFailed}
      />
    </div>
  );
}
