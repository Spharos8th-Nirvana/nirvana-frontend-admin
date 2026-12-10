/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/notifications/new/page.tsx
 * 화면: 알림 템플릿 등록 (주소 /notifications/new, 새 탭)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 목록의 [+ 템플릿 추가] 가 여는 빈 입력 화면입니다. (Figma 13-1)
 * - 저장은 하지 않습니다.
 *
 * ★ 변경 (2026-12-01, Claude — #58 작은 수정): ① 큰 제목을 "알림 템플릿 수정" → "알림 템플릿 등록" 으로 고침 ② [작동 순서]·[연결점] 과 줄 주석을 채움
 *
 * ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지)
 * - 목록에서 넘어온 검색 조건(?type=…&channel=…&active=…)을 읽어 "돌아갈 목록 주소"(listHref)를 만듭니다.
 *   위치 줄의 "알림 관리"와 [취소]가 그 주소로 가서 같은 검색 결과가 보입니다.
 *   조건 없이 직접 열면 listHref = /notifications (전체 목록). 모르는 값은 parseNotificationTemplateSearch 가 버립니다.
 *
 * [작동 순서]
 * 1) 목록의 [+ 템플릿 추가] (새 탭) 또는 주소 /notifications/new
 * 2) 루트 틀 → 관리자 틀(사이드바 "알림 관리" 강조, 주소가 /notifications/ 로 시작) → 이 파일
 * 3) template 을 넘기지 않으므로 입력 묶음이 빈 칸으로 시작. 탭 제목 "알림 템플릿 등록 | NIRVANA"
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminBreadcrumb (molecules, #51), AdminNotificationEditorTemplate (templates)
 * - 이 파일을 부르는 것: Next.js (주소 /notifications/new), 목록 표의 [+ 템플릿 추가] 링크
 * - 짝 화면: src/app/(admin)/notifications/[id]/edit/page.tsx
 *
 * [Server Component]
 * - 'use client' 없음. 입력 반응은 AdminNotificationEditorTemplate 안에서만.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 현재 위치 줄 ("관리자 > 알림 관리 > 템플릿 등록")
import { AdminBreadcrumb } from "@/features/admin/components/molecules/AdminBreadcrumb";
// 입력 묶음 (유일한 Client Component)
import { AdminNotificationEditorTemplate } from "@/features/admin/components/templates/AdminNotificationEditorTemplate";
// ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): 임시 템플릿 목록 — 주소의 유형 값이 실제로 있는지 검사하는 데 씀
import { getAdminNotificationTemplates } from "@/features/admin/api/admin-notification-api";
import { adminNotificationTemplates } from "@/features/admin/data/admin-notifications";
// ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): 주소의 템플릿 검색 조건 정리 · 주소 뒤 글자 도우미 (목록 화면과 같은 규칙)
import {
  notificationTemplateSearchSuffix,
  parseNotificationTemplateSearch,
} from "@/features/admin/utils/admin-notification-search";
// ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): 주소 뒤 검색 조건의 모양 (모양만 쓰므로 import type)
import type { AdminSearchParams } from "@/features/admin/utils/admin-search-params";

// 탭 제목: "알림 템플릿 등록 | NIRVANA"
export const metadata: Metadata = {
  title: "알림 템플릿 등록",
};

// ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): Next.js 가 넘겨주는 값 — 주소 뒤 검색 조건 (Promise)
type AdminNotificationNewPageProps = Readonly<{
  searchParams: Promise<AdminSearchParams>;
}>;

// 이 주소의 화면
// ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): async — searchParams(Promise)를 await 로 꺼내기 위해
export default async function AdminNotificationNewPage({
  searchParams,
}: AdminNotificationNewPageProps) {
  // ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): 주소의 조건 → 돌아갈 목록 주소 (모르는 값은 버림)
  const listHref = `/notifications${notificationTemplateSearchSuffix(
    parseNotificationTemplateSearch(await searchParams, adminNotificationTemplates),
  )}`;
  const templatesResult = await getAdminNotificationTemplates();
  const apiConnected = templatesResult.kind === "ok";
  return (
    // 본문: 여백 32px, 위에서 아래로(사이 24px)
    <main className="flex flex-col gap-6 p-8">
      {/* 현재 위치 줄 */}
      <AdminBreadcrumb
        items={[
          { label: "관리자", href: "/" },
          // ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): "/notifications" → listHref
          { label: "알림 관리", href: listHref },
          { label: "템플릿 등록" },
        ]}
      />
      {/* ★ 변경 (2026-12-01, #58 작은 수정): 제목이 "알림 템플릿 수정" 으로 잘못 나오던 것을 등록 화면에 맞게 "등록" 으로 (탭 제목·현재 위치 줄과 같게) */}
      <h1 className="text-display-30 font-bold text-ink">알림 템플릿 등록</h1>
      {/* 입력 묶음: template 을 안 넘김 = 빈 칸으로 시작 */}
      {/* ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): listHref — [취소]가 돌아갈 목록 주소 */}
      <AdminNotificationEditorTemplate listHref={listHref} apiConnected={apiConnected} />
    </main>
  );
}
