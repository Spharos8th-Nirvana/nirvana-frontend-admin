/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminNotificationEditorFields.tsx
 * 화면: 알림 템플릿 등록·수정 칸 (Figma 13-1) — /notifications/new, /notifications/[id]/edit
 * ─────────────────────────────────────────────────────────────
 *
 * ★ 변경 (2026-12-01, Claude — #58 작은 수정): 설명 블록에 [작동 순서]·[연결점]·[Server/Client] 를 더하고 줄마다 주석을 채움. 코드는 그대로
 *
 * [이 파일은 무엇인가]
 * - 유형·채널·제목·내용·치환 값 버튼·사용 체크를 그립니다.
 * - 값을 기억하지 않습니다. 바뀌면 onChange 로 위에 알립니다.
 * - 치환 값 버튼은 내용 글자 끝에 그 글자를 붙입니다. (DDL 칸이 아님)
 *
 * [작동 순서]
 * 1) 묶음 부품(AdminNotificationEditorTemplate)이 입력값 상자(values)와 "바뀌면 부를 함수"(onChange)를 넘겨줍니다.
 * 2) 각 칸은 values 의 값을 보여 줍니다. (값을 위에서 쥐고 있는 "제어 칸")
 * 3) 칸이 바뀌면 onChange({ 바뀐 칸 하나 }). 치환 값 버튼은 onChange({ content: 지금 내용 + 그 글자 })
 *
 * [연결점]
 * - 가져다 쓰는 것: 채널 이름표·치환 값 목록·모양 (types/admin-notification.ts), SelectField (팀 공용, 쓰기만)
 * - 이 부품을 부르는 곳: templates/AdminNotificationEditorTemplate.tsx
 * - 본보기: organisms/AdminNoticeEditorFields.tsx (#51)
 *
 * ★ 변경 (2026-12-10 — PR #77 리뷰 3번): 수정 화면(lockFixedFields)에서는 알림 유형 · 발송 채널 · 사용 체크를 바꿀 수 없게 합니다.
 *   서버의 수정(PUT)은 제목 · 내용만 받아서, 이 칸들을 바꾸고 저장하면 "저장했습니다" 가 떠도 반영되지 않았기 때문입니다.
 *   - 알림 유형: readOnly (Tab 으로 초점은 받아 값과 안내를 읽을 수 있음)
 *   - 발송 채널 · 사용 체크: disabled + 칸 아래에 늘 보이는 안내 글 (PR #68 리뷰: 이유는 마우스 없이도 보이게)
 *   - 사용 여부는 목록의 [사용/사용 중지] 로 바꿉니다.
 *
 * [Server / Client]
 * - 'use client' 는 없지만, onChange(함수)를 받아서 Client Component(묶음 부품) 안에서만 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// 채널 이름표·치환 값 목록(값)과 채널·입력값 모양(type)
import {
  adminNotificationChannelLabels,
  adminNotificationPlaceholders,
  type AdminNotificationChannel,
  type AdminNotificationFormValues,
} from "@/features/admin/types/admin-notification";
// 팀 공용 선택칸 (발송 채널 ▼)
import SelectField from "@/shared/components/ui/SelectField";

// 받는 값: values = 지금 입력값 상자 / onChange = 칸이 바뀌면 부를 함수 (Partial = 칸 일부만 넘겨도 됨)
// ★ 변경 (2026-12-10 — PR #77 리뷰 3번): + lockFixedFields — true 면 유형 · 채널 · 사용을 바꿀 수 없음 (수정 화면). 안 넘기면 false (등록 화면)
type AdminNotificationEditorFieldsProps = Readonly<{
  values: AdminNotificationFormValues;
  onChange: (patch: Partial<AdminNotificationFormValues>) => void;
  lockFixedFields?: boolean;
}>;

// 글자 입력칸 공통 모양 (다른 관리자 입력칸과 같음)
const inputClassName =
  "h-12 w-full rounded-md border border-border bg-white px-3 text-sm text-ink outline-none focus:border-primary";
// 칸 이름표 공통 모양 (작고 굵은 글자)
const labelClassName = "text-label-13 font-bold text-ink";

// 이름 붙여 내보내기
export function AdminNotificationEditorFields({
  values,
  onChange,
  lockFixedFields = false,
}: AdminNotificationEditorFieldsProps) {
  return (
    // 칸들을 위에서 아래로, 사이 20px
    <div className="flex flex-col gap-5">
      {/* 유형 / 채널 두 칸: 좁으면 1칸, 768px 이상이면 2칸 */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2">
        {/* 알림 유형 (글자 입력 — DDL typeCode 목록이 없어 직접 씀, 팀 확인 필요) */}
        <label className="flex flex-col gap-2">
          <span className={labelClassName}>알림 유형</span>
          {/* ★ 변경 (PR #77 리뷰 3번): 수정 화면에서는 readOnly + 흐린 바탕 · 안내 글과 연결(aria-describedby) */}
          <input
            id="admin-notification-type"
            value={values.typeCode}
            onChange={(event) => onChange({ typeCode: event.target.value })}
            readOnly={lockFixedFields}
            aria-describedby={lockFixedFields ? "admin-notification-fixed-note" : undefined}
            className={`${inputClassName} read-only:bg-subtle read-only:text-muted`}
          />
        </label>
        {/* 발송 채널 ▼ (DDL channel 3가지). "" = 아직 안 고름 */}
        <label className="flex flex-col gap-2">
          <span className={labelClassName}>발송 채널</span>
          {/* ★ 변경 (PR #77 리뷰 3번): 수정 화면에서는 disabled (공용 SelectField 의 꺼진 모양 그대로) + 안내 글과 연결 */}
          <SelectField
            id="admin-notification-channel"
            aria-label="발송 채널"
            disabled={lockFixedFields}
            aria-describedby={lockFixedFields ? "admin-notification-fixed-note" : undefined}
            value={values.channel}
            onChange={(event) =>
              // 고른 글자를 채널 값(또는 "")이라고 TypeScript 에 알려 주고 위에 알림
              onChange({ channel: event.target.value as AdminNotificationChannel | "" })
            }
          >
            {/* 맨 앞 "선택" = 빈 값 */}
            <option value="">선택</option>
            {/* 이름표 목록의 왼쪽 값(IN_APP·EMAIL·SMS)마다 선택지 한 줄 */}
            {(Object.keys(adminNotificationChannelLabels) as AdminNotificationChannel[]).map(
              (channel) => (
                <option key={channel} value={channel}>
                  {adminNotificationChannelLabels[channel]}
                </option>
              ),
            )}
          </SelectField>
        </label>
      </div>
      {/* ★ 변경 (PR #77 리뷰 3번): 수정 화면에서만 — 왜 못 바꾸는지 늘 보이는 안내 (마우스 · 키보드 · 터치 모두) */}
      {lockFixedFields ? (
        <p id="admin-notification-fixed-note" className="-mt-3 text-label-12 text-muted">
          알림 유형과 발송 채널은 등록한 뒤에는 바꿀 수 없습니다.
        </p>
      ) : null}

      {/* 제목: 200자까지 (DDL notificationTemplates.title VARCHAR(200)) */}
      <label className="flex flex-col gap-2">
        <span className={labelClassName}>제목</span>
        <input
          id="admin-notification-title"
          value={values.title}
          onChange={(event) => onChange({ title: event.target.value })}
          maxLength={200}
          className={inputClassName}
        />
      </label>

      {/* 내용: 큰 입력칸, 세로로 늘일 수 있음 (resize-y) */}
      <label className="flex flex-col gap-2">
        <span className={labelClassName}>내용</span>
        <textarea
          id="admin-notification-content"
          value={values.content}
          onChange={(event) => onChange({ content: event.target.value })}
          className="min-h-64 w-full resize-y rounded-md border border-border bg-white p-3 text-sm text-ink outline-none focus:border-primary"
        />
      </label>

      {/* 치환 값 버튼들 (Figma 13-1). 누르면 내용 끝에 그 글자를 붙임 */}
      <div className="flex flex-col gap-2">
        <p className={labelClassName}>치환 값 (눌러서 삽입)</p>
        <div className="flex flex-wrap gap-2">
          {adminNotificationPlaceholders.map((token) => (
            // type="button": form 을 제출하지 않는 보통 버튼
            <button
              key={token}
              type="button"
              onClick={() => onChange({ content: `${values.content}${token}` })}
              className="rounded-full border border-border px-3 py-1.5 text-label-13 text-ink hover:bg-subtle"
            >
              {token}
            </button>
          ))}
        </div>
      </div>

      {/* 사용 체크 (DDL active). label 로 감싸 글자를 눌러도 체크됨 */}
      {/* ★ 변경 (PR #77 리뷰 3번): 수정 화면에서는 disabled + 아래 안내 (사용 여부는 목록 토글 PATCH …/active 로만) */}
      <div className="flex flex-col gap-1">
        <label className="flex items-center gap-2 text-label-14 text-ink has-disabled:text-muted">
          <input
            type="checkbox"
            checked={values.active}
            onChange={(event) => onChange({ active: event.target.checked })}
            disabled={lockFixedFields}
            aria-describedby={lockFixedFields ? "admin-notification-active-note" : undefined}
            className="size-4 accent-primary"
          />
          사용
        </label>
        {lockFixedFields ? (
          <p id="admin-notification-active-note" className="text-label-12 text-muted">
            사용 여부는 알림 관리 목록의 [사용] · [사용 중지] 버튼으로 바꿉니다.
          </p>
        ) : null}
      </div>
    </div>
  );
}
