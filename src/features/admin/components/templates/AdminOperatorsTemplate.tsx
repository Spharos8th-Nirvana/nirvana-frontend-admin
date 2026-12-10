/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminOperatorsTemplate.tsx
 * 화면: 관리자 운영자 및 사찰 관리 (/operators) → [운영자 신청] 탭의 "신청 표 + 입점 신청 검토 칸" 묶음
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 왼쪽 신청 표(AdminOperatorApplicationTable)와 오른쪽 검토 칸(AdminOperatorApplicationReviewPanel)을 나란히 놓는 묶음 부품입니다.
 * - "지금 고른 신청이 무엇인지"를 이 파일 한 곳에서만 기억합니다. (학교 비유: 선생님)
 *     표(학생)는 [검토]가 눌리면 "이 신청이요!" 하고 알리기만 하고,
 *     오른쪽 칸(칠판)은 이 파일이 알려 준 신청을 보여 주기만 합니다.
 *   → 기억하는 곳이 하나라서 표와 오른쪽 칸이 서로 엇갈리지 않습니다. (회원 관리 AdminMembersTemplate 와 같은 방식)
 * - 고른 신청은 "화면 안에서만" 기억합니다. 새로고침하면 처음(아무것도 안 고름)으로 돌아가는 것이 정상입니다. (저장 없음, Issue #20)
 *
 * [왜 templates 인가]
 * - organisms(신청 표, 검토 칸)를 조합해서 화면 배치를 정하는 부품이라 templates 에 둡니다.
 * - 팀 규칙: templates 는 상태와 상호작용이 필요한 경우에만 Client Component 로 둡니다. (features/README.md)
 *
 * [화면 배치 — Figma "4. 운영자 및 사찰 관리"]
 * - 큰 화면: 왼쪽 신청 표(넓게) + 오른쪽 검토 칸(좁게, 320px) 을 나란히 (회원 관리와 같은 비율)
 * - 작은 화면: 표 아래에 검토 칸을 쌓음
 *
 * [작동 순서]
 * 1) 페이지(src/app/(admin)/operators/page.tsx — 파일 8)가 임시 신청 목록을 applications 로 넘겨줍니다.
 * 2) useState 로 "지금 고른 신청 번호"를 기억할 상자를 만듭니다. 처음에는 null(아무것도 안 고름)
 * 3) 표에 3가지를 넘겨줍니다: 신청 목록 / 지금 고른 번호 / 고르면 부를 함수(handleSelectApplication)
 * 4) 표에서 [검토]를 누르면 → handleSelectApplication(그 신청) 이 불려서
 *    setSelectedApplicationId 로 기억 상자를 그 신청 번호로 바꿉니다.
 * 5) 기억 상자가 바뀌면 React가 이 부품을 다시 그립니다 → 표의 고른 줄이 칠해지고, 오른쪽 칸에 그 신청이 나옵니다.
 *
 * [연결점]
 * - 가져다 쓰는 것:
 *     useState ("react" — 컴포넌트의 기억 상자)
 *     AdminOperatorApplication 타입 (src/features/admin/types/admin-operator-application.ts — 파일 1)
 *     AdminOperatorApplicationTable (src/features/admin/components/organisms/AdminOperatorApplicationTable.tsx — 파일 5)
 *     AdminOperatorApplicationReviewPanel (src/features/admin/components/organisms/AdminOperatorApplicationReviewPanel.tsx — 파일 6)
 * - 이 부품을 부르는 것: src/app/(admin)/operators/page.tsx (파일 8)
 * - 의존 방향: templates(이 파일) → organisms(표, 검토 칸). 반대로는 가져다 쓰지 않습니다.
 * - 본보기로 삼은 코드: src/features/admin/components/templates/AdminMembersTemplate.tsx
 * - 이름: "AdminOperators" + Template — 나중에 [등록 사찰] 탭도 이 화면(운영자 및 사찰 관리)에 들어오기 때문에
 *   화면 전체 이름으로 지었습니다. (등록 사찰 탭을 만들 때 이 파일에 탭 전환을 넣을지 다시 정함)
 *
 * [Client Component]
 * - 맨 위 "use client" = 이 부품은 브라우저에서도 실행된다는 표시입니다.
 * - useState(기억 상자)와 클릭에 반응하는 일은 브라우저에서만 할 수 있어서 필요합니다.
 * - 팀 규칙대로 'use client' 는 꼭 필요한 이 묶음 부품에만 붙였습니다. (페이지·탭·검색줄은 서버 그대로)
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 브라우저에서도 실행되는 Client Component 라는 표시. 반드시 파일 맨 위 코드 줄에 있어야 합니다.
"use client";

// useState: React가 주는 "기억 상자" 만들기 도구 (값이 바뀌면 화면을 다시 그려 줌)
import { useState } from "react";
// 신청 한 건의 "모양(타입)" (모양만 쓰므로 import type)
import type { AdminOperatorApplication } from "@/features/admin/types/admin-operator-application";
// 신청 표 (organisms — 파일 5)
import { AdminOperatorApplicationTable } from "@/features/admin/components/organisms/AdminOperatorApplicationTable";
// 입점 신청 검토 칸 (organisms — 파일 6)
import { AdminOperatorApplicationReviewPanel } from "@/features/admin/components/organisms/AdminOperatorApplicationReviewPanel";

// 이 부품이 받는 값(props)의 모양: applications = 신청 목록
// Readonly: 받은 값을 이 부품 안에서 함부로 바꾸지 못하게 막음
type AdminOperatorsTemplateProps = Readonly<{
  applications: AdminOperatorApplication[];
  apiConnected: boolean;
}>;

// 이름 붙여 내보내기: 페이지에서 import { AdminOperatorsTemplate } 로 가져다 씁니다.
export function AdminOperatorsTemplate({
  applications,
  apiConnected,
}: AdminOperatorsTemplateProps) {
  // 기억 상자 만들기
  // selectedApplicationId: 지금 상자에 든 값 (지금 고른 신청 번호)
  // setSelectedApplicationId: 상자 값을 바꾸는 함수 (바꾸면 화면이 다시 그려짐)
  // useState<string | null>(null): 상자에는 글자(번호) 또는 null 이 들어가고, 처음 값은 null(아무것도 안 고름)
  const [selectedApplicationId, setSelectedApplicationId] = useState<string | null>(null);

  // 기억한 번호로, 신청 목록에서 그 신청을 찾습니다.
  // .find(): 목록에서 조건에 맞는 첫 번째 것을 찾아 줌 (없으면 undefined)
  // ?? null: 못 찾았으면(undefined) null 로 바꿈 → 오른쪽 칸은 application 으로 신청 또는 null 만 받기 때문
  const selectedApplication =
    applications.find((application) => application.id === selectedApplicationId) ?? null;

  // 표에서 [검토]가 눌리면 불릴 함수: 그 신청의 번호를 기억 상자에 넣습니다.
  function handleSelectApplication(application: AdminOperatorApplication) {
    setSelectedApplicationId(application.id);
  }

  return (
    // 화면 배치: 큰 화면(xl, 1280px 이상)에서는 왼쪽 표 + 오른쪽 칸(320px)을 나란히,
    // 작은 화면에서는 위아래로 쌓음 (grid = 바둑판 배치)
    // minmax(0,1fr): 표 칸이 남는 너비를 모두 쓰되, 표가 넓어도 오른쪽 칸을 밀어내지 않게 (표는 안에서 옆 스크롤)
    // gap-6: 사이 간격 24px, items-start: 두 칸의 위쪽을 맞춤 (오른쪽 칸이 표 높이만큼 늘어나지 않게)
    // ★ 변경 (Issue #38): grid-cols-[minmax(0,1fr)] 추가 — 작은 화면(위아래로 쌓일 때)의 한 칸도 "필요하면 0까지 줄어들 수 있게"
    //   이게 없으면 칸이 안의 넓은 표만큼 늘어나 700px 화면에서 페이지가 923px 로 넘쳤습니다. 이제 표는 표 안에서만 옆 스크롤
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      {/* 왼쪽: 신청 표. 신청 목록, 고른 번호, "고르면 부를 함수"를 넘겨줌 */}
      <AdminOperatorApplicationTable
        applications={applications}
        selectedApplicationId={selectedApplicationId}
        onSelectApplication={handleSelectApplication}
      />

      {/* 오른쪽: 입점 신청 검토 칸. 지금 고른 신청(없으면 null)을 넘겨줌 */}
      <AdminOperatorApplicationReviewPanel
        application={selectedApplication}
        apiConnected={apiConnected}
      />
    </div>
  );
}
