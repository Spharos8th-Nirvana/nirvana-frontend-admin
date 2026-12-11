/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-notification.ts
 * 화면: 관리자 알림 관리 (템플릿 · 발송 내역 · 템플릿 등록·수정) 에서 쓰는 값의 모양
 * ─────────────────────────────────────────────────────────────
 *
 * ★ 변경 (2026-12-01, Claude — #58 작은 수정): 설명 블록에 [작동 순서]·[연결점]·[Server/Client Component] 를 더하고 줄마다 주석을 채움. 코드는 그대로
 *
 * [이 파일은 무엇인가]
 * - 알림 화면이 주고받는 값의 모양(타입)과, 화면에 보일 한글 이름표를 한곳에 둡니다. (붕어빵 틀)
 * - 기준은 DDL notificationTemplates, notificationDeliveries 입니다.
 *   (nirvana_all.sql 의 nirvana_notification)
 *
 * [DDL 에 있는 것]
 * - 템플릿: typeCode, channel(IN_APP·EMAIL·SMS), title, content, active, updatedAt
 * - 발송: createdAt, receiverUuid, maskedAddress, channel, status, failureReason, sentAt
 * - 채널에 WEB_PUSH(웹 푸시)는 없습니다. DDL 주석 "WEB_PUSH는 후순위 (NTF-054)"
 * - 발송 상태: PENDING, SUCCESS, FAILED, SKIPPED
 *
 * [DDL 에 없어서 정하지 않은 것]
 * - typeCode 목록(예약 확정 등)은 VARCHAR(50) 주석 "알림 유형 코드" 뿐이고 값 목록이 없습니다.
 *   화면의 유형 글자는 Figma 13 예시입니다. 코드 목록은 팀 확인 필요.
 * - 치환 값({예약자} 등)은 Figma 13-1 에만 있고 표 칸이 없습니다. 내용 글자에 넣는 버튼으로만 둡니다.
 *
 * [작동 순서]
 * 1) 이 파일이 채널·발송 상태 값의 종류, 템플릿·발송 한 줄의 모양, 입력값 모양, 이름표, 치환 값 목록을 내보냅니다.
 * 2) data/admin-notifications.ts 가 이 모양대로 임시 템플릿·발송 내역을 만듭니다.
 * 3) 표·입력칸·묶음 부품이 코드 값(EMAIL 등)을 이름표로 한글(이메일)로 바꿔 그립니다.
 *
 * [연결점]
 * - 이 모양을 쓰는 곳: data/admin-notifications.ts, organisms/AdminNotificationTemplateTable.tsx,
 *   organisms/AdminNotificationDeliveryTable.tsx, organisms/AdminNotificationEditorFields.tsx,
 *   templates/AdminNotificationsTemplate.tsx, templates/AdminNotificationEditorTemplate.tsx
 * - 본보기: types/admin-policy.ts (#56)
 *
 * [Server/Client Component]
 * - 해당 없음. "모양"과 글자 목록만 있는 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 발송 채널 (DDL ENUM). 웹 푸시는 넣지 않습니다.
// | 는 "또는". 이 세 값 말고 다른 글자(예: "WEB_PUSH")를 넣으면 TypeScript가 오류로 알려 줍니다.
export type AdminNotificationChannel = "IN_APP" | "EMAIL" | "SMS";

// 채널 → 화면 글자. 앱 알림 = IN_APP (알림함). Figma 예시는 "이메일·문자·웹 푸시" 라 앱 알림은 팀 확인 필요.
// Record<A, B> = "A의 값 하나하나마다 B 하나씩 짝지은 목록". 하나라도 빠뜨리면 TypeScript가 알려 줍니다.
export const adminNotificationChannelLabels: Record<AdminNotificationChannel, string> = {
  // 앱 안 알림함 (Figma 에 없는 글자 — 팀 확인 필요)
  IN_APP: "앱 알림",
  // 이메일 (Figma 글자)
  EMAIL: "이메일",
  // 문자 (Figma 글자)
  SMS: "문자",
};

// 템플릿 한 줄 (알림 템플릿 목록 표의 한 줄 + 수정 화면의 처음 값)
// Readonly: 받은 값을 함부로 바꾸지 않는다는 약속 (바꿀 때는 새 값을 만듦)
export type AdminNotificationTemplate = Readonly<{
  // 화면용 번호 (ntf-001). 주소 /notifications/ntf-001/edit 에 씀. DDL uuid 자리 (임시 글자)
  id: string;
  // 알림 유형. DDL typeCode VARCHAR(50) — 값 목록이 없어 Figma 예시 글자 (팀 확인 필요)
  typeCode: string;
  // 발송 채널. DDL channel
  channel: AdminNotificationChannel;
  // 제목. DDL title
  title: string;
  // 내용 ({예약자} 같은 치환 값 글자 포함). DDL content
  content: string;
  // 사용 여부. DDL active (true = 사용, false = 미사용)
  active: boolean;
  // 마지막 수정 날짜 "2026.11.20" (화면 글자, 임시). DDL updatedAt
  updatedAt: string;
}>;

// 발송 상태 (DDL ENUM)
export type AdminNotificationDeliveryStatus = "PENDING" | "SUCCESS" | "FAILED" | "SKIPPED";

// 상태 → 화면 글자. 건너뜀 = SKIPPED (템플릿 없음·비활성, NTF-035). Figma 표 예시는 성공·실패·대기만 있음.
export const adminNotificationStatusLabels: Record<AdminNotificationDeliveryStatus, string> = {
  // 아직 보내기 전 (Figma 글자)
  PENDING: "대기",
  // 보냄 (Figma 글자)
  SUCCESS: "성공",
  // 못 보냄 → 실패 원인 칸에 이유 (Figma 글자)
  FAILED: "실패",
  // 템플릿이 없거나 꺼져 있어 보내지 않음 (DDL 에만 있는 값 — 글자는 판단)
  SKIPPED: "건너뜀",
};

// ★ 변경 (2026-12-11, #102): 발송 상세 = 발송 한 줄 + 알림 유형 · 수정 시각 · 재발송 가능 여부
export type AdminNotificationDeliveryDetail = AdminNotificationDelivery &
  Readonly<{
    typeCode: string | null;
    updatedAt: string | null;
    canResend: boolean;
  }>;

// 발송 한 줄. receiverLabel 은 수신자 UUID 일부(임시). 실제 UUID 는 화면에 그대로 두지 않습니다.
export type AdminNotificationDelivery = Readonly<{
  // 화면용 번호 (dlv-001). 표 key
  id: string;
  // 생성 일시 "2026.11.26 09:12" (화면 글자, 임시). DDL createdAt
  createdAt: string;
  // 수신자 표시 글자 (rcv-0001, 가짜). DDL receiverUuid 자리 — 실제 값은 가려서 보여 줄지 팀 확인 필요
  receiverLabel: string;
  // 채널. DDL channel
  channel: AdminNotificationChannel;
  // 발송 상태. DDL status
  status: AdminNotificationDeliveryStatus;
  // 실패 원인. 실패·건너뜀일 때만, 아니면 null. DDL failureReason
  failureReason: string | null;
  // 최종 성공 시각. 성공일 때만, 아니면 null. DDL sentAt
  sentAt: string | null;
}>;

// 템플릿 수정 칸의 입력값. channel 이 "" 이면 아직 고르지 않은 등록 화면.
export type AdminNotificationFormValues = Readonly<{
  // 알림 유형 (글자 입력)
  typeCode: string;
  // 발송 채널. "" = 아직 안 고름 (등록 화면 처음)
  channel: AdminNotificationChannel | "";
  // 제목
  title: string;
  // 내용
  content: string;
  // 사용 체크
  active: boolean;
}>;

// Figma 13-1 "치환 값 (눌러서 삽입)". DDL 칸이 아니라 내용 글자에 붙이는 예시 글자입니다.
// as const: 이 목록을 바뀌지 않는 글자 목록으로 고정 (각 글자를 정확한 값으로 TypeScript 가 기억)
export const adminNotificationPlaceholders = [
  "{예약자}",
  "{프로그램명}",
  "{사찰명}",
  "{체험일}",
  "{결제 금액}",
  "{입금 기한}",
] as const;

// ★ 변경 (2026-12-11, #102): 수동 이메일 한 통 (Swagger ManualSendRequest)
export type AdminManualEmail = { address: string; subject: string; content: string };

// ★ 변경 (#102): 수동 이메일 글자 수 제한 — Swagger ManualSendRequest maxLength 와 같음 (입력칸 · 서버 검사 둘 다 씀)
export const adminManualEmailLimits = {
  address: 254,
  subject: 200,
  content: 5000,
} as const;

// ★ 변경 (2026-12-11, PR #103 리뷰): 수동 이메일 결과를 모를 때 안내 (Server Action · 화면 AdminManualEmailForm 이 함께 씀)
//   백엔드는 메일을 먼저 보내고 이력을 저장하므로, 이력 저장만 실패하면 메일은 갔는데 발송 내역에 기록이 없을 수 있음
//   → "발송 내역을 확인" 만으로는 부족해서, 받는 분께 도착 여부를 먼저 확인하도록 안내
export const adminManualEmailUnknownMessage =
  "발송 결과를 확인할 수 없습니다. 메일이 이미 도착했을 수 있고, 발송 내역에 기록이 남지 않았을 수도 있습니다. 같은 내용을 다시 보내기 전에 받는 분께 도착했는지 먼저 확인해 주세요.";
