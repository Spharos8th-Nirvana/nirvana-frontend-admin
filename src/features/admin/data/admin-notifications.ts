/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/data/admin-notifications.ts
 * 화면: 관리자 알림 관리의 임시 데이터
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - API 가 생기기 전, 화면이 보여줄 임시 템플릿과 임시 발송 내역입니다.
 * - 새로고침하면 이 값으로 돌아갑니다. 화면에서 바꾼 사용 여부는 저장되지 않습니다.
 *
 * [임시라는 표시]
 * - 알림 유형 글자는 Figma 13 예시입니다. DDL 에 유형 코드 목록이 없습니다.
 * - Figma "예약 취소" 줄의 채널은 웹 푸시입니다. 웹 푸시는 ENUM 에 없어 그 줄은 이메일로 두었습니다. 팀 확인 필요.
 * - Figma "QnA 답변 등록" 줄은 QnA 표가 DDL 에 없어 만들지 않았습니다.
 * - "예약 확정 · 앱 알림" 은 Figma 예시에 없고, 채널 ENUM 의 IN_APP 을 보여 주려고 넣었습니다.
 * - 수신자 글자(rcv-0001)는 가짜입니다. 실제 회원 UUID 가 아닙니다.
 *
 * ★ 변경 (2026-12-01, Claude — #58 작은 수정): [작동 순서]·[연결점]·[Server/Client Component] 와 줄 주석을 채움. 값은 그대로
 *
 * [작동 순서]
 * 1) 이 파일이 임시 템플릿 5줄과 임시 발송 내역 6줄을 내보냅니다.
 * 2) 목록 페이지(notifications/page.tsx)가 두 목록을 묶음 부품에 넘기고,
 *    수정 페이지(notifications/[id]/edit/page.tsx)가 주소의 id 로 템플릿 하나를 찾습니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminNotificationTemplate·AdminNotificationDelivery 모양 (types/admin-notification.ts)
 * - 이 데이터를 쓰는 곳: src/app/(admin)/notifications/page.tsx, src/app/(admin)/notifications/[id]/edit/page.tsx
 *
 * [Server/Client Component]
 * - 해당 없음. 값만 담긴 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 템플릿·발송 한 줄의 모양만 가져옵니다 (import type)
import type {
  AdminNotificationDelivery,
  AdminNotificationTemplate,
} from "@/features/admin/types/admin-notification";

// 임시 템플릿. id 는 화면 주소(/notifications/ntf-001/edit)에 씁니다.
export const adminNotificationTemplates: AdminNotificationTemplate[] = [
  // ① 예약 확정 · 이메일 · 사용 (Figma 첫 줄)
  {
    id: "ntf-001",
    typeCode: "예약 확정",
    channel: "EMAIL",
    title: "예약이 확정되었습니다",
    content: "{예약자} 님, {프로그램명} 예약이 확정되었습니다.",
    active: true,
    updatedAt: "2026.11.20",
  },
  // ② 결제·입금 안내 · 문자 · 사용 (Figma 둘째 줄)
  {
    id: "ntf-002",
    typeCode: "결제·입금 안내",
    channel: "SMS",
    title: "입금 안내",
    content: "{예약자} 님, {결제 금액} 을 {입금 기한} 까지 입금해 주세요.",
    active: true,
    updatedAt: "2026.11.21",
  },
  // ③ 예약 취소 · Figma 는 웹 푸시 → DDL 에 없어 임시로 이메일 (팀 확인 필요)
  {
    id: "ntf-003",
    typeCode: "예약 취소",
    channel: "EMAIL",
    title: "예약이 취소되었습니다",
    content: "{예약자} 님, {프로그램명} 예약이 취소되었습니다.",
    active: true,
    updatedAt: "2026.11.22",
  },
  // ④ 마케팅·이벤트 · 이메일 · 미사용 (Figma 넷째 줄)
  {
    id: "ntf-004",
    typeCode: "마케팅·이벤트",
    channel: "EMAIL",
    title: "이번 주 템플스테이",
    content: "{사찰명} 의 새 프로그램을 안내합니다.",
    active: false,
    updatedAt: "2026.11.18",
  },
  // ⑤ 예약 확정 · 앱 알림 — Figma 에 없는 줄, DDL 채널 IN_APP 을 보여 주려고 넣음
  {
    id: "ntf-005",
    typeCode: "예약 확정",
    channel: "IN_APP",
    title: "예약이 확정되었습니다",
    content: "{프로그램명} 예약이 확정되어 알림함에 남았습니다.",
    active: true,
    updatedAt: "2026.11.23",
  },
];

// 임시 발송 내역. 상태 4가지(대기·성공·실패·건너뜀)가 한 번씩은 나오게 둡니다.
export const adminNotificationDeliveries: AdminNotificationDelivery[] = [
  // 성공 · 이메일
  {
    id: "dlv-001",
    createdAt: "2026.11.26 09:12",
    receiverLabel: "rcv-0001",
    channel: "EMAIL",
    status: "SUCCESS",
    failureReason: null,
    sentAt: "2026.11.26 09:12",
  },
  // 성공 · 문자
  {
    id: "dlv-002",
    createdAt: "2026.11.26 09:40",
    receiverLabel: "rcv-0002",
    channel: "SMS",
    status: "SUCCESS",
    failureReason: null,
    sentAt: "2026.11.26 09:40",
  },
  // 실패 · 문자 → 실패 원인 칸에 글자 (Figma 예시 글자)
  {
    id: "dlv-003",
    createdAt: "2026.11.26 10:05",
    receiverLabel: "rcv-0003",
    channel: "SMS",
    status: "FAILED",
    failureReason: "발송 실패 원인",
    sentAt: null,
  },
  // 대기 · 앱 알림 → 성공 시각 없음
  {
    id: "dlv-004",
    createdAt: "2026.11.26 10:20",
    receiverLabel: "rcv-0004",
    channel: "IN_APP",
    status: "PENDING",
    failureReason: null,
    sentAt: null,
  },
  // 성공 · 앱 알림
  {
    id: "dlv-005",
    createdAt: "2026.11.26 11:02",
    receiverLabel: "rcv-0005",
    channel: "IN_APP",
    status: "SUCCESS",
    failureReason: null,
    sentAt: "2026.11.26 11:03",
  },
  // 건너뜀 · 이메일 → 템플릿 없음·비활성 (DDL SKIPPED, Figma 에 없는 상태)
  {
    id: "dlv-006",
    createdAt: "2026.11.26 11:30",
    receiverLabel: "rcv-0006",
    channel: "EMAIL",
    status: "SKIPPED",
    failureReason: "템플릿 없음·비활성",
    sentAt: null,
  },
];
