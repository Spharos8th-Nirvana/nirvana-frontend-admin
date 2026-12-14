/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminOperatorsTemplate.tsx
 * 화면: 관리자 운영자 및 사찰 관리 (/operators) → [운영자 신청] 탭의 "신청 표 + 입점 신청 검토 칸" 묶음
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 왼쪽 신청 표(AdminOperatorApplicationTable)와 오른쪽 검토 칸(AdminOperatorApplicationReviewPanel)을 나란히 놓는 묶음 부품입니다.
 *
 * [★ 변경 — 2026-12-11, #96: "지금 고른 신청"을 화면 기억 대신 주소에서 받음]
 * - 예전: 이 파일이 useState 로 "지금 고른 신청 번호"를 기억하고, 표의 [검토] 버튼이 함수로 알려 줬습니다.
 *         그래서 Client Component("use client")였고, 새로고침하면 고른 신청이 사라졌습니다.
 * - 지금: 표의 [검토]가 링크라서 주소가 ?application=<신청 번호> 로 바뀌고,
 *         page.tsx 가 그 번호로 입점 신청 단건 조회 API 를 불러 이 파일에 넘겨줍니다.
 *   → 이 파일은 받은 값을 표와 검토 칸에 나눠 주기만 합니다. 기억하는 것이 없어 "use client" 를 뺐습니다.
 *   → 새로고침하거나 주소를 다른 관리자에게 보내도 같은 신청이 열립니다.
 *
 * [왜 templates 인가]
 * - organisms(신청 표, 검토 칸)를 조합해서 화면 배치를 정하는 부품이라 templates 에 둡니다.
 *
 * [화면 배치 — Figma "4. 운영자 및 사찰 관리"]
 * - 큰 화면: 왼쪽 신청 표(넓게) + 오른쪽 검토 칸(좁게, 320px) 을 나란히 (회원 관리와 같은 비율)
 * - 작은 화면: 표 아래에 검토 칸을 쌓음
 *
 * [작동 순서]
 * 1) page.tsx 가 걸러진 신청 목록, 고른 신청 번호, 고른 신청(단건 조회 결과), 조회 실패 안내, 검색 조건을 넘겨줍니다.
 * 2) 표에는 목록 · 고른 번호 · 검색 조건을 넘깁니다 → 고른 줄이 칠해지고, [검토] 링크가 검색 조건을 유지합니다.
 * 3) 검토 칸에는 고른 신청 · 조회 실패 안내를 넘깁니다 → 신청 정보 또는 안내가 나옵니다.
 *
 * [연결점]
 * - 가져다 쓰는 것:
 *     AdminOperatorApplication 타입 (src/features/admin/types/admin-operator-application.ts — 파일 1)
 *     AdminOperatorApplicationTable (src/features/admin/components/organisms/AdminOperatorApplicationTable.tsx — 파일 5)
 *     AdminOperatorApplicationReviewPanel (src/features/admin/components/organisms/AdminOperatorApplicationReviewPanel.tsx — 파일 6)
 * - 이 부품을 부르는 것: src/app/(admin)/operators/page.tsx (파일 8)
 * - 의존 방향: templates(이 파일) → organisms(표, 검토 칸). 반대로는 가져다 쓰지 않습니다.
 *
 * [Server / Client]
 * - ★ 변경 (#96): 이 파일에는 'use client' 가 없습니다. (기억 상자 · 클릭 함수가 없어짐)
 * - 검토 칸(파일 6)은 반려 사유 입력 · 승인/반려 버튼이 있어 그 파일 안에서 Client Component 입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 입점 신청 검토 칸 (organisms — 파일 6)
import { AdminOperatorApplicationReviewPanel } from "@/features/admin/components/organisms/AdminOperatorApplicationReviewPanel";
// 신청 표 (organisms — 파일 5)
import { AdminOperatorApplicationTable } from "@/features/admin/components/organisms/AdminOperatorApplicationTable";
// 신청 한 건의 "모양(타입)" (모양만 쓰므로 import type)
import type { AdminOperatorApplication } from "@/features/admin/types/admin-operator-application";

// 이 부품이 받는 값(props)의 모양
// Readonly: 받은 값을 이 부품 안에서 함부로 바꾸지 못하게 막음
type AdminOperatorsTemplateProps = Readonly<{
  // 표에 보여 줄 신청 목록 (검색 조건으로 걸러진 것)
  applications: AdminOperatorApplication[];
  // ★ 추가 (#122): 쪽 나누기 — 걸러진 전체 건수 · 지금 쪽(0부터) · 전체 쪽 수 · 한 쪽 건수
  totalCount: number;
  page: number;
  pageCount: number;
  pageSize: number;
  // ★ 변경 (#96): 주소 ?application= 의 신청 번호 (목록에 없거나 안 골랐으면 null) → 표의 고른 줄
  selectedId: string | null;
  // ★ 변경 (#96): 검토 칸에 보여 줄 신청 (단건 조회 결과, 실패면 null)
  selectedApplication: AdminOperatorApplication | null;
  // ★ 변경 (#96): 단건 조회 실패 안내 (없으면 null)
  detailNotice: string | null;
  // ★ 변경 (#96): [검토] 링크가 유지할 검색 조건 (예 { status: "PENDING" })
  searchQuery: Record<string, string>;
  // 서버 목록인지 (false 면 임시 목록 → 승인·반려 저장 잠금)
  apiConnected: boolean;
}>;

// 이름 붙여 내보내기: 페이지에서 import { AdminOperatorsTemplate } 로 가져다 씁니다.
export function AdminOperatorsTemplate({
  applications,
  totalCount,
  page,
  pageCount,
  pageSize,
  selectedId,
  selectedApplication,
  detailNotice,
  searchQuery,
  apiConnected,
}: AdminOperatorsTemplateProps) {
  return (
    // 화면 배치: 큰 화면(xl, 1280px 이상)에서는 왼쪽 표 + 오른쪽 칸(320px)을 나란히,
    // 작은 화면에서는 위아래로 쌓음 (grid = 바둑판 배치)
    // minmax(0,1fr): 표 칸이 남는 너비를 모두 쓰되, 표가 넓어도 오른쪽 칸을 밀어내지 않게 (표는 안에서 옆 스크롤)
    // ★ 변경 (Issue #38): grid-cols-[minmax(0,1fr)] — 작은 화면에서도 칸이 표만큼 늘어나 페이지가 넘치지 않게
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      {/* 왼쪽: 신청 표. ★ 변경 (#96): 함수 대신 검색 조건을 넘김 ([검토]가 링크) */}
      <AdminOperatorApplicationTable
        applications={applications}
        totalCount={totalCount}
        page={page}
        pageCount={pageCount}
        pageSize={pageSize}
        selectedApplicationId={selectedId}
        searchQuery={searchQuery}
      />

      {/* 오른쪽: 입점 신청 검토 칸. 고른 신청(없으면 null) + 단건 조회 실패 안내 */}
      <AdminOperatorApplicationReviewPanel
        application={selectedApplication}
        detailNotice={detailNotice}
        apiConnected={apiConnected}
      />
    </div>
  );
}
