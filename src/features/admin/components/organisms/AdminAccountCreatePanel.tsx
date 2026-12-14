/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminAccountCreatePanel.tsx
 * 화면: 관리자 권한 관리 (/permissions) 오른쪽의 "관리자 추가" 칸
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 이메일·이름·역할·계정 상태를 적어 관리자 한 명을 표에 더하는 칸입니다.
 * - 적은 값을 직접 기억하지 않습니다. [추가]를 누르면 글자를 위(묶음 부품)에 넘기고,
 *   빈칸 검사·목록 반영은 묶음 부품이 합니다.
 *
 * [화면 배치]
 * - Figma "16. 권한 관리" 의 "+ 관리자 추가" 버튼을 이 칸으로 옮겼습니다.
 *   오른쪽 "역할 관리" 카드(SUPER·OPS·CONTENT)는 DDL 에 역할 코드 표가 없어 만들지 않았습니다.
 * - 비밀번호 칸은 없습니다. DDL admins.password 는 해시이고, 만드는 방법은 API 가 없습니다.
 *
 * [작동 순서]
 * 1) 묶음 부품이 안내 글과 "추가하면 부를 함수"를 넘겨줍니다.
 * 2) [추가] → form 제출 → 네 칸의 값을 꺼내 onCreate 로 알립니다.
 * 3) 칸은 defaultValue 라 브라우저가 기억합니다. 추가에 성공하면 key 가 바뀌어 칸이 비워집니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: 역할·상태 이름표 (types/admin-permission.ts)
 * - 이 부품을 부르는 곳: templates/AdminPermissionsTemplate.tsx
 * - 본보기: organisms/AdminPolicyEditPanel.tsx (#56)
 *
 * [Server / Client]
 * - 'use client' 는 없지만, onCreate(함수)를 받아서 Client Component 안에서만 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// form 제출 이벤트 모양 (react 패키지에서 직접. React.FormEvent 는 이 프로젝트에서 안 씀)
import type { FormEvent } from "react";
// 이름표와 코드 목록
import { adminAccountStatusLabels, adminRoleLabels } from "@/features/admin/types/admin-permission";
import type { AdminAccountStatus, AdminRole } from "@/features/admin/types/admin-permission";

// 안내 글: kind = error(빨강) / info(보통)
type AccountMessage = Readonly<{
  kind: "error" | "info";
  text: string;
}>;

// 추가 칸에서 묶음 부품으로 넘기는 값
export type AdminAccountDraft = Readonly<{
  email: string;
  name: string;
  role: AdminRole;
  status: AdminAccountStatus;
}>;

// 받는 값: 안내 글 / 칸을 비울 때 바뀌는 키 / 추가하면 부를 함수
// ★ 변경 (2026-12-14, #113): + lockedReason — 있으면 입력칸 · [추가]를 잠그고 이유를 보여 줌 (관리자 추가 API 없음)
type AdminAccountCreatePanelProps = Readonly<{
  message: AccountMessage | null;
  formKey: number;
  onCreate: (draft: AdminAccountDraft) => void;
  lockedReason?: string;
}>;

// 역할·상태 선택 순서
const roleOptions: AdminRole[] = ["SUPER_ADMIN", "ADMIN"];
const statusOptions: AdminAccountStatus[] = ["ACTIVE", "INACTIVE", "SUSPENDED"];

// 입력칸 공통 모양
const fieldClassName =
  "w-full rounded-md border border-border bg-surface px-3 py-2 text-label-14 text-ink";

// 이름 붙여 내보내기
export function AdminAccountCreatePanel({
  message,
  formKey,
  onCreate,
  lockedReason,
}: AdminAccountCreatePanelProps) {
  // [추가]: 네 칸을 읽어 위쪽에 넘김. 빈칸 검사는 묶음 부품
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // form 기본 동작(페이지 새로고침)을 막음
    event.preventDefault();
    // FormData: form 안 입력칸 값들을 name 으로 꺼내는 도구
    const form = new FormData(event.currentTarget);
    // 네 칸 값을 글자로 바꿔 위에 알림. 비어 있으면 빈 글자 / 기본 역할 ADMIN / 기본 상태 ACTIVE
    onCreate({
      email: String(form.get("email") ?? ""),
      name: String(form.get("name") ?? ""),
      role: String(form.get("role") ?? "ADMIN") as AdminRole,
      status: String(form.get("status") ?? "ACTIVE") as AdminAccountStatus,
    });
  }

  return (
    // 흰 카드 상자, 안을 세로로 쌓기(사이 16px). aria-labelledby: 아래 제목을 영역 이름으로
    <section
      aria-labelledby="admin-account-create-title"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5"
    >
      {/* 카드 제목 (Figma "+ 관리자 추가" 버튼을 칸으로 옮김) */}
      <h2 id="admin-account-create-title" className="text-body-15 font-bold text-ink">
        관리자 추가
      </h2>

      {/* ★ 변경 (#113): 잠긴 이유 */}
      {lockedReason && (
        <p id="admin-account-create-locked-note" className="text-label-12 text-muted">
          {lockedReason}
        </p>
      )}
      {/* key 가 바뀌면 form 이 다시 그려져 칸이 비워짐 */}
      <form key={formKey} className="flex flex-col gap-3" onSubmit={handleSubmit}>
        {/* ★ 변경 (#113): fieldset disabled — 잠기면 안의 칸 · 버튼이 모두 눌리지 않음 */}
        <fieldset
          disabled={Boolean(lockedReason)}
          aria-describedby={lockedReason ? "admin-account-create-locked-note" : undefined}
          className="flex min-w-0 flex-col gap-3"
        >
          {/* 이메일 칸. label 로 감싸서 글자를 눌러도 칸에 커서가 감. maxLength 255 = DDL admins.email VARCHAR(255) */}
          <label className="flex flex-col gap-1 text-label-12 text-muted">
            이메일
            <input
              name="email"
              type="email"
              maxLength={255}
              autoComplete="off"
              className={fieldClassName}
            />
          </label>
          {/* 이름 칸. maxLength 100 = DDL admins.name VARCHAR(100) */}
          <label className="flex flex-col gap-1 text-label-12 text-muted">
            이름
            <input name="name" type="text" maxLength={100} className={fieldClassName} />
          </label>
          {/* 역할 선택. 처음 값 = ADMIN (관리자) */}
          <label className="flex flex-col gap-1 text-label-12 text-muted">
            역할
            <select name="role" defaultValue="ADMIN" className={fieldClassName}>
              {roleOptions.map((role) => (
                <option key={role} value={role}>
                  {adminRoleLabels[role]}
                </option>
              ))}
            </select>
          </label>
          {/* 계정 상태 선택. 처음 값 = ACTIVE (활성). DDL 상태 3가지 모두 고를 수 있음 */}
          <label className="flex flex-col gap-1 text-label-12 text-muted">
            계정 상태
            <select name="status" defaultValue="ACTIVE" className={fieldClassName}>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {adminAccountStatusLabels[status]}
                </option>
              ))}
            </select>
          </label>
          {/* [추가]: type="submit" 이라 누르면 위 form 의 onSubmit(handleSubmit) 이 불림. 딥그린 주요 버튼 */}
          <button
            type="submit"
            className="rounded-md bg-primary px-4 py-2.5 text-label-14 font-bold whitespace-nowrap text-white hover:bg-primary-hover"
          >
            추가
          </button>
        </fieldset>
      </form>

      {/* 안내가 있을 때만. 빨강 = 입력 문제, 보통 글자 = 화면에서만 반영 */}
      {message !== null && (
        <p className={`text-label-12 ${message.kind === "error" ? "text-error" : "text-muted"}`}>
          {message.text}
        </p>
      )}
    </section>
  );
}
