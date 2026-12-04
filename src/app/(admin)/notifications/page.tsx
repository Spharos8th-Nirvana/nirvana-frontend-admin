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
 * [작동 순서]
 * 1) 사이드바 "알림 관리" → 루트 틀 → 관리자 틀(사이드바 강조) → 이 파일
 * 2) 임시 템플릿 5줄·발송 6줄을 묶음 부품에 넘김. 탭 제목 "알림 관리 | NIRVANA"
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminNotificationsTemplate (templates), adminNotificationTemplates·adminNotificationDeliveries (data — 임시)
 * - 이 파일을 부르는 것: Next.js (주소 /notifications)
 * - 본보기: src/app/(admin)/policies/page.tsx (#56)
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 탭·검색·표 묶음 (유일한 Client Component)
import { AdminNotificationsTemplate } from "@/features/admin/components/templates/AdminNotificationsTemplate";
// 임시 템플릿·발송 내역
import {
  adminNotificationDeliveries,
  adminNotificationTemplates,
} from "@/features/admin/data/admin-notifications";

// 탭 제목: "알림 관리 | NIRVANA"
export const metadata: Metadata = {
  title: "알림 관리",
};

// 아래 규칙 안내 (DDL 과 Figma 가 다른 곳, 만들지 않은 것)
const ruleNotes = [
  "알림 템플릿은 유형·채널마다 하나 (DB notificationTemplates, typeCode + channel 이 겹치면 안 됨)",
  "채널은 앱 알림·이메일·문자만 있습니다. 웹 푸시는 DDL 에 없어 만들지 않았습니다 (NTF-054, 후순위)",
  "알림 유형 이름(예약 확정 등)은 Figma 예시입니다. DDL 에는 코드 목록이 없습니다 — 팀 확인 필요",
  "Figma 예약 취소 줄은 웹 푸시라, 그 줄만 임시로 이메일에 두었습니다 — 팀 확인 필요",
  "QnA 답변 등록 줄은 QnA 표가 없어 만들지 않았습니다",
  "발송 내역은 조회만 합니다. 재발송 버튼은 Figma 메모대로 없습니다 (DB notificationDeliveries)",
  "사용 중지·저장은 화면 안에서만 바뀌고, 새로고침하면 임시 데이터로 돌아갑니다",
];

// 이 주소의 화면
export default function AdminNotificationsPage() {
  return (
    // 본문: 여백 32px, 위에서 아래로(사이 24px)
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (Figma 글자 "알림 관리") */}
      <h1 className="text-display-30 font-bold text-ink">알림 관리</h1>
      {/* 탭(알림 템플릿·발송 내역) + 검색줄 + 표 */}
      <AdminNotificationsTemplate
        templates={adminNotificationTemplates}
        deliveries={adminNotificationDeliveries}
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
