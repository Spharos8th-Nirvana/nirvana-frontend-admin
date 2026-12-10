import Link from "next/link";
import {
  adminMemberJoinLabel,
  adminMemberStatusLabels,
  type AdminMember,
} from "@/features/admin/types/admin-member";
import {
  adminMemberFilterParams,
  adminMembersHref,
  type AdminMemberSearch,
} from "@/features/admin/utils/admin-member-search";
import SelectField from "@/shared/components/ui/SelectField";

type AdminMemberTableProps = Readonly<{
  members: AdminMember[];
  selectedMemberId?: string;
  search: AdminMemberSearch;
  page: number;
  size: number;
  totalElements: number;
}>;

const columnTitles = ["이메일", "이름", "회원 유형", "가입 방식", "가입일", "계정 상태", "관리"];
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;
const actionHeaderClassName =
  "sticky right-0 z-20 bg-subtle px-2.5 py-3 text-label-13 font-bold whitespace-nowrap shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";
const actionCellClassName =
  "sticky right-0 z-10 px-2.5 py-3 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";
const linkButtonClassName =
  "inline-block rounded-md border border-border px-2.5 py-1.5 text-label-13 whitespace-nowrap text-ink hover:bg-subtle";
const pageButton =
  "flex size-8 items-center justify-center rounded-md border border-border text-label-13";

export function AdminMemberTable({
  members,
  selectedMemberId,
  search,
  page,
  size,
  totalElements,
}: AdminMemberTableProps) {
  const pageCount = Math.max(1, Math.ceil(totalElements / size));
  return (
    <section
      aria-labelledby="admin-member-table-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      <h2 id="admin-member-table-title" className="mb-4 text-body-15 font-bold text-ink">
        회원 목록
      </h2>
      <p className="mb-2 text-label-12 text-muted md:hidden">
        오른쪽 관리 칸은 화면에 고정되어 있어요. 앞쪽 칸은 표를 옆으로 밀면 볼 수 있어요.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-label-14 text-ink">
          <thead className="bg-subtle">
            <tr>
              {columnTitles.map((title) => (
                <th
                  key={title}
                  scope="col"
                  className={
                    title === "관리"
                      ? actionHeaderClassName
                      : "px-2.5 py-3 text-label-13 font-bold whitespace-nowrap"
                  }
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {members.length === 0 && (
              <tr>
                <td colSpan={columnTitles.length} className="px-3 py-6 text-center text-muted">
                  조건에 맞는 회원이 없습니다.
                </td>
              </tr>
            )}
            {members.map((member) => {
              const isSelected = member.id === selectedMemberId;
              return (
                <tr
                  key={member.id}
                  className={`border-b border-border ${isSelected ? "bg-subtle" : ""}`}
                >
                  <td className="w-full max-w-0 px-2.5 py-3">
                    <span className="block truncate" title={member.email}>
                      {member.email}
                    </span>
                  </td>
                  <td className="px-2.5 py-3 font-bold whitespace-nowrap">{member.name}</td>
                  <td className="px-2.5 py-3">
                    <span
                      className={
                        member.memberType === "사찰" ? badgeStrongClassName : badgeNormalClassName
                      }
                    >
                      {member.memberType}
                    </span>
                  </td>
                  <td className="px-2.5 py-3 whitespace-nowrap">{adminMemberJoinLabel(member)}</td>
                  <td className="px-2.5 py-3 whitespace-nowrap">{member.joinedAt}</td>
                  <td className="px-2.5 py-3">
                    <span
                      className={
                        member.status === "SUSPENDED" ? badgeStrongClassName : badgeNormalClassName
                      }
                    >
                      {adminMemberStatusLabels[member.status]}
                    </span>
                  </td>
                  <td
                    className={`${actionCellClassName} ${isSelected ? "bg-subtle" : "bg-surface"}`}
                  >
                    <Link
                      href={`${adminMembersHref(search, page, member.id)}#admin-member-detail`}
                      prefetch={false}
                      aria-label={`${member.name} 상세`}
                      className={linkButtonClassName}
                    >
                      상세
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-label-13 text-muted">총 {totalElements}건</p>
        <nav aria-label="회원 목록 페이지" className="flex items-center gap-1">
          {page > 0 ? (
            <Link
              href={adminMembersHref(search, page - 1)}
              prefetch={false}
              aria-label="이전 페이지"
              className={pageButton}
            >
              &lt;
            </Link>
          ) : (
            <button
              type="button"
              disabled
              aria-label="이전 페이지"
              className={`${pageButton} opacity-40`}
            >
              &lt;
            </button>
          )}
          <span aria-current="page" className="px-2 text-label-13 font-bold">
            {page + 1} / {pageCount}
          </span>
          {page + 1 < pageCount ? (
            <Link
              href={adminMembersHref(search, page + 1)}
              prefetch={false}
              aria-label="다음 페이지"
              className={pageButton}
            >
              &gt;
            </Link>
          ) : (
            <button
              type="button"
              disabled
              aria-label="다음 페이지"
              className={`${pageButton} opacity-40`}
            >
              &gt;
            </button>
          )}
        </nav>
        <form action="/members" className="flex items-center gap-2">
          {[...adminMemberFilterParams(search)].map(([key, value]) => (
            <input key={key} type="hidden" name={key} value={value} />
          ))}
          <SelectField
            aria-label="한 쪽에 보여 줄 회원 수"
            name="size"
            defaultValue={String(size)}
            wrapperClassName="w-28"
          >
            {[20, 50, 100].map((count) => (
              <option key={count} value={count}>
                {count}개씩
              </option>
            ))}
          </SelectField>
          <button type="submit" className="rounded-md border border-border px-2 py-2 text-label-13">
            적용
          </button>
        </form>
      </div>
    </section>
  );
}
