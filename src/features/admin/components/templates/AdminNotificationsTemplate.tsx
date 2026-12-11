/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminNotificationsTemplate.tsx
 * 화면: 관리자 알림 관리 (/notifications) 묶음
 * ─────────────────────────────────────────────────────────────
 *
 * ★ 변경 (2026-12-04, 새 Admin #15 — 알림 템플릿 검색 조건 유지):
 *   - "알림 템플릿" 탭: [검색]을 누르면 고른 유형 · 채널 · 사용 여부를 주소(/notifications?type=…&channel=…&active=…)에 남깁니다.
 *     새로고침하거나 같은 주소를 다시 열면, page.tsx 가 주소를 읽어 넘겨준 조건(templateSearch)으로 검색칸과 표가 돌아옵니다.
 *     조건을 모두 "전체"로 두고 [검색]하면 주소가 /notifications 로 돌아가 전체 목록이 됩니다.
 *   - "발송 내역" 탭: 바꾸지 않았습니다. 예전처럼 화면 안에서만 거르고, 수신자 같은 값은 주소에 넣지 않습니다.
 *   - 바뀐 곳: 설명 블록, import 2줄, 받는 값 templateSearch, 템플릿 검색칸 기억 방식, 템플릿 [검색] 동작, 템플릿 표 거르기
 *
 * [이 파일은 무엇인가]
 * - 탭 "알림 템플릿"(Figma 13) 과 "발송 내역"(Figma 14) 을 한 주소에서 바꿉니다.
 * - [검색] 을 눌러야 표가 걸러집니다. ★ 변경: 템플릿 탭 조건은 주소에 남고, 발송 내역 탭 조건은 화면 안에서만 바뀝니다.
 * - 이 화면에서 'use client' 는 이 파일 하나뿐입니다.
 *
 * [정하지 않은 것]
 * - 페이지 번호·"20개씩" 은 모양만입니다. 임시 줄이 적어서 한 페이지에 다 보여 줍니다.
 * - 재발송 버튼은 Figma 메모대로 만들지 않습니다.
 *
 * ★ 변경 (2026-12-01, Claude — #58 작은 수정): 설명 블록에 [작동 순서]·[연결점] 을 더하고 줄마다 주석을 채움. 코드는 그대로
 *
 * [작동 순서]  ★ 변경 (2026-12-04)
 * 1) 페이지가 임시 템플릿·발송 목록과, 주소에서 읽은 템플릿 검색 조건(templateSearch)을 넘겨줍니다.
 * 2) useState 로 ① 지금 탭 ② 템플릿 목록(사용 여부를 바꾸면 새 목록) ③ 템플릿 검색칸에 적는 중인 값(draft)
 *    ④ 발송 검색칸에 적는 중인 값(draft) · [검색]으로 확정한 값(query) 를 기억합니다.
 *    (템플릿의 "확정한 값"은 이제 기억 상자가 아니라 주소 = templateSearch 입니다)
 * 3) 검색칸을 바꾸면 draft 만 바뀝니다.
 *    - 템플릿 [검색] → draft 로 새 주소를 만들어 router.push 로 이동 → page.tsx 가 다시 읽어 넘김 → 표가 걸러짐
 *    - 발송 [검색] → 예전처럼 draft 를 query 로 옮겨 표가 걸러짐 (주소는 그대로)
 * 4) 템플릿 표의 [사용 중지]/[사용] → handleToggleActive 가 그 줄 active 를 뒤집음
 *    (주소만 바뀌는 이동이라 이 기억 상자는 유지됨 — 새로고침하면 임시 데이터로 돌아가는 것은 예전과 같음)
 *
 * [연결점]
 * - 가져다 쓰는 것: useState, useRouter (next/navigation — 주소 바꾸기) ★ 변경,
 *   AdminNotificationTemplateTable·AdminNotificationDeliveryTable (organisms),
 *   이름표·모양 (types/admin-notification.ts), 템플릿 검색 도우미 (utils/admin-notification-search.ts) ★ 변경,
 *   SelectField (팀 공용, 쓰기만)
 * - 이 부품을 부르는 곳: src/app/(admin)/notifications/page.tsx
 * - 본보기: templates/AdminFaqsTemplate.tsx (#54)
 *
 * [Client Component]
 * - "use client": 탭·검색값·사용 여부 기억(useState), 주소 바꾸기(useRouter)와 클릭 반응은 브라우저에서만 되므로.  ★ 변경
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 Client Component 라는 표시 (맨 위 코드 줄)
"use client";

// 기억 상자
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toggleNotificationTemplateActiveAction } from "@/features/admin/actions/admin-notification-actions";
// 발송 내역 표, 템플릿 표 (organisms)
// ★ 변경 (2026-12-11, #102): 수동 이메일 발송 칸
import { AdminManualEmailForm } from "@/features/admin/components/organisms/AdminManualEmailForm";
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
// ★ 변경 (2026-12-04): 템플릿 검색 도우미 — 조건 → 주소 글자, 조건 → 맞는 템플릿만, 조건의 모양
import {
  filterNotificationTemplates,
  notificationTemplateSearchSuffix,
  toNotificationTemplateQuery,
  type AdminNotificationTemplateSearch,
} from "@/features/admin/utils/admin-notification-search";
// 팀 공용 선택칸 (검색줄 ▼)
import SelectField from "@/shared/components/ui/SelectField";

// 받는 값: templates = 템플릿 목록, deliveries = 발송 목록
type AdminNotificationsTemplateProps = Readonly<{
  templates: AdminNotificationTemplate[];
  deliveries: AdminNotificationDelivery[];
  // ★ 변경 (#102): 발송 목록이 서버 값인지 → 발송 표의 [상세] 잠금 여부
  deliveriesConnected: boolean;
  // ★ 변경 (2026-12-04): 주소에서 읽은 템플릿 검색 조건 (page.tsx 가 잘못된 값은 버리고 정리해서 줌)
  templateSearch: AdminNotificationTemplateSearch;
  apiConnected: boolean;
}>;

// 탭 두 가지: 알림 템플릿 / 발송 내역
type Tab = "templates" | "deliveries";

// ★ 변경 (2026-12-04): 템플릿 검색 조건의 모양(TemplateQuery)은 utils/admin-notification-search.ts 의
//   AdminNotificationTemplateSearch 로 옮겼습니다 (서버 page.tsx 와 같이 쓰려고). 내용(유형·채널·사용 여부)은 같음

// 발송 검색 조건: 상태 / 채널 / 기간(글자가 들어 있는지) / 수신자(글자가 들어 있는지)
type DeliveryQuery = Readonly<{
  status: "" | AdminNotificationDeliveryStatus;
  channel: "" | AdminNotificationChannel;
  period: string;
  receiver: string;
}>;

// 처음 검색 조건 = 모두 전체(빈 값)
// ★ 변경 (2026-12-04): 템플릿의 처음 조건(emptyTemplateQuery)은 지움 — 이제 처음 조건 = 주소의 조건(templateSearch)
const emptyDeliveryQuery: DeliveryQuery = { status: "", channel: "", period: "", receiver: "" };

// 글자 입력칸 / 칸 이름표 공통 모양
const inputClassName =
  "h-12 w-full rounded-md border border-border bg-white px-3 text-sm text-ink outline-none focus:border-primary";
const labelClassName = "text-label-13 font-bold text-ink";

// 이름 붙여 내보내기
export function AdminNotificationsTemplate({
  templates,
  deliveries,
  deliveriesConnected,
  templateSearch,
  apiConnected,
}: AdminNotificationsTemplateProps) {
  // ★ 변경 (2026-12-04): 주소를 바꾸는 길잡이 (템플릿 [검색] 에서 router.push 로 새 주소로 이동)
  const router = useRouter();
  const [, startTransition] = useTransition();
  // ① 지금 탭 (처음 = 알림 템플릿)
  const [tab, setTab] = useState<Tab>("templates");
  // ② 템플릿 목록 (사용 여부를 바꾸면 새 목록으로)
  const [templateList, setTemplateList] = useState(templates);
  // ★ 변경 (2026-12-10 — PR #77 검사): [사용 중지]/[사용] 서버 저장이 실패했을 때 보여 줄 안내 글.
  //   예전에는 실패해도 아무 말 없이 끝나 왜 안 바뀌었는지 알 수 없었음
  const [toggleError, setToggleError] = useState<string | null>(null);

  // ★ 변경 (2026-12-04): ③ 템플릿 검색칸에 적는 중인 값.
  //   [검색]으로 확정한 값(예전 templateQuery 기억 상자)은 지웠습니다 — 이제 확정한 값 = 주소의 조건(templateSearch)
  //   처음에는 주소의 조건을 그대로 검색칸에 채움 → 새로고침하거나 같은 주소를 다시 열어도 검색칸이 돌아옴
  //   (탭을 바꿔도 이 기억 상자는 남아서, [검색] 전에 고르던 값이 예전처럼 유지됨)
  const [templateDraft, setTemplateDraft] = useState(templateSearch);
  //   지금 주소의 조건을 글자 하나로 만든 것 (예: "channel=EMAIL") — 주소가 바뀌었는지 알아보는 "표시"로 씀
  const appliedTemplateQuery = toNotificationTemplateQuery(templateSearch);
  // ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): 주소 뒤에 붙일 글자 ("?channel=EMAIL", 조건이 없으면 "")
  //   표의 [수정] · [+ 템플릿 추가] 링크에 붙어, 편집 화면이 돌아갈 목록 주소를 알게 함
  const templateSearchSuffix = notificationTemplateSearchSuffix(templateSearch);
  //   바로 전에 그릴 때의 주소 표시를 기억
  const [lastAppliedQuery, setLastAppliedQuery] = useState(appliedTemplateQuery);
  //   주소가 바뀌었으면(검색 · 뒤로 가기 · 앞으로 가기) 검색칸을 새 주소의 조건으로 다시 맞춤.
  //   React 공식 문서의 "받는 값(props)이 바뀔 때 기억 상자 맞추기" 방식 — useEffect 로 뒤따라 바꾸는 것보다 한 번 덜 그림.
  //   (처음 만든 방식은 "적을 때의 주소"를 기억했는데, 검색 → 다른 검색 → 뒤로 가기 하면 검색칸만 나중 값으로 남는
  //    문제가 Orca 확인에서 나와서 이 방식으로 바꿈)
  if (lastAppliedQuery !== appliedTemplateQuery) {
    setLastAppliedQuery(appliedTemplateQuery);
    setTemplateDraft(templateSearch);
  }
  // 발송 검색칸 적는 중인 값 / 확정한 값
  const [deliveryDraft, setDeliveryDraft] = useState(emptyDeliveryQuery);
  const [deliveryQuery, setDeliveryQuery] = useState(emptyDeliveryQuery);

  // 알림 유형 선택지: 목록에 있는 유형 글자를 겹치지 않게 모음 (Set = 같은 값은 한 번만)
  const typeCodes = [...new Set(templateList.map((item) => item.typeCode))];

  // [사용 중지]/[사용]: 그 줄만 active 를 뒤집은 새 목록으로 (화면 안에서만)
  function handleToggleActive(target: AdminNotificationTemplate) {
    const nextActive = !target.active;
    if (!apiConnected) {
      setTemplateList((current) =>
        current.map((item) => (item.id === target.id ? { ...item, active: nextActive } : item)),
      );
      return;
    }
    setToggleError(null);
    startTransition(async () => {
      const result = await toggleNotificationTemplateActiveAction(target.id, nextActive);
      if (!result.ok) {
        // ★ 변경 (2026-12-10 — PR #77 검사): 실패 이유를 표 위에 보여 줌 (줄은 바꾸지 않음)
        setToggleError(`"${target.title}" 의 사용 여부를 바꾸지 못했습니다. ${result.message}`);
        return;
      }
      setTemplateList((current) =>
        current.map((item) => (item.id === target.id ? { ...item, active: nextActive } : item)),
      );
      router.refresh();
    });
  }

  // 표에 보일 템플릿: 확정한 검색 조건에 맞는 것만 (조건이 빈 값이면 그 조건은 건너뜀)
  // ★ 변경 (2026-12-04): 확정한 조건 = 주소의 조건(templateSearch). 거르는 규칙은 그대로이고,
  //   함수만 utils/admin-notification-search.ts 로 옮김. [사용 중지]로 바꾼 목록(templateList)을 거름
  const shownTemplates = filterNotificationTemplates(templateList, templateSearch);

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
          {/* 템플릿 검색줄: [검색](submit) 을 누르면 적는 중인 값으로 주소를 바꿈 → 표가 걸러짐  ★ 변경 (2026-12-04) */}
          <form
            className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-surface p-5"
            onSubmit={(event) => {
              // 기본 동작(페이지 전체 새로고침)을 막음
              event.preventDefault();
              // ★ 변경: 적는 중인 값 → 주소 뒤 글자. 모두 "전체"면 "" 가 되어 주소는 /notifications (전체 목록)
              const query = toNotificationTemplateQuery(templateDraft);
              // ★ 변경: 새 주소로 이동. 방문 기록에 남아 뒤로 가기가 됨. scroll: false = 화면이 맨 위로 튀지 않게
              //   주소는 고정 글자 + 검색 도우미가 만든 글자뿐이라, 밖에서 온 주소를 그대로 넣지 않음 (안전)
              router.push(query === "" ? "/notifications" : `/notifications?${query}`, {
                scroll: false,
              });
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
                    // ★ 변경 (2026-12-04): 모양 이름만 TemplateQuery → AdminNotificationTemplateSearch (도우미 파일로 옮김)
                    channel: event.target.value as AdminNotificationTemplateSearch["channel"],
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
                    // ★ 변경 (2026-12-04): 모양 이름만 TemplateQuery → AdminNotificationTemplateSearch
                    active: event.target.value as AdminNotificationTemplateSearch["active"],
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
          {/* ★ 변경 (2026-12-10 — PR #77 검사): [사용 중지]/[사용] 실패 안내. role="status" = 화면 읽기 프로그램도 읽어 줌 */}
          {toggleError !== null ? (
            <p role="status" className="text-label-13 text-error">
              {toggleError}
            </p>
          ) : null}
          {/* 걸러진 템플릿 표 */}
          {/* ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): searchSuffix — 링크에 붙일 검색 조건 */}
          <AdminNotificationTemplateTable
            templates={shownTemplates}
            onToggleActive={handleToggleActive}
            searchSuffix={templateSearchSuffix}
          />
        </>
      ) : (
        <>
          {/* ★ 변경 (#102): 발송 검색줄 위에 수동 이메일 발송 칸 ([이메일 작성]을 눌러야 펼쳐짐) */}
          <AdminManualEmailForm />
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
          {/* 걸러진 발송 내역 표. ★ 변경 (#102): [상세] · [재발송] 이 생겨 "조회 전용" 이 아님 */}
          {/* key: 검색 조건이 바뀌면 표를 새로 만들어 열려 있던 상세 칸을 닫음 */}
          <AdminNotificationDeliveryTable
            key={JSON.stringify(deliveryQuery)}
            deliveries={shownDeliveries}
            apiConnected={deliveriesConnected}
          />
        </>
      )}
    </div>
  );
}
