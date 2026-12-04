/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminNotificationsTemplate.tsx
 * 화면: 관리자 알림 관리 (/notifications) 묶음
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 탭 "알림 템플릿"(Figma 13) 과 "발송 내역"(Figma 14) 을 한 주소에서 바꿉니다.
 * - [검색] 을 눌러야 표가 걸러집니다. 값은 화면 안에서만 바뀝니다.
 * - 이 화면에서 'use client' 는 이 파일 하나뿐입니다.
 *
 * [정하지 않은 것]
 * - 페이지 번호·"20개씩" 은 모양만입니다. 임시 줄이 적어서 한 페이지에 다 보여 줍니다.
 * - 재발송 버튼은 Figma 메모대로 만들지 않습니다.
 *
 * ★ 변경 (2026-12-01, Claude — #58 작은 수정): 설명 블록에 [작동 순서]·[연결점] 을 더하고 줄마다 주석을 채움. 코드는 그대로
 *
 * [작동 순서]
 * 1) 페이지가 임시 템플릿·발송 목록을 넘겨줍니다.
 * 2) useState 로 ① 지금 탭 ② 템플릿 목록(사용 여부를 바꾸면 새 목록) ③ 검색칸에 적는 중인 값(draft) ④ [검색]으로 확정한 값(query) 를 기억합니다.
 * 3) 검색칸을 바꾸면 draft 만 바뀌고, [검색](form 제출)을 눌러야 query 로 옮겨져 표가 걸러집니다.
 * 4) 템플릿 표의 [사용 중지]/[사용] → handleToggleActive 가 그 줄 active 를 뒤집음
 *
 * [연결점]
 * - 가져다 쓰는 것: useState, AdminNotificationTemplateTable·AdminNotificationDeliveryTable (organisms),
 *   이름표·모양 (types/admin-notification.ts), SelectField (팀 공용, 쓰기만)
 * - 이 부품을 부르는 곳: src/app/(admin)/notifications/page.tsx
 * - 본보기: templates/AdminFaqsTemplate.tsx (#54)
 *
 * [Client Component]
 * - "use client": 탭·검색값·사용 여부 기억(useState)과 클릭 반응은 브라우저에서만 되므로.
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 Client Component 라는 표시 (맨 위 코드 줄)
"use client";

// 기억 상자
import { useState } from "react";
// 발송 내역 표, 템플릿 표 (organisms)
import { AdminNotificationDeliveryTable } from "@/features/admin/components/organisms/AdminNotificationDeliveryTable";
import { AdminNotificationTemplateTable } from "@/features/admin/components/organisms/AdminNotificationTemplateTable";
// 채널·상태 이름표(값)와 모양(type)
import {
  adminNotificationChannelLabels,
  adminNotificationStatusLabels,
  type AdminNotificationChannel,
  type AdminNotificationDelivery,
  type AdminNotificationDeliveryStatus,
  type AdminNotificationTemplate,
} from "@/features/admin/types/admin-notification";
// 팀 공용 선택칸 (검색줄 ▼)
import SelectField from "@/shared/components/ui/SelectField";

// 받는 값: templates = 템플릿 목록, deliveries = 발송 목록
type AdminNotificationsTemplateProps = Readonly<{
  templates: AdminNotificationTemplate[];
  deliveries: AdminNotificationDelivery[];
}>;

// 탭 두 가지: 알림 템플릿 / 발송 내역
type Tab = "templates" | "deliveries";

// 템플릿 검색 조건: 유형(""=전체) / 채널 / 사용 여부("yes"·"no", ""=전체)
type TemplateQuery = Readonly<{
  typeCode: string;
  channel: "" | AdminNotificationChannel;
  active: "" | "yes" | "no";
}>;

// 발송 검색 조건: 상태 / 채널 / 기간(글자가 들어 있는지) / 수신자(글자가 들어 있는지)
type DeliveryQuery = Readonly<{
  status: "" | AdminNotificationDeliveryStatus;
  channel: "" | AdminNotificationChannel;
  period: string;
  receiver: string;
}>;

// 처음 검색 조건 = 모두 전체(빈 값)
const emptyTemplateQuery: TemplateQuery = { typeCode: "", channel: "", active: "" };
const emptyDeliveryQuery: DeliveryQuery = { status: "", channel: "", period: "", receiver: "" };

// 글자 입력칸 / 칸 이름표 공통 모양
const inputClassName =
  "h-12 w-full rounded-md border border-border bg-white px-3 text-sm text-ink outline-none focus:border-primary";
const labelClassName = "text-label-13 font-bold text-ink";

// 이름 붙여 내보내기
export function AdminNotificationsTemplate({
  templates,
  deliveries,
}: AdminNotificationsTemplateProps) {
  // ① 지금 탭 (처음 = 알림 템플릿)
  const [tab, setTab] = useState<Tab>("templates");
  // ② 템플릿 목록 (사용 여부를 바꾸면 새 목록으로)
  const [templateList, setTemplateList] = useState(templates);
  // ③ 템플릿 검색칸에 적는 중인 값 / ④ [검색]으로 확정한 값
  const [templateDraft, setTemplateDraft] = useState(emptyTemplateQuery);
  const [templateQuery, setTemplateQuery] = useState(emptyTemplateQuery);
  // 발송 검색칸 적는 중인 값 / 확정한 값
  const [deliveryDraft, setDeliveryDraft] = useState(emptyDeliveryQuery);
  const [deliveryQuery, setDeliveryQuery] = useState(emptyDeliveryQuery);

  // 알림 유형 선택지: 목록에 있는 유형 글자를 겹치지 않게 모음 (Set = 같은 값은 한 번만)
  const typeCodes = [...new Set(templateList.map((item) => item.typeCode))];

  // [사용 중지]/[사용]: 그 줄만 active 를 뒤집은 새 목록으로 (화면 안에서만)
  function handleToggleActive(target: AdminNotificationTemplate) {
    setTemplateList((current) =>
      current.map((item) => (item.id === target.id ? { ...item, active: !item.active } : item)),
    );
  }

  // 표에 보일 템플릿: 확정한 검색 조건에 맞는 것만 (조건이 빈 값이면 그 조건은 건너뜀)
  const shownTemplates = templateList.filter((item) => {
    if (templateQuery.typeCode !== "" && item.typeCode !== templateQuery.typeCode) return false;
    if (templateQuery.channel !== "" && item.channel !== templateQuery.channel) return false;
    if (templateQuery.active === "yes" && !item.active) return false;
    if (templateQuery.active === "no" && item.active) return false;
    return true;
  });

  // 표에 보일 발송: 상태·채널은 같은지, 기간·수신자는 그 글자가 들어 있는지 (includes)
  const shownDeliveries = deliveries.filter((item) => {
    if (deliveryQuery.status !== "" && item.status !== deliveryQuery.status) return false;
    if (deliveryQuery.channel !== "" && item.channel !== deliveryQuery.channel) return false;
    if (deliveryQuery.period !== "" && !item.createdAt.includes(deliveryQuery.period.trim()))
      return false;
    if (
      deliveryQuery.receiver !== "" &&
      !item.receiverLabel.includes(deliveryQuery.receiver.trim())
    ) {
      return false;
    }
    return true;
  });

  return (
    // 탭 줄 → 검색줄 → 표를 위에서 아래로, 사이 24px
    <div className="flex flex-col gap-6">
      {/* 탭 줄: role="tablist"·"tab"·aria-selected 로 화면 읽기 프로그램이 탭으로 알아들음. 지금 탭은 밑줄 */}
      <div role="tablist" aria-label="알림 관리 구분" className="flex gap-6 border-b border-border">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "templates"}
          className={`pb-3 text-body-15 font-bold ${tab === "templates" ? "border-b-2 border-primary text-ink" : "text-muted"}`}
          onClick={() => setTab("templates")}
        >
          알림 템플릿
        </button>
        {/* 둘째 탭: 발송 내역 (Figma 14) */}
        <button
          type="button"
          role="tab"
          aria-selected={tab === "deliveries"}
          className={`pb-3 text-body-15 font-bold ${tab === "deliveries" ? "border-b-2 border-primary text-ink" : "text-muted"}`}
          onClick={() => setTab("deliveries")}
        >
          발송 내역
        </button>
      </div>

      {/* 지금 탭에 따라 검색줄 + 표를 바꿔 그림 */}
      {tab === "templates" ? (
        <>
          {/* 템플릿 검색줄: [검색](submit) 을 누르면 적는 중인 값을 확정 → 표가 걸러짐 */}
          <form
            className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-surface p-5"
            onSubmit={(event) => {
              event.preventDefault();
              setTemplateQuery(templateDraft);
            }}
          >
            {/* 알림 유형 ▼ (목록에 있는 유형만, 바꾸면 draft 만 바뀜) */}
            <label className="flex min-w-40 flex-1 flex-col gap-2">
              <span className={labelClassName}>알림 유형</span>
              <SelectField
                aria-label="알림 유형"
                value={templateDraft.typeCode}
                onChange={(event) =>
                  setTemplateDraft({ ...templateDraft, typeCode: event.target.value })
                }
              >
                <option value="">전체</option>
                {typeCodes.map((typeCode) => (
                  <option key={typeCode} value={typeCode}>
                    {typeCode}
                  </option>
                ))}
              </SelectField>
            </label>
            {/* 발송 채널 ▼ (DDL 3가지) */}
            <label className="flex w-36 flex-col gap-2">
              <span className={labelClassName}>발송 채널</span>
              <SelectField
                aria-label="발송 채널"
                value={templateDraft.channel}
                onChange={(event) =>
                  setTemplateDraft({
                    ...templateDraft,
                    channel: event.target.value as TemplateQuery["channel"],
                  })
                }
              >
                <option value="">전체</option>
                {(Object.keys(adminNotificationChannelLabels) as AdminNotificationChannel[]).map(
                  (channel) => (
                    <option key={channel} value={channel}>
                      {adminNotificationChannelLabels[channel]}
                    </option>
                  ),
                )}
              </SelectField>
            </label>
            {/* 사용 여부 ▼ (전체·사용·미사용) */}
            <label className="flex w-36 flex-col gap-2">
              <span className={labelClassName}>사용 여부</span>
              <SelectField
                aria-label="사용 여부"
                value={templateDraft.active}
                onChange={(event) =>
                  setTemplateDraft({
                    ...templateDraft,
                    active: event.target.value as TemplateQuery["active"],
                  })
                }
              >
                <option value="">전체</option>
                <option value="yes">사용</option>
                <option value="no">미사용</option>
              </SelectField>
            </label>
            {/* [검색]: form 제출 → 적는 중인 값을 확정 */}
            <button
              type="submit"
              className="h-12 shrink-0 rounded-md bg-primary px-5 text-label-14 font-bold text-white hover:bg-primary-hover"
            >
              검색
            </button>
          </form>
          {/* 걸러진 템플릿 표 */}
          <AdminNotificationTemplateTable
            templates={shownTemplates}
            onToggleActive={handleToggleActive}
          />
        </>
      ) : (
        <>
          {/* 발송 검색줄: 상태·채널 ▼ + 기간·수신자 글자 + [검색] */}
          <form
            className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-surface p-5"
            onSubmit={(event) => {
              event.preventDefault();
              setDeliveryQuery(deliveryDraft);
            }}
          >
            {/* 발송 상태 ▼ (DDL 4가지) */}
            <label className="flex w-36 flex-col gap-2">
              <span className={labelClassName}>발송 상태</span>
              <SelectField
                aria-label="발송 상태"
                value={deliveryDraft.status}
                onChange={(event) =>
                  setDeliveryDraft({
                    ...deliveryDraft,
                    status: event.target.value as DeliveryQuery["status"],
                  })
                }
              >
                <option value="">전체</option>
                {(
                  Object.keys(adminNotificationStatusLabels) as AdminNotificationDeliveryStatus[]
                ).map((status) => (
                  <option key={status} value={status}>
                    {adminNotificationStatusLabels[status]}
                  </option>
                ))}
              </SelectField>
            </label>
            {/* 발송 채널 ▼ (DDL 3가지) */}
            <label className="flex w-36 flex-col gap-2">
              <span className={labelClassName}>발송 채널</span>
              <SelectField
                aria-label="발송 내역 채널"
                value={deliveryDraft.channel}
                onChange={(event) =>
                  setDeliveryDraft({
                    ...deliveryDraft,
                    channel: event.target.value as DeliveryQuery["channel"],
                  })
                }
              >
                <option value="">전체</option>
                {(Object.keys(adminNotificationChannelLabels) as AdminNotificationChannel[]).map(
                  (channel) => (
                    <option key={channel} value={channel}>
                      {adminNotificationChannelLabels[channel]}
                    </option>
                  ),
                )}
              </SelectField>
            </label>
            {/* 기간: 이 글자가 생성 일시에 들어 있으면 남김 (예: 2026.11.26) */}
            <label className="flex min-w-36 flex-1 flex-col gap-2">
              <span className={labelClassName}>기간</span>
              <input
                aria-label="기간"
                value={deliveryDraft.period}
                onChange={(event) =>
                  setDeliveryDraft({ ...deliveryDraft, period: event.target.value })
                }
                placeholder="2026.11.26"
                className={inputClassName}
              />
            </label>
            {/* 수신자: 이 글자가 수신자 표시에 들어 있으면 남김 (예: rcv-0001) */}
            <label className="flex min-w-36 flex-1 flex-col gap-2">
              <span className={labelClassName}>수신자</span>
              <input
                aria-label="수신자"
                value={deliveryDraft.receiver}
                onChange={(event) =>
                  setDeliveryDraft({ ...deliveryDraft, receiver: event.target.value })
                }
                placeholder="rcv-0001"
                className={inputClassName}
              />
            </label>
            {/* [검색]: form 제출 → 적는 중인 값을 확정 */}
            <button
              type="submit"
              className="h-12 shrink-0 rounded-md bg-primary px-5 text-label-14 font-bold text-white hover:bg-primary-hover"
            >
              검색
            </button>
          </form>
          {/* 걸러진 발송 내역 표 (조회 전용) */}
          <AdminNotificationDeliveryTable deliveries={shownDeliveries} />
        </>
      )}
    </div>
  );
}
