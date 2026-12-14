/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminPermissionsTemplate.tsx
 * 화면: 관리자 권한 관리 (/permissions) 의 "계정 표 + 추가 칸" 묶음 (기억하는 곳)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 왼쪽 관리자 계정 표와 오른쪽 관리자 추가 칸을 나란히 놓고, 두 가지를 이 파일 한 곳에서만 기억합니다.
 *     ① 계정 목록  ② 안내 글
 * - 표는 역할이 바뀌면 알리기만 하고, 추가 칸은 [추가]가 눌리면 알리기만 합니다.
 *
 * [화면 안에서만 반응하는 것] — 저장 API 없음
 * - 역할 선택: 그 줄의 role 만 바꿉니다. 새로고침하면 처음 3명으로 돌아갑니다.
 * - [추가]: 이메일·이름이 비었거나, 이메일에 @ 가 없거나, 이미 있는 이메일이면 빨간 안내.
 *   맞으면 목록 맨 아래에 한 줄을 더하고 "아직 저장되지 않습니다" 안내. 추가 칸은 비웁니다.
 * - ⚠️ 이 검사는 화면 도우미일 뿐, 이메일 중복·권한 검사는 서버(Spring Boot)가 합니다.
 *
 * [화면 배치 — Figma "16. 권한 관리"]
 * - 큰 화면(1280px 이상): 왼쪽 표 + 오른쪽 360px 추가 칸 / 작은 화면: 위아래로
 * - 역할 코드 카드와 역할별 메뉴 권한 표는 DDL 에 없어 이 묶음에 없습니다. (page.tsx 안내 글)
 *
 * [작동 순서]
 * 1) 페이지가 임시 계정 목록을 accounts 로 넘겨줍니다.
 * 2) 역할 변경 → handleRoleChange: 그 id 의 role 만 바꾼 새 목록
 * 3) 추가 → handleCreate: 검사 후 새 id(adm-004 …)로 한 줄 추가, formKey 를 올려 칸을 비움
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminAccount 타입 (types/admin-permission.ts), AdminAccountTable, AdminAccountCreatePanel
 * - 이 부품을 부르는 곳: src/app/(admin)/permissions/page.tsx
 * - 본보기: templates/AdminPoliciesTemplate.tsx (#56)
 *
 * [Client Component]
 * - "use client": 기억 상자(useState)와 클릭 반응은 브라우저에서만 되므로. 이 화면에서 이 파일 하나뿐입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 Client Component 라는 표시
"use client";

// 기억 상자
import { useState } from "react";
// 계정 모양, 역할 모양
import type { AdminAccount, AdminRole } from "@/features/admin/types/admin-permission";
// 추가 칸이 넘기는 값의 모양
import type { AdminAccountDraft } from "@/features/admin/components/organisms/AdminAccountCreatePanel";
// 표, 추가 칸
import { AdminAccountTable } from "@/features/admin/components/organisms/AdminAccountTable";
import { AdminAccountCreatePanel } from "@/features/admin/components/organisms/AdminAccountCreatePanel";

// 받는 값: accounts = 처음 계정 목록
// ★ 변경 (2026-12-14, #113): + serverConnected — 관리자 계정 API 에서 받은 실제 목록이면 true
//   역할 변경 · 관리자 추가 API 가 없어, 실제 목록일 때는 화면에서만 바뀌던 동작을 잠그고 이유를 보여 줌
type AdminPermissionsTemplateProps = Readonly<{
  accounts: AdminAccount[];
  serverConnected?: boolean;
}>;

// ★ 변경 (#113): 잠긴 이유 (관리자에게 보이는 글)
const ROLE_CHANGE_LOCKED = "역할 변경은 아직 서버 기능이 없어 이 화면에서 바꿀 수 없습니다.";
const CREATE_LOCKED = "관리자 추가는 아직 서버 기능이 없어 이 화면에서 만들 수 없습니다.";

// 안내 글 하나
type AccountMessage = Readonly<{
  kind: "error" | "info";
  text: string;
}>;

// 새 줄의 생성 일시 글자. 서버 시각이 아니라 임시 화면 글자입니다. (새로고침하면 추가 줄도 사라짐)
const draftCreatedAt = "2026.12.01 13:00";

// 이름 붙여 내보내기
export function AdminPermissionsTemplate({
  accounts,
  serverConnected = false,
}: AdminPermissionsTemplateProps) {
  // ① 계정 목록
  const [accountList, setAccountList] = useState<AdminAccount[]>(accounts);
  // ② 안내 글
  const [message, setMessage] = useState<AccountMessage | null>(null);
  // 추가에 성공할 때마다 1씩 올려 추가 칸을 비움
  const [formKey, setFormKey] = useState(0);

  // 역할 선택 상자가 바뀌면 그 줄만 바꿈
  function handleRoleChange(account: AdminAccount, role: AdminRole) {
    // 그 계정(id 가 같은 줄)만 role 을 바꾼 새 목록으로. 다른 줄은 그대로
    setAccountList((current) =>
      current.map((item) => (item.id === account.id ? { ...item, role } : item)),
    );
    // 저장은 아직 없다고 알림 (추가 칸 아래 안내 글)
    setMessage({
      kind: "info",
      // ★ 변경 (2026-12-07 — 버튼 안내 글 정리): 개발 상태 안내 "지금은 화면 안에서만 바뀌고 저장되지 않습니다" 는 화면에서 뺌 (API 연결 전이라 실제로는 아직 저장 안 됨)
      // ★ 변경 (2026-12-08 — PR #64 리뷰 반영): 저장 API 연결 전이라 실제 서비스에 반영되지 않는다는 사실을 함께 안내 (미현 님 리뷰: 운영자가 실제로 반영됐다고 오해할 수 있음)
      text: `${account.email} 역할을 바꿨습니다. 현재 화면에서만 바뀌었으며 실제 서비스에는 반영되지 않습니다.`,
    });
  }

  // [추가]: 빈칸·이메일 모양·중복을 보고, 맞으면 목록에 한 줄
  function handleCreate(draft: AdminAccountDraft) {
    // trim(): 앞뒤 빈칸을 뺀 글자 (빈칸만 쓴 것도 "비었다"고 봄)
    const email = draft.email.trim();
    const name = draft.name.trim();
    // 빈칸이거나 이메일에 @ 가 없으면 빨간 안내 (DDL email·name 은 NOT NULL)
    if (email === "" || name === "" || !email.includes("@")) {
      setMessage({
        kind: "error",
        text: "이메일과 이름을 모두 입력해 주세요. 이메일에는 @ 가 있어야 합니다.",
      });
      return;
    }
    // DDL admins.email UNIQUE. 여기 검사는 지금 화면에 있는 목록만 봅니다.
    // some: 목록에 하나라도 조건에 맞는 것이 있으면 참. 대소문자는 구분하지 않고 비교 (toLowerCase)
    const duplicated = accountList.some((item) => item.email.toLowerCase() === email.toLowerCase());
    if (duplicated) {
      setMessage({ kind: "error", text: "이미 있는 이메일입니다." });
      return;
    }
    // 새 줄 한 개. id 는 "adm-004" 처럼 지금 줄 수 + 1 을 세 자리로 (padStart: 앞을 0 으로 채움, 화면용 임시 번호)
    const next: AdminAccount = {
      id: `adm-${String(accountList.length + 1).padStart(3, "0")}`,
      email,
      name,
      role: draft.role,
      status: draft.status,
      createdAt: draftCreatedAt,
    };
    // 목록 맨 아래에 새 줄을 붙인 새 목록으로
    setAccountList((current) => [...current, next]);
    // 추가 칸의 key 를 1 올려 칸을 비움
    setFormKey((current) => current + 1);
    // 저장은 아직 없다고 알림
    setMessage({
      kind: "info",
      // ★ 변경 (2026-12-07 — 버튼 안내 글 정리): 개발 상태 안내 "아직 저장되지 않습니다. 서버 저장은 API 가 정해진 뒤에 연결합니다" 는 화면에서 뺌 (API 연결 전이라 실제로는 아직 저장 안 됨)
      // ★ 변경 (2026-12-08 — PR #64 리뷰 반영): 저장 API 연결 전이라 실제 서비스에 반영되지 않는다는 사실을 함께 안내 (미현 님 리뷰: 운영자가 실제로 반영됐다고 오해할 수 있음)
      text: "목록에 추가했습니다. 현재 화면에서만 바뀌었으며 실제 서비스에는 반영되지 않습니다.",
    });
  }

  return (
    // 작은 화면 한 칸, 큰 화면 표 + 360px. minmax(0,1fr): 표가 카드를 밀지 않게 (#38)
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      {/* 왼쪽: 관리자 계정 표 (지금 목록 + 역할이 바뀌면 부를 함수) */}
      <AdminAccountTable
        accounts={accountList}
        onRoleChange={handleRoleChange}
        roleChangeLockedReason={serverConnected ? ROLE_CHANGE_LOCKED : undefined}
      />
      {/* 오른쪽: 관리자 추가 칸 (안내 글 + 칸 비우기용 key + 추가하면 부를 함수) */}
      <AdminAccountCreatePanel
        message={message}
        formKey={formKey}
        onCreate={handleCreate}
        lockedReason={serverConnected ? CREATE_LOCKED : undefined}
      />
    </div>
  );
}
