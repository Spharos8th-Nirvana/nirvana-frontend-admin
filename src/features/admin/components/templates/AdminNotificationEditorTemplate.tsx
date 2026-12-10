/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminNotificationEditorTemplate.tsx
 * 화면: 알림 템플릿 등록·수정 (입력값을 기억하는 곳)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - template 을 안 받으면 등록(빈 칸, 버튼 "저장"), 받으면 수정(값이 채워짐)입니다.
 * - [미리보기] 는 아래 카드를 열고 닫습니다.
 * - [저장] 은 비어 있으면 빨간 안내, 다 채우면 "저장되지 않습니다" 안내만 합니다.
 * - [취소] 는 알림 관리 목록으로 갑니다.
 *   ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): 전에는 늘 "/notifications"(전체 목록). 이제 페이지가 넘긴 listHref(검색 조건을 지닌 목록 주소)로 갑니다.
 * - ★ 변경 (2026-12-05, 새 Admin #38): 입력이 처음 값과 달라졌으면, 탭 닫기 · 새로고침 · [취소] · 메뉴 이동 전에
 *   "저장하지 않은 내용이 있어요" 확인을 받습니다 (utils/use-unsaved-changes-warning.ts). 서버 저장이 없어
 *   [저장]을 눌러도 경고는 남습니다 — 저장 API 를 연결할 때 저장 성공 뒤 경고를 끄도록 바꿉니다
 * - 이 화면에서 'use client' 는 이 파일 하나뿐입니다.
 *
 * ★ 변경 (2026-12-01, Claude — #58 작은 수정): 설명 블록에 [작동 순서]·[연결점] 을 더하고 줄마다 주석을 채움. 코드는 그대로
 *
 * [작동 순서]
 * 1) 페이지가 template(수정일 때만)을 넘겨줍니다.
 * 2) useState 로 입력값 상자(values)·미리보기 열림·안내 글을 기억합니다. 처음 값은 createInitialValues 가 만듭니다.
 * 3) 입력칸이 바뀌면 handleChange 가 바뀐 칸만 덮어쓴 새 상자로 바꿉니다.
 * 4) [저장] → handleSubmit 이 빈 칸을 검사해 안내 글을 정합니다 (저장은 안 함)
 * ★ 변경 (2026-12-10 — PR #77 리뷰 3번): 수정 화면에서는 유형 · 채널 · 사용 칸을 잠그고(AdminNotificationEditorFields 의 lockFixedFields),
 *   서버에는 제목 · 내용만 저장됩니다 (api 의 updateAdminNotificationTemplate). 사용 여부는 목록의 [사용/사용 중지] 로 바꿉니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: Link, useState·FormEvent, AdminNotificationEditorFields (organisms), 이름표·모양 (types/admin-notification.ts)
 * - 이 부품을 부르는 곳: src/app/(admin)/notifications/new/page.tsx, src/app/(admin)/notifications/[id]/edit/page.tsx
 * - 본보기: templates/AdminFaqEditorTemplate.tsx (#55)
 *
 * [Client Component]
 * - "use client": 입력값 기억(useState)과 입력·클릭 반응은 브라우저에서만 되므로.
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 Client Component 라는 표시 (맨 위 코드 줄)
"use client";

// 화면 이동 링크 — [취소]
import Link from "next/link";
// 기억 상자, form 제출 이벤트 모양
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import {
  createNotificationTemplateAction,
  updateNotificationTemplateAction,
} from "@/features/admin/actions/admin-notification-actions";
// 입력칸 묶음
import { AdminNotificationEditorFields } from "@/features/admin/components/organisms/AdminNotificationEditorFields";
// 채널 이름표(값)와 입력값·템플릿 모양(type)
import {
  adminNotificationChannelLabels,
  type AdminNotificationFormValues,
  type AdminNotificationTemplate,
} from "@/features/admin/types/admin-notification";
// ★ 변경 (2026-12-05, 새 Admin #38): 저장하지 않고 나갈 때 경고 도우미
import { useUnsavedChangesWarning } from "@/features/admin/utils/use-unsaved-changes-warning";

// 받는 값: template = 수정할 템플릿 (등록일 때는 안 넘김)
// ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): + listHref — [취소]가 돌아갈 목록 주소 (예: "/notifications?channel=EMAIL")
type AdminNotificationEditorTemplateProps = Readonly<{
  listHref: string;
  template?: AdminNotificationTemplate;
  apiConnected: boolean;
}>;

// 안내 글: error(빨강, 빈 칸) / info(보통, 저장 안 됨 안내)
type EditorMessage = Readonly<{ kind: "error" | "info"; text: string }>;

// 등록 화면의 처음 값: 모두 빈 칸, 채널 안 고름, 사용 체크
const emptyValues: AdminNotificationFormValues = {
  typeCode: "",
  channel: "",
  title: "",
  content: "",
  active: true,
};

// 처음 입력값: 템플릿이 없으면(등록) 빈 값, 있으면(수정) 그 템플릿 값
function createInitialValues(template?: AdminNotificationTemplate): AdminNotificationFormValues {
  if (template === undefined) return emptyValues;
  return {
    typeCode: template.typeCode,
    channel: template.channel,
    title: template.title,
    content: template.content,
    active: template.active,
  };
}

// 이름 붙여 내보내기
export function AdminNotificationEditorTemplate({
  listHref,
  template,
  apiConnected,
}: AdminNotificationEditorTemplateProps) {
  // 입력값 상자. useState(함수): 처음 한 번만 createInitialValues 를 실행
  const [values, setValues] = useState(() => createInitialValues(template));
  // ★ 변경 (2026-12-05, 새 Admin #38): 처음 값을 따로 기억 (비교 기준 — 한 번 만든 뒤 바뀌지 않음)
  const [initialValues] = useState(() => createInitialValues(template));
  // ★ 변경: 칸 값을 글자로 바꿔 처음 값과 비교 → 하나라도 다르면 "저장하지 않은 변경 있음"
  const hasUnsavedChanges = JSON.stringify(values) !== JSON.stringify(initialValues);
  // ★ 변경: 변경이 있을 때만 나가기 전에 확인 (탭 닫기 · 새로고침 · [취소] · 메뉴)
  useUnsavedChangesWarning(hasUnsavedChanges);
  // 미리보기 카드가 열려 있는지 / 안내 글 (없으면 null)
  const [previewOpen, setPreviewOpen] = useState(false);
  const [message, setMessage] = useState<EditorMessage | null>(null);
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // 칸이 바뀌면: 바뀐 칸만 덮어쓴 새 상자로
  function handleChange(patch: Partial<AdminNotificationFormValues>) {
    setValues((current) => ({ ...current, ...patch }));
  }

  // [저장]: 기본 동작(새로고침)을 막고 빈 칸을 검사 (DDL typeCode·channel·title·content 는 NOT NULL)
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      values.typeCode.trim() === "" ||
      values.channel === "" ||
      values.title.trim() === "" ||
      values.content.trim() === ""
    ) {
      setMessage({ kind: "error", text: "알림 유형, 발송 채널, 제목, 내용을 모두 입력해 주세요." });
      return;
    }
    if (!apiConnected) {
      setMessage({
        kind: "info",
        text: "입력을 확인했습니다. 실제 서비스에는 아직 반영되지 않습니다.",
      });
      return;
    }
    const payload = {
      typeCode: values.typeCode.trim(),
      channel: values.channel,
      title: values.title.trim(),
      content: values.content.trim(),
      active: values.active,
    };
    startTransition(async () => {
      const result =
        template === undefined
          ? await createNotificationTemplateAction(payload)
          : await updateNotificationTemplateAction(template.id, payload);
      if (!result.ok) {
        setMessage({ kind: "error", text: result.message });
        return;
      }
      if (template === undefined && result.data) {
        router.push(`/notifications/${result.data.id}/edit`);
        return;
      }
      setMessage({ kind: "info", text: "저장했습니다." });
      router.refresh();
    });
  }

  // 미리보기에 쓸 채널 글자 (안 골랐으면 "채널 미선택")
  const channelLabel =
    values.channel === "" ? "채널 미선택" : adminNotificationChannelLabels[values.channel];

  return (
    // 흰 카드 = 입력 form. [저장](submit) 을 누르면 handleSubmit
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-6"
    >
      {/* 입력칸 묶음 */}
      {/* ★ 변경 (2026-12-10 — PR #77 리뷰 3번): 수정 화면(template 있음)이면 유형 · 채널 · 사용을 잠금 — 서버 수정은 제목 · 내용만 받음 */}
      <AdminNotificationEditorFields
        values={values}
        onChange={handleChange}
        lockFixedFields={template !== undefined}
      />

      {/* 안내 글: 있을 때만. role="status" = 바뀌면 화면 읽기 프로그램이 읽어 줌 */}
      {message !== null && (
        <p
          className={
            message.kind === "error" ? "text-label-13 text-error" : "text-label-13 text-muted"
          }
          role="status"
        >
          {message.text}
        </p>
      )}

      {/* 미리보기 카드: 열렸을 때만. 유형 · 채널 · 사용 여부 / 제목 / 내용(줄바꿈 그대로) */}
      {previewOpen && (
        <section aria-label="미리보기" className="rounded-xl border border-border bg-subtle p-5">
          <p className="text-label-12 text-muted">
            {values.typeCode.trim() === "" ? "유형 없음" : values.typeCode} · {channelLabel} ·{" "}
            {values.active ? "사용" : "미사용"}
          </p>
          <h2 className="mt-2 text-body-15 font-bold text-ink">
            {values.title.trim() === "" ? "제목 없음" : values.title}
          </h2>
          <p className="mt-2 whitespace-pre-wrap text-label-14 text-ink">
            {values.content.trim() === "" ? "내용 없음" : values.content}
          </p>
        </section>
      )}

      {/* 버튼 줄: [미리보기] [취소] [저장] (Figma 순서), 오른쪽 끝 */}
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={() => setPreviewOpen((open) => !open)}
          className="rounded-md border border-border px-4 py-2 text-label-14 text-ink hover:bg-subtle"
        >
          미리보기
        </button>
        {/* [취소]: 알림 관리 목록으로 */}
        {/* ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): "/notifications" → listHref (같은 검색 결과의 목록으로 돌아감) */}
        <Link
          href={listHref}
          className="rounded-md border border-border px-4 py-2 text-label-14 text-ink hover:bg-subtle"
        >
          취소
        </Link>
        {/* [저장]: form 제출 */}
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-label-14 font-bold text-white hover:bg-primary-hover disabled:opacity-40"
          disabled={isPending}
        >
          저장
        </button>
      </div>
    </form>
  );
}
