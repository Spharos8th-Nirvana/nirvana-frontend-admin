/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminFaqEditorFields.tsx
 * 화면: 관리자 FAQ 등록·수정 (/faqs/new, /faqs/[id]/edit) 의 "입력칸" 묶음
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 질문 / 답변 / 게시 상태 / 상단 고정 (+ 상단 고정 종료일), 이렇게 입력칸을 Figma 배치대로 놓은 부품입니다.
 * - 입력값을 직접 기억하지 않습니다. 칸이 바뀌면 "이 칸이 이렇게 바뀌었어요!" 하고 위(묶음 부품)에 알리기만 합니다.
 *   (기억은 templates/AdminFaqEditorTemplate.tsx 한 곳. 학교 비유: 선생님/칠판 방식)
 *
 * [왜 organisms 인가]
 * - 입력칸 여러 개와 이름표·안내 글이 모여 "FAQ 내용 입력"이라는 큰 덩어리를 이루므로 organisms 에 둡니다.
 *
 * [화면 배치 — Figma "11-1. 자주 묻는 질문 작성·수정 (새 탭)"]
 * - 질문 (한 줄, 전체 너비)
 * - 답변 (큰 입력칸, 전체 너비)
 * - 게시 상태 (왼쪽) / 상단 고정 ☐ "상단 고정 (목록 맨 위에 노출)" (오른쪽)
 * - 좁은 화면(768px 미만)에서는 마지막 줄의 두 칸이 위아래로 쌓입니다.
 *
 * [입력칸이 반응하는 방식] — 저장은 없고 화면 안 반응만
 * - 질문은 200자까지 쓸 수 있고, 오른쪽에 "현재 글자 수 / 200" 을 보여 줍니다. (DDL posts.title VARCHAR(200))
 * - 게시 상태는 "게시 / 숨김" 중 하나를 고릅니다. (DDL posts.hidden — Figma 는 빈 칸이라 판단, types/admin-faq-form.ts 참고)
 * - 상단 고정을 켜야 "상단 고정 종료일" 칸이 열립니다. 비워 두면 "계속 고정" 입니다. (DDL postPins.pinnedUntil NULL)
 *   종료일 칸은 Figma 에 없고 DDL 에만 있어 체크칸 아래에 작게 둡니다. (규칙 8-7)
 *
 * [작동 순서]
 * 1) 묶음 부품이 입력값 상자(values)와 "바뀌면 부를 함수"(onChange)를 넘겨줍니다.
 * 2) 각 칸은 values 의 값을 보여 줍니다. (value=… / checked=…, 값을 부모가 쥐고 있는 "제어 칸")
 * 3) 사용자가 입력하면 onChange({ 바뀐 칸 하나만 }) 를 불러 위에 알립니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminFaqFormValues·AdminFaqVisibility 타입, 질문 최대 글자 수, 게시 상태 이름표 (types/admin-faq-form.ts)
 * - 이 부품을 부르는 곳: templates/AdminFaqEditorTemplate.tsx
 * - 본보기: organisms/AdminNoticeEditorFields.tsx (#51 — 제목 글자 수·고정 체크·종료일 잠금이 같은 방식),
 *   organisms/AdminMemberRestrictionPanel.tsx (#18 — 라디오 칸 모양 has-checked)
 *
 * [Server / Client]
 * - 'use client' 는 없지만, onChange(함수)를 받아서 Client Component(묶음 부품) 안에서만 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// 질문 최대 글자 수, 게시 상태 이름표 (값)
import {
  ADMIN_FAQ_QUESTION_MAX_LENGTH,
  adminFaqVisibilityOptionLabels,
} from "@/features/admin/types/admin-faq-form";
// 입력값 상자·게시 상태 값의 모양 (모양만 쓰므로 import type)
import type { AdminFaqFormValues, AdminFaqVisibility } from "@/features/admin/types/admin-faq-form";

// 이 부품이 받는 값: values = 지금 입력값 상자 / onChange = 칸이 바뀌면 부를 함수 (바뀐 칸만 넘김)
// Partial<A> = "A의 칸 중 일부만 있어도 되는 모양" → 바뀐 칸 하나만 넘길 수 있음
type AdminFaqEditorFieldsProps = Readonly<{
  values: AdminFaqFormValues;
  onChange: (patch: Partial<AdminFaqFormValues>) => void;
}>;

// 글자·날짜 입력칸 공통 모양 (다른 관리자 입력칸과 같음). disabled: 잠기면 연한 바탕 + 흐린 글자
const inputClassName =
  "h-12 w-full rounded-md border border-border bg-white px-3 text-sm text-ink outline-none focus:border-primary disabled:cursor-not-allowed disabled:bg-subtle disabled:text-muted";

// 칸 이름표 공통 모양 (Figma: 작고 굵은 글자)
const labelClassName = "text-label-13 font-bold text-ink";

// 게시 상태 라디오 선택지: 이름표 목록(Record)의 왼쪽 값만 꺼내 [{ value, label }, …] 로 만듦
// Object.keys(...) as AdminFaqVisibility[]: 꺼낸 글자들이 "visible"·"hidden" 이라고 TypeScript 에 알려 줌
const visibilityOptions = (Object.keys(adminFaqVisibilityOptionLabels) as AdminFaqVisibility[]).map(
  (value) => ({ value, label: adminFaqVisibilityOptionLabels[value] }),
);

// 이름 붙여 내보내기
export function AdminFaqEditorFields({ values, onChange }: AdminFaqEditorFieldsProps) {
  return (
    // 칸들을 위에서 아래로, 사이 20px
    <div className="flex flex-col gap-5">
      {/* ── 질문 ── */}
      <div className="flex flex-col gap-2">
        {/* 이름표 줄: 왼쪽 "질문"(Figma 글자), 오른쪽 글자 수 */}
        <div className="flex items-end justify-between gap-3">
          <label htmlFor="admin-faq-title" className={labelClassName}>
            질문
          </label>
          {/* 현재 글자 수 / 최대 200 (DDL posts.title VARCHAR(200)). tabular-nums: 숫자 폭을 같게 */}
          <span className="text-label-12 text-muted tabular-nums">
            {values.title.length} / {ADMIN_FAQ_QUESTION_MAX_LENGTH}
          </span>
        </div>
        {/* maxLength: 200자를 넘게는 못 씀. 바뀌면 { title: 새 글자 } 만 위에 알림 */}
        <input
          id="admin-faq-title"
          type="text"
          value={values.title}
          maxLength={ADMIN_FAQ_QUESTION_MAX_LENGTH}
          onChange={(event) => onChange({ title: event.target.value })}
          className={inputClassName}
        />
      </div>

      {/* ── 답변 ── */}
      <div className="flex flex-col gap-2">
        <label htmlFor="admin-faq-content" className={labelClassName}>
          답변
        </label>
        {/* 큰 입력칸 (Figma 의 큰 빈 칸). min-h-64: 최소 256px, resize-y: 아래 모서리를 끌어 세로로 늘릴 수 있음 */}
        <textarea
          id="admin-faq-content"
          value={values.content}
          onChange={(event) => onChange({ content: event.target.value })}
          className="min-h-64 w-full resize-y rounded-md border border-border bg-white p-3 text-sm text-ink outline-none focus:border-primary"
        />
      </div>

      {/* ── 게시 상태 / 상단 고정 ── 좁으면 1칸, 768px 이상이면 2칸 (minmax(0,1fr): 칸이 내용 때문에 넘치지 않게) */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-[repeat(2,minmax(0,1fr))]">
        {/* 왼쪽: 게시 상태. fieldset/legend = 라디오 여러 개를 "게시 상태" 한 묶음으로 (화면 읽기 프로그램이 묶어서 읽음) */}
        <fieldset className="flex flex-col gap-2">
          <legend className={`mb-2 ${labelClassName}`}>게시 상태</legend>
          {/* 라디오 칸을 가로로 나란히, 사이 8px */}
          <div className="flex flex-wrap gap-2">
            {visibilityOptions.map((option) => (
              // label 로 감싸면 글자를 눌러도 골라짐. has-checked: 안의 동그라미가 골라지면 테두리를 진하게 (#18 과 같은 모양)
              <label
                key={option.value}
                className="flex cursor-pointer items-center gap-2 rounded-md border border-border px-4 py-2.5 text-label-13 text-ink has-checked:border-primary"
              >
                {/* name 이 같은 라디오끼리 "하나만 고르기". checked: 지금 값과 같으면 골라진 상태 */}
                {/* accent-primary: 동그라미 색을 팀 딥그린으로 */}
                <input
                  type="radio"
                  name="admin-faq-visibility"
                  value={option.value}
                  checked={values.visibility === option.value}
                  onChange={() => onChange({ visibility: option.value })}
                  className="accent-primary"
                />
                {option.label}
              </label>
            ))}
          </div>
          {/* 고른 값이 무슨 뜻인지 한 줄 안내 (DDL posts.hidden). 따옴표는 lint 규칙 때문에 &lsquo;·&rsquo;(‘ ’ 기호)로 씀 */}
          <p className="text-label-12 text-muted">
            숨김을 고르면 사용자 화면에 보이지 않고, 관리자 목록의 &lsquo;숨김 목록&rsquo;으로
            갑니다.
          </p>
        </fieldset>

        {/* 오른쪽: 상단 고정 체크 + (DDL 에만 있는) 종료일 */}
        <div className="flex flex-col gap-2">
          {/* 왼쪽 legend 와 높이를 맞추려고 비워 둔 자리 (눈에는 안 보임, md 이상에서만 자리 차지) */}
          <span aria-hidden="true" className="mb-2 hidden text-label-13 md:block">
            &nbsp;
          </span>
          {/* 체크칸. label 로 감싸면 글자를 눌러도 체크됨. min-h-11(44px) ≈ 왼쪽 라디오 칸과 같은 높이로 줄을 가지런히 */}
          <label className="flex min-h-11 cursor-pointer items-center gap-2 px-1 text-label-13 text-ink">
            <input
              type="checkbox"
              checked={values.pinned}
              onChange={(event) => onChange({ pinned: event.target.checked })}
              className="size-4 accent-primary"
            />
            {/* Figma 글자 그대로 */}
            상단 고정 (목록 맨 위에 노출)
          </label>
          {/* 종료일: 고정을 켜지 않으면 잠김. 비워 두면 계속 고정 (DDL postPins.pinnedUntil NULL) */}
          <label htmlFor="admin-faq-pinned-until" className="mt-1 text-label-12 text-muted">
            상단 고정 종료일 (선택 — 비워 두면 계속 고정)
          </label>
          <input
            id="admin-faq-pinned-until"
            type="date"
            value={values.pinnedUntil}
            disabled={!values.pinned}
            onChange={(event) => onChange({ pinnedUntil: event.target.value })}
            className={inputClassName}
          />
        </div>
      </div>
    </div>
  );
}
