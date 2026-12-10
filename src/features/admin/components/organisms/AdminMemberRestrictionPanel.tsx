"use client";

import { useActionState } from "react";
import { changeMemberRestriction } from "@/features/admin/members/actions";
import {
  adminMemberJoinLabel,
  adminMemberStatusLabels,
  type AdminMember,
} from "@/features/admin/types/admin-member";

export function AdminMemberRestrictionPanel({
  member,
  failed,
}: Readonly<{ member: AdminMember | null; failed: boolean }>) {
  const [message, submit, pending] = useActionState(changeMemberRestriction, "");
  const action = member?.status === "ACTIVE" ? "SUSPEND" : "RELEASE";
  const canChange =
    member?.memberType === "일반" && ["ACTIVE", "SUSPENDED"].includes(member.status);

  return (
    <section
      id="admin-member-detail"
      aria-labelledby="admin-member-detail-title"
      className="scroll-mt-8 rounded-xl border border-border bg-surface p-5"
    >
      <h2 id="admin-member-detail-title" className="mb-4 text-body-15 font-bold text-ink">
        회원 상세
      </h2>
      {member ? (
        <>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-label-13 text-ink">
            <dt className="text-muted">이름</dt>
            <dd className="break-words">{member.name}</dd>
            <dt className="text-muted">이메일</dt>
            <dd className="break-all">{member.email}</dd>
            <dt className="text-muted">회원 유형</dt>
            <dd>{member.memberType}</dd>
            <dt className="text-muted">가입 방식</dt>
            <dd>{adminMemberJoinLabel(member)}</dd>
            <dt className="text-muted">가입일</dt>
            <dd>{member.joinedAt}</dd>
            <dt className="text-muted">계정 상태</dt>
            <dd>{adminMemberStatusLabels[member.status]}</dd>
            {member.withdrawalRequestedAt && (
              <>
                <dt className="text-muted">탈퇴 요청일</dt>
                <dd>{member.withdrawalRequestedAt}</dd>
              </>
            )}
          </dl>
          {canChange && (
            <form action={submit} className="mt-4">
              <input type="hidden" name="id" value={member.id} />
              <input type="hidden" name="action" value={action} />
              <button
                type="submit"
                disabled={pending}
                className="rounded-md border border-border px-3 py-2 text-label-13 font-bold disabled:opacity-60"
              >
                {pending ? "처리 중…" : action === "SUSPEND" ? "이용 제한 적용" : "제한 해제"}
              </button>
            </form>
          )}
          {message && (
            <p role="status" className="mt-3 text-label-13">
              {message}
            </p>
          )}
        </>
      ) : (
        <p className="text-label-13 text-muted" role={failed ? "alert" : undefined}>
          {failed ? "회원 상세를 불러오지 못했습니다." : "목록에서 회원을 선택하세요."}
        </p>
      )}
    </section>
  );
}
