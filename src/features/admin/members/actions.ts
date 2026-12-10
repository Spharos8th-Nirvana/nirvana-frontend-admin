"use server";

import { revalidatePath } from "next/cache";
import { isMemberUuid, updateAdminMemberRestriction } from "./member-api";

export async function changeMemberRestriction(_previous: string, formData: FormData) {
  const id = formData.get("id");
  const action = formData.get("action");
  if (
    typeof id !== "string" ||
    !isMemberUuid(id) ||
    (action !== "SUSPEND" && action !== "RELEASE")
  ) {
    return "회원과 적용할 조치를 다시 확인해 주세요.";
  }

  const result = await updateAdminMemberRestriction(id, action);
  if (result.kind === "ok") {
    revalidatePath("/members");
    return action === "SUSPEND" ? "이용을 제한했습니다." : "이용 제한을 해제했습니다.";
  }
  if (result.kind === "conflict") return "현재 계정 상태에서는 이용 제한을 변경할 수 없습니다.";
  if (result.kind === "forbidden") return "이 작업을 수행할 권한이 없습니다. 관리자에게 문의해 주세요.";
  if (result.kind === "unauthorized") return "다시 로그인한 후 시도해 주세요.";
  return "변경 사항을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.";
}
