/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminNoticeEditorFields.tsx
 * 화면: 관리자 공지 작성·수정 (/notices/new, /notices/[id]/edit) 의 "글자·고르기 입력칸" 묶음
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 제목 / 게시 방식 / 예약 공개 일시 / 상단 고정 / 상단 고정 종료일 / 내용, 이렇게 6개 입력칸을 Figma 배치대로 놓은 부품입니다.
 * - 입력값을 직접 기억하지 않습니다. 칸이 바뀌면 "이 칸이 이렇게 바뀌었어요!" 하고 위(묶음 부품)에 알리기만 합니다.
 *   (기억은 templates/AdminNoticeEditorTemplate.tsx 한 곳. 선생님/칠판 방식)
 *
 * [왜 organisms 인가]
 * - 입력칸 6개와 이름표·안내 글이 모여 "공지 내용 입력"이라는 큰 덩어리를 이루므로 organisms 에 둡니다.
 *
 * [화면 배치 — Figma "9-1. 공지 작성·수정"]
 * - 제목 (한 줄 전체 너비)
 * - 게시 방식 ▼ (왼쪽) / 예약 공개 일시 (오른쪽, "예약 공개"를 골랐을 때만 열림)
 * - 상단 고정 ☐ (왼쪽) / 상단 고정 종료일 (오른쪽, "상단 고정"을 켰을 때만 열림)
 * - 내용 (큰 입력칸)
 * - 두 칸씩 놓는 줄은 좁은 화면(768px 미만)에서 한 칸씩 위아래로 쌓입니다.
 *
 * [입력칸이 반응하는 방식] — 저장은 없고 화면 안 반응만
 * - 게시 방식이 "예약 공개"가 아니면 예약 공개 일시 칸은 흐리게 잠깁니다. (Figma 라벨 "예약 공개 선택 시")
 * - 상단 고정을 켜지 않으면 종료일 칸은 흐리게 잠깁니다. 종료일을 비워 두면 "계속 고정" 입니다. (DDL pinnedUntil NULL)
 * - 제목은 200자까지 쓸 수 있고, 오른쪽에 "현재 글자 수 / 200" 을 보여 줍니다. (DDL posts.title VARCHAR(200))
 *
 * [값의 출처]
 * - 입력값 모양: types/admin-notice-form.ts (DDL posts·postPins) / 칸 이름 글자: Figma 그대로
 * - 날짜 입력칸: 브라우저 기본 날짜 선택기 (type="date" / "datetime-local"). Figma 는 빈 칸으로 그렸지만 값이 날짜라서 이렇게 만들었습니다. (판단)
 *
 * [작동 순서]
 * 1) 묶음 부품이 입력값 상자(values)와 "바뀌면 부를 함수"(onChange)를 넘겨줍니다.
 * 2) 각 칸은 values 의 값을 보여 줍니다. (value=…, 이렇게 값을 부모가 쥐고 있는 칸을 "제어 칸"이라고 부릅니다)
 * 3) 사용자가 입력하면 onChange({ 바뀐 칸 하나만 }) 를 불러 위에 알립니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: SelectField (팀 공용, 쓰기만), AdminNoticeFormValues·이름표 목록·제목 길이 (types/admin-notice-form.ts)
 * - 이 부품을 부르는 곳: templates/AdminNoticeEditorTemplate.tsx
 * - 본보기: organisms/AdminProgramActionPanel.tsx (#40 — 글자 입력칸), organisms/AdminMemberRestrictionPanel.tsx (#18 — 고르는 칸)
 *
 * [Server / Client]
 * - 'use client' 는 없지만, onChange(함수)를 받아서 Client Component(묶음 부품) 안에서만 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// 팀 공용 선택칸 (게시 방식 ▼)
import SelectField from "@/shared/components/ui/SelectField";
// 게시 상태 종류 (선택칸이 바뀔 때 받은 글자가 이 세 가지 중 하나라고 TypeScript 에 알려 주려고 씀)
import type { AdminNoticeStatus } from "@/features/admin/types/admin-notice";
// 입력값 모양, 제목 최대 글자 수, 게시 방식 이름표
import {
  ADMIN_NOTICE_TITLE_MAX_LENGTH,
  adminNoticePublishModeLabels,
} from "@/features/admin/types/admin-notice-form";
import type { AdminNoticeFormValues } from "@/features/admin/types/admin-notice-form";

// 이 부품이 받는 값: values = 지금 입력값 상자 / onChange = 칸이 바뀌면 부를 함수 (바뀐 칸만 넘김)
type AdminNoticeEditorFieldsProps = Readonly<{
  values: AdminNoticeFormValues;
  onChange: (patch: Partial<AdminNoticeFormValues>) => void;
}>;

// 글자·날짜 입력칸 공통 모양 (다른 관리자 입력칸과 같음). disabled: 잠기면 연한 바탕 + 흐린 글자
const inputClassName =
  "h-12 w-full rounded-md border border-border bg-white px-3 text-sm text-ink outline-none focus:border-primary disabled:cursor-not-allowed disabled:bg-subtle disabled:text-muted";

// 칸 이름표 공통 모양 (Figma: 작고 굵은 글자)
const labelClassName = "text-label-13 font-bold text-ink";

// 게시 방식 선택지: 이름표 목록(Record)의 왼쪽 값만 꺼내 [{ value, label }, …] 로 만듦
// Object.keys(...) as AdminNoticeStatus[]: 이름표 목록의 왼쪽 값만 꺼내 타입을 알려 줌
const publishModeOptions = (Object.keys(adminNoticePublishModeLabels) as AdminNoticeStatus[]).map(
  (status) => ({ value: status, label: adminNoticePublishModeLabels[status] }),
);

// 두 칸씩 놓는 줄 공통 모양: 좁으면 1칸, 768px 이상이면 2칸 (minmax(0,1fr): 칸 안 내용이 길어도 칸이 밀려 넘치지 않게)
const twoColumnRowClassName =
  "grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[repeat(2,minmax(0,1fr))]";

// 이름 붙여 내보내기
export function AdminNoticeEditorFields({ values, onChange }: AdminNoticeEditorFieldsProps) {
  // 예약 공개 일시 칸이 열리는 때: 게시 방식이 "예약 공개"일 때만
  const isScheduled = values.status === "SCHEDULED";

  return (
    // 칸들을 위에서 아래로, 사이 20px
    <div className="flex flex-col gap-5">
      {/* ── 제목 ── */}
      <div className="flex flex-col gap-2">
        {/* 이름표 줄: 왼쪽 "제목", 오른쪽 글자 수 */}
        <div className="flex items-end justify-between gap-3">
          <label htmlFor="admin-notice-title" className={labelClassName}>
            제목
          </label>
          {/* 현재 글자 수 / 최대 200 (DDL posts.title VARCHAR(200)) */}
          <span className="text-label-12 text-muted tabular-nums">
            {values.title.length} / {ADMIN_NOTICE_TITLE_MAX_LENGTH}
          </span>
        </div>
        {/* maxLength: 200자를 넘게는 못 씀 */}
        <input
          id="admin-notice-title"
          type="text"
          value={values.title}
          maxLength={ADMIN_NOTICE_TITLE_MAX_LENGTH}
          onChange={(event) => onChange({ title: event.target.value })}
          className={inputClassName}
        />
      </div>

      {/* ── 게시 방식 / 예약 공개 일시 ── */}
      <div className={twoColumnRowClassName}>
        <div className="flex flex-col gap-2">
          <label htmlFor="admin-notice-status" className={labelClassName}>
            게시 방식
          </label>
          {/* 고르면 그 값(PUBLISHED·SCHEDULED·DRAFT)을 위에 알림. event.target.value 는 글자라 AdminNoticeStatus 라고 알려 줌 */}
          <SelectField
            id="admin-notice-status"
            value={values.status}
            onChange={(event) => onChange({ status: event.target.value as AdminNoticeStatus })}
          >
            {publishModeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectField>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="admin-notice-scheduled-at" className={labelClassName}>
            예약 공개 일시 (예약 공개 선택 시)
          </label>
          {/* datetime-local: 날짜 + 시각 선택. "예약 공개"가 아니면 disabled 로 잠김 */}
          <input
            id="admin-notice-scheduled-at"
            type="datetime-local"
            value={values.scheduledAt}
            disabled={!isScheduled}
            onChange={(event) => onChange({ scheduledAt: event.target.value })}
            className={inputClassName}
          />
        </div>
      </div>

      {/* ── 상단 고정 / 상단 고정 종료일 ── */}
      <div className={twoColumnRowClassName}>
        {/* 왼쪽: 체크칸. 칸 높이(h-12)를 오른쪽 입력칸과 맞춰 줄이 가지런하게 */}
        <div className="flex flex-col gap-2">
          {/* 오른쪽 칸 이름표와 높이를 맞추려고 비워 둔 자리 (눈에는 안 보임, md 이상에서만 자리 차지) */}
          <span aria-hidden="true" className="hidden text-label-13 md:block">
            &nbsp;
          </span>
          {/* label 로 감싸면 글자를 눌러도 체크됨. accent-primary: 체크 색을 팀 딥그린으로 */}
          <label className="flex h-12 cursor-pointer items-center gap-2 px-1 text-label-13 font-bold text-ink">
            <input
              type="checkbox"
              checked={values.pinned}
              onChange={(event) => onChange({ pinned: event.target.checked })}
              className="size-4 accent-primary"
            />
            상단 고정
          </label>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="admin-notice-pinned-until" className={labelClassName}>
            상단 고정 종료일 (고정 선택 시)
          </label>
          {/* date: 날짜 선택. 고정을 켜지 않으면 잠김. 비워 두면 "계속 고정" */}
          <input
            id="admin-notice-pinned-until"
            type="date"
            value={values.pinnedUntil}
            disabled={!values.pinned}
            onChange={(event) => onChange({ pinnedUntil: event.target.value })}
            className={inputClassName}
          />
          {/* 비워 두면 어떻게 되는지 안내 (DDL pinnedUntil NULL = 계속 고정) */}
          <p className="text-label-12 text-muted">비워 두면 계속 고정됩니다.</p>
        </div>
      </div>

      {/* ── 내용 ── */}
      <div className="flex flex-col gap-2">
        <label htmlFor="admin-notice-content" className={labelClassName}>
          내용
        </label>
        {/* 큰 입력칸. min-h-80: 최소 320px, resize-y: 아래쪽 모서리를 끌어 세로로 늘릴 수 있음 */}
        <textarea
          id="admin-notice-content"
          value={values.content}
          onChange={(event) => onChange({ content: event.target.value })}
          className="min-h-80 w-full resize-y rounded-md border border-border bg-white p-3 text-sm text-ink outline-none focus:border-primary"
        />
      </div>
    </div>
  );
}
