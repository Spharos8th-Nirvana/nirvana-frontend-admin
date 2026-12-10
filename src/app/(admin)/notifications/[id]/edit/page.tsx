/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/notifications/[id]/edit/page.tsx
 * 화면: 알림 템플릿 수정 (주소 /notifications/템플릿번호/edit)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 목록 [수정] 이 새 탭으로 여는 화면입니다. 임시 데이터에서 id 를 찾습니다.
 * - 없는 번호는 404 입니다.
 *
 * [Server Component]
 * - 'use client' 없음. Next.js 16 의 params 는 Promise 라 await 합니다.
 *
 * ★ 변경 (2026-12-01, Claude — #58 작은 수정): [작동 순서]·[연결점] 과 줄 주석을 채움. 코드는 그대로
 *
 * ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지)
 * - 목록에서 넘어온 검색 조건(?type=…&channel=…&active=…)을 읽어 "돌아갈 목록 주소"(listHref)를 만듭니다.
 *   위치 줄의 "알림 관리"와 [취소]가 그 주소로 가서 같은 검색 결과가 보입니다.
 *   조건 없이 직접 열면 listHref = /notifications (전체 목록). 모르는 값은 parseNotificationTemplateSearch 가 버립니다.
 *
 * [작동 순서]
 * 1) 목록 [수정] (새 탭) → 주소 /notifications/<id>/edit
 * 2) await params 로 id 를 꺼내 임시 템플릿에서 찾음. 없으면 notFound() 로 404
 * 3) 찾은 템플릿을 입력 묶음에 넘겨 칸이 그 값으로 채워짐. 탭 제목 "알림 템플릿 수정 | NIRVANA"
 *
 * [연결점]
 * - 가져다 쓰는 것: notFound (Next.js), AdminBreadcrumb, AdminNotificationEditorTemplate, adminNotificationTemplates (data — 임시)
 * - 이 파일을 부르는 것: Next.js (주소 /notifications/<id>/edit), 목록 표의 [수정] 링크
 * - 짝 화면: src/app/(admin)/notifications/new/page.tsx
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 없는 번호면 404 화면을 보여 주는 함수
import { notFound } from "next/navigation";
// 현재 위치 줄
import { AdminBreadcrumb } from "@/features/admin/components/molecules/AdminBreadcrumb";
// 입력 묶음 (유일한 Client Component)
import { AdminNotificationEditorTemplate } from "@/features/admin/components/templates/AdminNotificationEditorTemplate";
// 임시 템플릿 5줄
import { getAdminNotificationTemplate } from "@/features/admin/api/admin-notification-api";
import { adminNotificationTemplates } from "@/features/admin/data/admin-notifications";
// ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): 주소의 템플릿 검색 조건 정리 · 주소 뒤 글자 도우미 (목록 화면과 같은 규칙)
import {
  notificationTemplateSearchSuffix,
  parseNotificationTemplateSearch,
} from "@/features/admin/utils/admin-notification-search";
// ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): 주소 뒤 검색 조건의 모양 (모양만 쓰므로 import type)
import type { AdminSearchParams } from "@/features/admin/utils/admin-search-params";

// 탭 제목: "알림 템플릿 수정 | NIRVANA"
export const metadata: Metadata = {
  title: "알림 템플릿 수정",
};

// 받는 값: params = 주소의 [id] 자리 글자가 담긴 약속(Promise)
type AdminNotificationEditPageProps = Readonly<{
  params: Promise<{ id: string }>;
  // ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): searchParams = 주소 뒤 검색 조건이 담긴 약속(Promise) — 목록에서 넘어온 조건
  searchParams: Promise<AdminSearchParams>;
}>;

export default async function AdminNotificationEditPage({
  params,
  searchParams,
}: AdminNotificationEditPageProps) {
  // 주소의 [id] 글자를 꺼냄 (예: "ntf-004")
  const { id } = await params;
  const detailResult = await getAdminNotificationTemplate(id);
  const template =
    detailResult.kind === "ok"
      ? detailResult.data
      : adminNotificationTemplates.find((item) => item.id === id);
  if (template === undefined) notFound();
  const apiConnected = detailResult.kind === "ok";
  // ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): 주소의 조건 → 돌아갈 목록 주소 (모르는 값은 버림)
  const listHref = `/notifications${notificationTemplateSearchSuffix(
    parseNotificationTemplateSearch(await searchParams, adminNotificationTemplates),
  )}`;

  return (
    // 본문: 여백 32px, 위에서 아래로(사이 24px)
    <main className="flex flex-col gap-6 p-8">
      {/* 현재 위치 줄 */}
      <AdminBreadcrumb
        items={[
          { label: "관리자", href: "/" },
          // ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): "/notifications" → listHref
          { label: "알림 관리", href: listHref },
          { label: "템플릿 수정" },
        ]}
      />
      <h1 className="text-display-30 font-bold text-ink">알림 템플릿 수정</h1>
      {/* 입력 묶음: 찾은 템플릿을 넘김 = 칸이 그 값으로 채워짐 */}
      {/* ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): listHref — [취소]가 돌아갈 목록 주소 */}
      <AdminNotificationEditorTemplate
        listHref={listHref}
        template={template}
        apiConnected={apiConnected}
      />
    </main>
  );
}
