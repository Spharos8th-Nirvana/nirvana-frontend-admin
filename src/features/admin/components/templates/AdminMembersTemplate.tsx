/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminMembersTemplate.tsx
 * 화면: 관리자 회원 관리 (/members) 의 "회원 표 + 이용 제한 칸" 묶음
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 왼쪽 회원 표(AdminMemberTable)와 오른쪽 이용 제한 칸(AdminMemberRestrictionPanel)을 나란히 놓는 묶음 부품입니다.
 * - "지금 고른 회원이 누구인지"를 이 파일 한 곳에서만 기억합니다. (학교 비유: 선생님)
 *     표(학생)는 버튼이 눌리면 "이 회원이요!" 하고 알리기만 하고,
 *     오른쪽 칸(칠판)은 이 파일이 알려 준 회원을 보여 주기만 합니다.
 *   → 기억하는 곳이 하나라서 표와 오른쪽 칸이 서로 엇갈리지 않습니다.
 *
 * [왜 templates 인가]
 * - organisms(표, 이용 제한 칸)를 조합해서 화면 배치를 정하는 부품이라 templates 에 둡니다.
 * - 팀 규칙: templates 는 상태와 상호작용이 필요한 경우에만 Client Component 로 둡니다. (features/README.md)
 *
 * [작동 순서]
 * 1) 페이지(members/page.tsx)가 임시 회원 목록을 members 로 넘겨줍니다. — 6번 단계
 * 2) useState 로 "지금 고른 회원 번호"를 기억할 상자를 만듭니다. 처음에는 null(아무도 안 고름)
 * 3) 표에 3가지를 넘겨줍니다: 회원 목록 / 지금 고른 번호 / 고르면 부를 함수(handleSelectMember)
 * 4) 표에서 [이용 제한]/[상태 변경]을 누르면 → handleSelectMember(그 회원) 이 불려서
 *    setSelectedMemberId 로 기억 상자를 그 회원 번호로 바꿉니다.
 * 5) 기억 상자가 바뀌면 React가 이 부품을 다시 그립니다 → 표의 고른 줄이 칠해지고, 오른쪽 칸에 그 회원이 나옵니다.
 *
 * [연결점]
 * - 가져다 쓰는 것:
 *     useState ("react" — 컴포넌트의 기억 상자)
 *     AdminMember 타입 (src/features/admin/types/admin-member.ts)
 *     AdminMemberTable (src/features/admin/components/organisms/AdminMemberTable.tsx)
 *     AdminMemberRestrictionPanel (src/features/admin/components/organisms/AdminMemberRestrictionPanel.tsx)
 * - 이 부품을 부르는 것: src/app/(admin)/members/page.tsx — 6번 단계
 * - 의존 방향: templates(이 파일) → organisms(표, 이용 제한 칸). 반대로는 가져다 쓰지 않습니다.
 *
 * [Client Component]
 * - 맨 위 "use client" = 이 부품은 브라우저에서도 실행된다는 표시입니다.
 * - useState(기억 상자)와 클릭에 반응하는 일은 브라우저에서만 할 수 있어서 필요합니다.
 * - 팀 규칙대로 'use client' 는 꼭 필요한 이 묶음 부품에만 붙였습니다. (페이지는 서버 그대로)
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 브라우저에서도 실행되는 Client Component 라는 표시. 반드시 파일 맨 위 코드 줄에 있어야 합니다.
"use client";

// useState: React가 주는 "기억 상자" 만들기 도구 (값이 바뀌면 화면을 다시 그려 줌)
import { useState } from "react";
// 회원 한 명의 "모양(타입)"
import type { AdminMember } from "@/features/admin/types/admin-member";
// 회원 표 (organisms)
import { AdminMemberTable } from "@/features/admin/components/organisms/AdminMemberTable";
// 이용 제한 / 해제 칸 (organisms)
import { AdminMemberRestrictionPanel } from "@/features/admin/components/organisms/AdminMemberRestrictionPanel";

// 이 부품이 받는 값(props)의 모양: members = 회원 목록
type AdminMembersTemplateProps = Readonly<{
  members: AdminMember[];
}>;

// 이름 붙여 내보내기: 페이지에서 import { AdminMembersTemplate } 로 가져다 씁니다.
export function AdminMembersTemplate({ members }: AdminMembersTemplateProps) {
  // 기억 상자 만들기
  // selectedMemberId: 지금 상자에 든 값 (지금 고른 회원 번호)
  // setSelectedMemberId: 상자 값을 바꾸는 함수 (바꾸면 화면이 다시 그려짐)
  // useState<string | null>(null): 상자에는 글자(번호) 또는 null 이 들어가고, 처음 값은 null(아무도 안 고름)
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  // 기억한 번호로, 회원 목록에서 그 회원을 찾습니다.
  // .find(): 목록에서 조건에 맞는 첫 번째 것을 찾아 줌 (없으면 undefined)
  // ?? null: 못 찾았으면(undefined) null 로 바꿈 → 오른쪽 칸은 member 로 AdminMember 또는 null 만 받기 때문
  const selectedMember = members.find((member) => member.id === selectedMemberId) ?? null;

  // 표에서 버튼이 눌리면 불릴 함수: 그 회원의 번호를 기억 상자에 넣습니다.
  function handleSelectMember(member: AdminMember) {
    setSelectedMemberId(member.id);
  }

  return (
    // 화면 배치: 큰 화면(xl, 1280px 이상)에서는 왼쪽 표 + 오른쪽 칸(320px)을 나란히,
    // 작은 화면에서는 위아래로 쌓음 (grid = 바둑판 배치)
    // gap-6: 사이 간격 24px, items-start: 두 칸의 위쪽을 맞춤 (오른쪽 칸이 표 높이만큼 늘어나지 않게)
    // ★ 변경 (Issue #38): grid-cols-[minmax(0,1fr)] 추가 — 작은 화면(위아래로 쌓일 때)의 한 칸도 "필요하면 0까지 줄어들 수 있게"
    //   이게 없으면 칸이 안의 넓은 표만큼 늘어나 700px 화면에서 페이지가 1086px 로 넘쳤습니다. 이제 표는 표 안에서만 옆 스크롤
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      {/* 왼쪽: 회원 표. 고른 번호와 "고르면 부를 함수"를 넘겨줌 */}
      <AdminMemberTable
        members={members}
        selectedMemberId={selectedMemberId}
        onSelectMember={handleSelectMember}
      />

      {/* 오른쪽: 이용 제한 / 해제 칸. 지금 고른 회원(없으면 null)을 넘겨줌 */}
      <AdminMemberRestrictionPanel member={selectedMember} />
    </div>
  );
}
