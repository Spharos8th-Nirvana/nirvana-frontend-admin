/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminNoticeEditorFields.tsx
 * 화면: 관리자 공지 작성·수정 (/notices/new, /notices/[id]/edit) 의 "글자·고르기 입력칸" 묶음
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 제목 / 게시 방식 / 내용, 이렇게 3개 입력칸을 놓은 부품입니다.
 *   ★ 변경 (#117): 예약 공개 일시·상단 고정·상단 고정 종료일 칸을 뺌 (community API에 맞춤)
 * - 입력값을 직접 기억하지 않습니다. 칸이 바뀌면 "이 칸이 이렇게 바뀌었어요!" 하고 위(묶음 부품)에 알리기만 합니다.
 *   (기억은 templates/AdminNoticeEditorTemplate.tsx 한 곳. 선생님/칠판 방식)
 *
 * [왜 organisms 인가]
 * - 입력칸 3개와 이름표·안내 글이 모여 "공지 내용 입력"이라는 큰 덩어리를 이루므로 organisms 에 둡니다.
 *
 * [화면 배치 — Figma "9-1. 공지 작성·수정"]
 * - 제목 (한 줄 전체 너비)
 * - 게시 방식 ▼ (왼쪽 반 칸)
 * - 내용 (큰 입력칸)
 * - 두 칸씩 놓는 줄은 좁은 화면(768px 미만)에서 한 칸씩 위아래로 쌓입니다.
 *
 * [입력칸이 반응하는 방식] — 저장은 묶음 부품(AdminNoticeEditorTemplate)이 함
 * - 이미 게시한 공지는 게시 방식 칸이 잠깁니다. (게시한 글을 임시저장으로 되돌리는 API 없음)
 * - 제목은 200자까지 쓸 수 있고, 오른쪽에 "현재 글자 수 / 200" 을 보여 줍니다. (DDL posts.title VARCHAR(200))
 *
 * [값의 출처]
 * - 입력값 모양: types/admin-notice-form.ts (DDL posts) / 칸 이름 글자: Figma 그대로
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
  /** ★ 변경 (#117): true 면 게시 방식 칸을 잠금 (이미 게시한 공지) */
  statusLocked?: boolean;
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
export function AdminNoticeEditorFields({
  values,
  statusLocked = false,
  onChange,
}: AdminNoticeEditorFieldsProps) {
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

      {/* ── 게시 방식 ── */}
      {/* ★ 변경 (#117): 예약 공개 일시 칸·상단 고정 줄을 뺌 (예약 API 없음, 고정 여부를 읽을 API 없음) */}
      <div className={twoColumnRowClassName}>
        <div className="flex flex-col gap-2">
          <label htmlFor="admin-notice-status" className={labelClassName}>
            게시 방식
          </label>
          {/* 고르면 그 값(PUBLISHED·DRAFT)을 위에 알림. event.target.value 는 글자라 AdminNoticeStatus 라고 알려 줌 */}
          {/* ★ 변경 (#117): 이미 게시한 공지는 임시저장으로 되돌릴 수 없어 잠금 (statusLocked) */}
          <SelectField
            id="admin-notice-status"
            value={values.status}
            disabled={statusLocked}
            onChange={(event) => onChange({ status: event.target.value as AdminNoticeStatus })}
          >
            {publishModeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectField>
          {statusLocked && (
            <p className="text-label-12 text-muted">
              이미 게시한 공지는 임시저장으로 바꿀 수 없어요.
            </p>
          )}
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
