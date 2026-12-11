/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/notifications/page.tsx
 * 화면: 관리자 알림 관리 (브라우저 주소 /notifications)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 사이드바 "알림 관리" 화면입니다. 조립만 합니다.
 * - 탭 알림 템플릿(Figma 13) 과 발송 내역(Figma 14) 은 AdminNotificationsTemplate 안에 있습니다.
 * - 이 파일이 생기기 전에는 사이드바 메뉴가 404 였습니다.
 *
 * [Server Component]
 * - 'use client' 없음. 클릭은 묶음 부품 안에서만.
 *
 * ★ 변경 (2026-12-01, Claude — #58 작은 수정): [작동 순서]·[연결점] 과 줄 주석을 채움. 코드는 그대로
 *
 * ★ 변경 (2026-12-04, 새 Admin #15 — 알림 템플릿 검색 조건 유지): 주소 뒤 검색 조건(searchParams, 예 ?type=…&channel=EMAIL)을
 *   await 로 꺼내 utils/admin-notification-search.ts 의 parseNotificationTemplateSearch 로 정리한 뒤 묶음 부품에 넘깁니다.
 *   Next.js 16 에서 searchParams 는 Promise 입니다 (다른 관리자 목록 화면과 같은 방식).
 *   잘못된 값은 그 조건만 버리고("전체"), 발송 내역 탭의 검색 값은 주소에서 읽지 않습니다.
 *
 * [작동 순서]
 * 1) 사이드바 "알림 관리" → 루트 틀 → 관리자 틀(사이드바 강조) → 이 파일
 * 2) 임시 템플릿 5줄·발송 6줄을 묶음 부품에 넘김. 탭 제목 "알림 관리 | NIRVANA"
 *    ★ 변경: + 주소에서 읽은 템플릿 검색 조건(templateSearch)도 함께 넘김 → 새로고침해도 검색칸 · 표가 돌아옴
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminNotificationsTemplate (templates), adminNotificationTemplates·adminNotificationDeliveries (data — 임시),
 *   parseNotificationTemplateSearch (utils/admin-notification-search.ts) ★ 변경
 * - 이 파일을 부르는 것: Next.js (주소 /notifications)
 * - 본보기: src/app/(admin)/policies/page.tsx (#56)
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 탭·검색·표 묶음 (유일한 Client Component)
import { AdminNotificationsTemplate } from "@/features/admin/components/templates/AdminNotificationsTemplate";
// 임시 템플릿·발송 내역
import { adminApiFallbackNotice } from "@/features/admin/api/admin-api-notice";
import {
  getAdminNotificationDeliveries,
  getAdminNotificationTemplates,
} from "@/features/admin/api/admin-notification-api";
import {
  adminNotificationDeliveries,
  adminNotificationTemplates,
} from "@/features/admin/data/admin-notifications";
// ★ 변경 (2026-12-04): 주소의 템플릿 검색 조건 정리 도우미
import { parseNotificationTemplateSearch } from "@/features/admin/utils/admin-notification-search";
// ★ 변경 (2026-12-04): 주소 뒤 검색 조건의 모양 (모양만 쓰므로 import type)
import type { AdminSearchParams } from "@/features/admin/utils/admin-search-params";

// ★ 변경 (2026-12-04): Next.js 가 넘겨주는 값 — 주소 뒤 검색 조건 (Promise)
type PageProps = Readonly<{
  searchParams: Promise<AdminSearchParams>;
}>;

// 탭 제목: "알림 관리 | NIRVANA"
export const metadata: Metadata = {
  title: "알림 관리",
};

// ★ 변경 (2026-12-07 — 화면 메모 정리): 개발 · 검토용 메모(DB 표 이름 · Figma · 팀 확인 · 임시 상태)를 화면에서 빼고,
//   관리자에게 필요한 안내만 짧게 남김. 뺀 메모는 아래 주석에 그대로 보관 (화면에는 안 보임)
// 아래 규칙 안내 (관리자용)
const ruleNotes = [
  "알림 템플릿은 유형과 채널 조합마다 하나만 만들 수 있습니다.",
  "채널은 앱 알림·이메일·문자 세 가지입니다.",
  // ★ 변경 (2026-12-11, #102): "발송 내역은 조회만 할 수 있습니다." 삭제 — 이제 [상세] · [재발송] · 수동 이메일이 있음
];
// [화면에서 뺀 개발 메모 — 보관]
// - 템플릿 유일 규칙: DB notificationTemplates typeCode + channel
// - 웹 푸시는 DDL 에 없어 만들지 않음 (NTF-054, 후순위)
// - 알림 유형 이름(예약 확정 등)은 Figma 예시. DDL 에 코드 목록 없음 — 팀 확인 필요
// - Figma 예약 취소 줄은 웹 푸시라 그 줄만 임시로 이메일에 둠 — 팀 확인 필요
// - QnA 답변 등록 줄은 QnA 표가 없어 만들지 않음
// - 사용 중지 · 저장은 화면 안에서만 바뀌고 새로고침하면 임시 데이터로 (API 연결 전)

// 이 주소의 화면
// ★ 변경 (2026-12-04): async — searchParams(Promise)를 await 로 꺼내기 위해
export default async function AdminNotificationsPage({ searchParams }: PageProps) {
  // ★ 변경: 주소의 템플릿 검색 조건 → 정리된 조건 (임시 템플릿에 있는 유형 · 채널 3가지 · yes/no 만, 나머지는 "전체")
  const templateSearch = parseNotificationTemplateSearch(
    await searchParams,
    adminNotificationTemplates,
  );
  const templatesResult = await getAdminNotificationTemplates();
  const deliveriesResult = await getAdminNotificationDeliveries();
  const templates =
    templatesResult.kind === "ok" ? templatesResult.data : adminNotificationTemplates;
  const deliveries =
    deliveriesResult.kind === "ok" ? deliveriesResult.data : adminNotificationDeliveries;
  const templateFallback = adminApiFallbackNotice(templatesResult, "알림 템플릿");
  const deliveryFallback = adminApiFallbackNotice(deliveriesResult, "알림 발송 내역");
  const apiConnected = templatesResult.kind === "ok" && deliveriesResult.kind === "ok";

  return (
    // 본문: 여백 32px, 위에서 아래로(사이 24px)
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (Figma 글자 "알림 관리") */}
      <h1 className="text-display-30 font-bold text-ink">알림 관리</h1>
      {templateFallback ? (
        <p role="status" className="text-label-13 text-muted">
          {templateFallback}
        </p>
      ) : null}
      {deliveryFallback ? (
        <p role="status" className="text-label-13 text-muted">
          {deliveryFallback}
        </p>
      ) : null}
      {/* 탭(알림 템플릿·발송 내역) + 검색줄 + 표 */}
      {/* ★ 변경 (2026-12-04): templateSearch = 주소에서 읽은 템플릿 검색 조건 (검색칸에 다시 채우고 표를 거름) */}
      <AdminNotificationsTemplate
        key={templates.map((item) => `${item.id}:${item.active}`).join(",")}
        templates={templates}
        deliveries={deliveries}
        templateSearch={templateSearch}
        apiConnected={apiConnected}
        // ★ 변경 (#102): 발송 목록이 서버 값인지 (임시 목록이면 [상세] 잠금)
        deliveriesConnected={deliveriesResult.kind === "ok"}
      />
      {/* 규칙 안내 */}
      <ul className="flex flex-col gap-1 text-label-12 text-muted">
        {ruleNotes.map((note) => (
          <li key={note}>· {note}</li>
        ))}
      </ul>
    </main>
  );
}
