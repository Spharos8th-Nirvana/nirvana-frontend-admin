/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/utils/admin-notification-search.ts
 * 화면: 관리자 알림 관리 (/notifications) "알림 템플릿" 탭의 검색줄 → 템플릿 표
 * ─────────────────────────────────────────────────────────────
 *
 * ★ 새 파일 (2026-12-04, 새 Admin #15 — 알림 템플릿 검색 조건 유지)
 *
 * [이 파일은 무엇인가]
 * - "알림 템플릿" 탭의 검색 조건(알림 유형 · 발송 채널 · 사용 여부)을 주소에 적고 읽는 "도우미 함수" 3개입니다.
 *   ① parseNotificationTemplateSearch: 주소의 글자 → 검색 조건 (모르는 값은 그 조건만 버리고 "전체")
 *   ② toNotificationTemplateQuery: 검색 조건 → 주소 뒤에 붙일 글자 (빈 조건은 빼고, 모두 전체면 빈 글자 "")
 *   ③ filterNotificationTemplates: 검색 조건 → 맞는 템플릿만 남김
 * - 화면(JSX)은 없습니다. 그래서 서버(page.tsx)와 브라우저(AdminNotificationsTemplate) 양쪽에서 씁니다.
 *
 * [왜 주소에 조건을 붙이나]
 * - [검색]을 누르면 주소가 /notifications?type=…&channel=…&active=… 로 바뀝니다.
 *   새로고침하거나 같은 주소를 다시 열어도 검색칸과 결과가 그대로 돌아옵니다. (다른 관리자 목록 화면과 같은 방식)
 * - "발송 내역" 탭의 검색은 주소에 넣지 않습니다. 수신자(사람을 가리키는 값)가
 *   주소 · 브라우저 방문 기록 · 서버 기록에 남지 않게 하려는 것입니다. (사용자 결정 2026-12-04)
 *
 * [주소 이름표 — 무엇이 어떤 이름으로 들어가나]
 * - type    = 알림 유형 (예: 예약 확정 — 임시 데이터에 있는 유형 글자만 받음)
 * - channel = 발송 채널 IN_APP(앱 알림) · EMAIL(이메일) · SMS(문자)
 * - active  = yes(사용) · no(미사용)  ← 검색칸 ▼ 가 원래 쓰던 값 그대로
 *
 * [값의 출처]
 * - 채널 3가지: DDL notificationTemplates.channel (types/admin-notification.ts 의 이름표와 같음)
 * - 유형: DDL typeCode 는 값 목록이 없어서, 임시 데이터에 실제로 있는 유형 글자만 허락합니다 (팀 확인 필요)
 * - 사용 여부: DDL active(true/false) 를 검색칸에서는 yes/no 로 씀
 *
 * [작동 순서]
 * 1) page.tsx(서버)가 주소의 조건을 parseNotificationTemplateSearch 로 정리해 묶음 부품에 넘깁니다.
 * 2) 묶음 부품이 그 조건을 검색칸에 채우고, filterNotificationTemplates 로 표를 거릅니다.
 * 3) [검색]을 누르면 toNotificationTemplateQuery 로 새 주소를 만들어 이동합니다 → 다시 1)
 *
 * [연결점]
 * - 가져다 쓰는 것: pickParam · AdminSearchParams (utils/admin-search-params.ts),
 *   채널 이름표 · 템플릿 모양 (types/admin-notification.ts)
 * - 이 파일을 쓰는 곳: src/app/(admin)/notifications/page.tsx, templates/AdminNotificationsTemplate.tsx
 * - 본보기: utils/admin-member-search.ts (회원 검색 — 주소로 조건을 남기는 같은 방식)
 *
 * [Server / Client]
 * - 'use client' 없음. 함수만 있어서 서버 · 브라우저 어디서나 쓸 수 있습니다.
 * ─────────────────────────────────────────────────────────────
 */

// 주소 조건 도우미: 주소 값 모양(AdminSearchParams)과 "허락된 값만 꺼내기"(pickParam)
import { type AdminSearchParams, pickParam } from "@/features/admin/utils/admin-search-params";
// 채널 이름표(값)와 채널 · 템플릿 모양(type)
import {
  adminNotificationChannelLabels,
  type AdminNotificationChannel,
  type AdminNotificationTemplate,
} from "@/features/admin/types/admin-notification";

// 템플릿 검색 조건의 모양: 유형(""=전체) / 채널(""=전체) / 사용 여부("yes"·"no", ""=전체)
// Readonly: 받은 조건을 고치지 않는다는 약속 (고칠 때는 새 조건을 만듦)
export type AdminNotificationTemplateSearch = Readonly<{
  typeCode: string;
  channel: "" | AdminNotificationChannel;
  active: "" | "yes" | "no";
}>;

// 채널 코드 3가지 목록: 이름표 { IN_APP: "앱 알림", … } 에서 코드만 꺼냄 → ["IN_APP", "EMAIL", "SMS"]
const channelCodes = Object.keys(adminNotificationChannelLabels) as AdminNotificationChannel[];
// 사용 여부로 받는 값 2가지 (검색칸 ▼ 의 value 와 같음)
const activeValues = ["yes", "no"] as const;

// ① 주소 → 검색 조건. 조건마다 따로 검사해서, 잘못된 값이 들어온 조건만 "전체"("")가 됩니다.
//    templates: 지금 있는 템플릿 목록 — 여기에 실제로 있는 유형 글자만 type 으로 받기 위해 넘겨받음
export function parseNotificationTemplateSearch(
  params: AdminSearchParams,
  templates: readonly AdminNotificationTemplate[],
): AdminNotificationTemplateSearch {
  // 목록에 있는 유형 글자를 겹치지 않게 모음 (Set = 같은 값은 한 번만) — 검색칸 ▼ 선택지와 같은 목록
  const typeCodes = [...new Set(templates.map((item) => item.typeCode))];
  return {
    // pickParam: 주소 값이 허락된 목록에 있으면 그 값, 없거나 모르는 값이면 "" (= 그 조건 무시)
    typeCode: pickParam(params, "type", typeCodes),
    channel: pickParam(params, "channel", channelCodes),
    active: pickParam(params, "active", activeValues),
  };
}

// ② 검색 조건 → 주소 뒤에 붙일 글자. 예: { typeCode: "예약 확정", channel: "EMAIL", active: "" } → "type=예약+확정&channel=EMAIL"
//    빈 조건(전체)은 아예 넣지 않아서, 모두 전체면 "" → 주소는 /notifications (전체 목록)
export function toNotificationTemplateQuery(search: AdminNotificationTemplateSearch): string {
  // URLSearchParams: 한글 · 띄어쓰기 같은 글자를 주소에 넣을 수 있는 모양으로 바꿔 주는 브라우저 · Node 기본 도구
  const params = new URLSearchParams();
  if (search.typeCode !== "") params.set("type", search.typeCode);
  if (search.channel !== "") params.set("channel", search.channel);
  if (search.active !== "") params.set("active", search.active);
  return params.toString();
}

// ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지)
// ②-2 검색 조건 → 주소 뒤에 그대로 붙일 글자. 예: "?channel=EMAIL", 모두 전체면 ""
//    목록 표의 [수정] · [+ 템플릿 추가] 링크와, 편집 화면의 "돌아갈 목록 주소"에 씀 (공지의 noticeSearchSuffix 와 같은 역할)
export function notificationTemplateSearchSuffix(search: AdminNotificationTemplateSearch): string {
  const query = toNotificationTemplateQuery(search);
  return query === "" ? "" : `?${query}`;
}

// ③ 검색 조건 → 맞는 템플릿만. 규칙은 바꾸기 전(묶음 부품 안에 있던 것)과 똑같습니다.
//    조건이 빈 값("")이면 그 조건은 건너뜀
export function filterNotificationTemplates(
  rows: readonly AdminNotificationTemplate[],
  search: AdminNotificationTemplateSearch,
): AdminNotificationTemplate[] {
  return rows.filter((item) => {
    // 유형이 다르면 뺌
    if (search.typeCode !== "" && item.typeCode !== search.typeCode) return false;
    // 채널이 다르면 뺌
    if (search.channel !== "" && item.channel !== search.channel) return false;
    // "사용"만 볼 때 미사용 줄은 뺌 / "미사용"만 볼 때 사용 줄은 뺌
    if (search.active === "yes" && !item.active) return false;
    if (search.active === "no" && item.active) return false;
    return true;
  });
}
