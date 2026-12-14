/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminAccountTable.tsx
 * 화면: 관리자 권한 관리 (/permissions) 의 "관리자 계정" 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자 이메일·이름·역할·계정 상태·생성 일시를 표로 보여 줍니다.
 * - 역할 칸의 선택 상자를 바꾸면 "이 사람의 역할을 바꿨어요" 하고 위(묶음 부품)에 알립니다.
 *   목록을 직접 기억하지 않습니다. (기억은 templates/AdminPermissionsTemplate.tsx 한 곳)
 *
 * [화면 배치 — Figma "16. 권한 관리" 왼쪽 위 "관리자 계정"]
 * - 칸: 이메일 / 이름 / 역할 / 계정 상태 / 생성 일시
 * - Figma 의 [역할 변경] 버튼 대신, 역할 칸 안에서 ADMIN · SUPER_ADMIN 을 고르게 했습니다.
 *   역할이 두 개뿐이라 버튼을 눌러 다른 화면을 열 필요가 없습니다.
 * - "마지막 로그인" 칸은 DDL 에 없어 없습니다.
 * - "+ 관리자 추가" 는 오른쪽 칸(AdminAccountCreatePanel)에 있습니다.
 *
 * [작동 순서]
 * 1) 묶음 부품이 계정 목록과 "역할이 바뀌면 부를 함수"를 넘겨줍니다.
 * 2) .map() 으로 줄을 그립니다. 역할·상태 코드는 이름표로 "최고 관리자"·"활성" 등으로 바꿉니다.
 * 3) 역할 선택 상자가 바뀌면 onRoleChange(그 계정, 새 역할)
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminAccount, AdminRole, 이름표 (types/admin-permission.ts)
 * - 이 부품을 부르는 곳: templates/AdminPermissionsTemplate.tsx
 * - 본보기: organisms/AdminReportThresholdTable.tsx (#56)
 *
 * [Server / Client]
 * - 'use client' 는 없지만, onRoleChange(함수)를 받아서 Client Component(묶음 부품) 안에서만 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// 역할·상태 이름표
import { adminAccountStatusLabels, adminRoleLabels } from "@/features/admin/types/admin-permission";
// 계정·역할 모양 (모양만 쓰므로 import type)
import type { AdminAccount, AdminRole } from "@/features/admin/types/admin-permission";

// 받는 값: 계정 목록 / 역할이 바뀌면 부를 함수
// ★ 변경 (2026-12-14, #113): + roleChangeLockedReason — 있으면 역할 칸을 잠그고 이유를 보여 줌 (역할 변경 API 없음)
type AdminAccountTableProps = Readonly<{
  accounts: AdminAccount[];
  onRoleChange: (account: AdminAccount, role: AdminRole) => void;
  roleChangeLockedReason?: string;
}>;

// 표 칸 이름. "생성 일시" 는 Figma 에 없고 DDL createdAt 이라 넣음 (규칙 8-7)
const columnTitles = ["이메일", "이름", "역할", "계정 상태", "생성 일시"];

// 알약 공통 모양 (알림 관리 표와 같음)
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
// 활성: 진한 알약. 비활성·이용 제한: 테두리만
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;

// 역할 코드 두 개. 선택 상자 순서: Figma 에서 먼저 보이던 "최고 관리자" 를 위로
const roleOptions: AdminRole[] = ["SUPER_ADMIN", "ADMIN"];

// 이름 붙여 내보내기
export function AdminAccountTable({
  accounts,
  onRoleChange,
  roleChangeLockedReason,
}: AdminAccountTableProps) {
  return (
    // 흰 카드 상자. aria-labelledby: 아래 h2 제목을 이 영역 이름으로 (화면 읽기 프로그램용)
    <section
      aria-labelledby="admin-account-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* 카드 제목 (Figma 글자 "관리자 계정") */}
      <h2 id="admin-account-title" className="mb-4 text-body-15 font-bold text-ink">
        관리자 계정
      </h2>

      {/* ★ 변경 (#113): 역할 칸이 잠긴 이유 (화면에도 보이고, 선택 상자가 aria-describedby 로 가리킴) */}
      {roleChangeLockedReason && (
        <p id="admin-role-locked-note" className="mb-3 text-label-12 text-muted">
          {roleChangeLockedReason}
        </p>
      )}
      {/* 좁은 화면에서 표만 옆으로 스크롤 */}
      <div className="overflow-x-auto">
        {/* 표: 카드 너비 꽉, 글자 왼쪽 정렬 */}
        <table className="w-full text-left text-label-14 text-ink">
          {/* 머리줄: 연한 배경 */}
          <thead className="bg-subtle">
            <tr>
              {/* 칸 이름마다 th 하나. scope="col": 세로줄 제목이라는 표시 */}
              {columnTitles.map((title) => (
                <th
                  key={title}
                  scope="col"
                  className="px-3 py-3 text-label-13 font-bold whitespace-nowrap"
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* 계정 한 명마다 줄 하나. key = 화면용 번호 (겹치지 않음) */}
            {accounts.map((account) => (
              <tr key={account.id} className="border-b border-border">
                {/* 이메일. DDL admins.email */}
                <td className="px-3 py-3 whitespace-nowrap">{account.email}</td>
                {/* 이름. DDL admins.name */}
                <td className="px-3 py-3 whitespace-nowrap">{account.name}</td>
                <td className="px-3 py-3">
                  {/* 역할 변경: 화면 안에서만. 서버 저장은 묶음 부품의 안내 글 */}
                  {/* sr-only: 눈에는 안 보이고 화면 읽기 프로그램만 읽는 이름표 ("admin0@… 역할") */}
                  <label className="sr-only" htmlFor={`admin-role-${account.id}`}>
                    {account.email} 역할
                  </label>
                  {/* value = 지금 역할(값을 위에서 쥐고 있는 제어 칸). 바꾸면 onRoleChange(그 계정, 새 역할) */}
                  {/* event.target.value 는 글자라 AdminRole 이라고 TypeScript 에 알려 줌 (as AdminRole) */}
                  <select
                    id={`admin-role-${account.id}`}
                    value={account.role}
                    onChange={(event) => onRoleChange(account, event.target.value as AdminRole)}
                    // ★ 변경 (#113): 서버 목록이면 잠금 (바꿔도 저장할 API 가 없음)
                    disabled={Boolean(roleChangeLockedReason)}
                    title={roleChangeLockedReason}
                    aria-describedby={roleChangeLockedReason ? "admin-role-locked-note" : undefined}
                    className="rounded-md border border-border bg-surface px-2 py-1.5 text-label-12 text-ink"
                  >
                    {/* 선택지 2개: 최고 관리자 / 관리자 */}
                    {roleOptions.map((role) => (
                      <option key={role} value={role}>
                        {adminRoleLabels[role]}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-3 py-3">
                  {/* 활성만 진한 알약. 나머지는 테두리 */}
                  <span
                    className={
                      account.status === "ACTIVE" ? badgeStrongClassName : badgeNormalClassName
                    }
                  >
                    {adminAccountStatusLabels[account.status]}
                  </span>
                </td>
                {/* 생성 일시. DDL admins.createdAt. Figma 표에는 없음 */}
                <td className="px-3 py-3 text-label-12 whitespace-nowrap text-muted tabular-nums">
                  {account.createdAt}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
