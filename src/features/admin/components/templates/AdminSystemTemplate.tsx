/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminSystemTemplate.tsx
 * 화면: 관리자 시스템 관리 (/system) 검색줄 + "주요 처리 이력" 표 묶음
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 검색줄(구분 / 기간 / 대상 ID / [검색])과 처리 이력 표를 묶은 부품입니다.
 * - 검색 조건을 기억하는 곳은 여기 한 곳뿐입니다. 표는 걸러진 목록을 받아 그리기만 합니다.
 *
 * [화면 배치 — Figma "17. 시스템 관리 (처리 이력)"]
 * - 위: 흰 카드 검색줄 — 구분 ▼ / 기간(시작일 ~ 끝일) / 대상 ID / [검색]
 *   · Figma 의 "기간" 빈 칸 하나는 날짜 두 칸(시작·끝)으로 나눴습니다. (판단 — 날짜를 골라야 걸러지므로)
 * - 아래: 주요 처리 이력 표 (organisms/AdminProcessHistoryTable.tsx)
 *
 * [작동 순서]
 * 1) 칸을 바꾸면 "적는 중인 조건"(draft)만 바뀝니다. 표는 그대로.
 * 2) [검색](form 제출) → 적는 중인 조건을 "확정한 조건"(query)으로 옮김
 * 3) 확정한 조건에 맞는 줄만 골라 표에 넘김 (빈 칸 조건은 건너뜀)
 *    · 구분: 같은지 / 기간: 일시의 날짜가 시작일 이상·끝일 이하인지 / 대상 ID: 그 글자가 들어 있는지(대소문자 무시)
 * - 지금은 임시 데이터 안에서만 거릅니다. API 가 생기면 조건을 서버에 보내는 방식으로 바꿉니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminProcessHistoryTable (organisms), 이력 타입·이름표 (types/admin-system-history.ts),
 *   SelectField (팀 공용, 쓰기만)
 * - 이 부품을 부르는 곳: src/app/(admin)/system/page.tsx
 * - 본보기: templates/AdminNotificationsTemplate.tsx (#58 — draft / query 두 단계 검색)
 *
 * [Client Component]
 * - 'use client' 필요: 검색 조건을 기억(useState)하고 칸 입력·제출에 반응하기 때문입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 Client Component 라는 표시 (맨 위 코드 줄)
"use client";

// 기억 상자
import { useState } from "react";
// 처리 이력 표 (organisms)
import { AdminProcessHistoryTable } from "@/features/admin/components/organisms/AdminProcessHistoryTable";
// 구분 이름표(값)와 모양(type)
import {
  adminHistoryKindLabels,
  type AdminHistoryKind,
  type AdminProcessHistory,
} from "@/features/admin/types/admin-system-history";
// 팀 공용 선택칸 (구분 ▼)
import SelectField from "@/shared/components/ui/SelectField";

// 받는 값: 처리 이력 전체 목록 (임시 데이터)
type AdminSystemTemplateProps = Readonly<{
  histories: AdminProcessHistory[];
}>;

// 검색 조건: 구분(""=전체) / 시작일·끝일("2026-11-30" 모양, ""=제한 없음) / 대상 ID 글자
type HistoryQuery = Readonly<{
  kind: "" | AdminHistoryKind;
  from: string;
  to: string;
  targetId: string;
}>;

// 처음 검색 조건 = 모두 빈 값(전체)
const emptyQuery: HistoryQuery = { kind: "", from: "", to: "", targetId: "" };

// 글자·날짜 입력칸 / 칸 이름표 공통 모양 (다른 관리자 검색줄과 같음)
const inputClassName =
  "h-12 w-full rounded-md border border-border bg-white px-3 text-sm text-ink outline-none focus:border-primary";
const labelClassName = "text-label-13 font-bold text-ink";

// 일시 글자 "2026.11.30 16:42" → 날짜 칸과 비교할 "2026-11-30"
// slice(0, 10): 앞 10글자(날짜) / replaceAll(".", "-"): 점을 줄표로
function toDateValue(occurredAt: string) {
  return occurredAt.slice(0, 10).replaceAll(".", "-");
}

// 이름 붙여 내보내기
export function AdminSystemTemplate({ histories }: AdminSystemTemplateProps) {
  // 적는 중인 조건 / [검색]으로 확정한 조건
  const [draft, setDraft] = useState(emptyQuery);
  const [query, setQuery] = useState(emptyQuery);

  // 표에 보일 이력: 확정한 조건에 맞는 것만 (조건이 빈 값이면 그 조건은 건너뜀)
  const shownHistories = histories.filter((item) => {
    // 구분이 다르면 뺌
    if (query.kind !== "" && item.kind !== query.kind) return false;
    // 날짜 글자는 "YYYY-MM-DD" 모양이라 글자 크기 비교 = 날짜 앞뒤 비교
    const date = toDateValue(item.occurredAt);
    if (query.from !== "" && date < query.from) return false;
    if (query.to !== "" && date > query.to) return false;
    // 대상 ID: 앞뒤 빈칸을 지우고, 대문자로 맞춰 들어 있는지 봄 (bk-1042 도 찾게)
    const keyword = query.targetId.trim().toUpperCase();
    if (keyword !== "" && !item.targetId.toUpperCase().includes(keyword)) return false;
    return true;
  });

  return (
    // 검색줄 → 표를 위에서 아래로, 사이 24px
    <div className="flex flex-col gap-6">
      {/* 검색줄: [검색](submit) 을 누르면 적는 중인 조건을 확정 → 표가 걸러짐 */}
      <form
        aria-label="처리 이력 검색"
        className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-surface p-5"
        onSubmit={(event) => {
          // 기본 동작(페이지 새로고침)을 막음
          event.preventDefault();
          setQuery(draft);
        }}
      >
        {/* 구분 ▼: 전체 + DDL 에 기록이 있는 4가지 (권한 변경은 기록 표가 없어 없음) */}
        <label className="flex w-40 flex-col gap-2">
          <span className={labelClassName}>구분</span>
          <SelectField
            aria-label="구분"
            value={draft.kind}
            onChange={(event) =>
              setDraft({ ...draft, kind: event.target.value as HistoryQuery["kind"] })
            }
          >
            <option value="">전체</option>
            {(Object.keys(adminHistoryKindLabels) as AdminHistoryKind[]).map((kind) => (
              <option key={kind} value={kind}>
                {adminHistoryKindLabels[kind]}
              </option>
            ))}
          </SelectField>
        </label>

        {/* 기간: 시작일 ~ 끝일 (날짜 고르기 칸). 남는 너비를 나눠 씀 */}
        <fieldset className="flex min-w-72 flex-1 flex-col gap-2">
          <legend className={`${labelClassName} mb-2`}>기간</legend>
          <div className="flex items-center gap-2">
            <input
              type="date"
              aria-label="기간 시작일"
              value={draft.from}
              onChange={(event) => setDraft({ ...draft, from: event.target.value })}
              className={inputClassName}
            />
            {/* 두 칸 사이 물결 */}
            <span aria-hidden="true" className="text-muted">
              ~
            </span>
            <input
              type="date"
              aria-label="기간 끝일"
              value={draft.to}
              onChange={(event) => setDraft({ ...draft, to: event.target.value })}
              className={inputClassName}
            />
          </div>
        </fieldset>

        {/* 대상 ID: 글자가 들어 있으면 찾음 */}
        <label className="flex min-w-48 flex-1 flex-col gap-2">
          <span className={labelClassName}>대상 ID</span>
          <input
            type="text"
            placeholder="예: BK-1042"
            value={draft.targetId}
            onChange={(event) => setDraft({ ...draft, targetId: event.target.value })}
            className={inputClassName}
          />
        </label>

        {/* [검색]: form 제출 → 적는 중인 조건을 확정 */}
        <button
          type="submit"
          className="h-12 shrink-0 rounded-md bg-primary px-5 text-label-14 font-bold text-white hover:bg-primary-hover"
        >
          검색
        </button>
      </form>

      {/* 걸러진 처리 이력 표 */}
      <AdminProcessHistoryTable histories={shownHistories} />
    </div>
  );
}
