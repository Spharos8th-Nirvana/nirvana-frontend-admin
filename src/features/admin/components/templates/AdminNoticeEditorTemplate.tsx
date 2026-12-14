/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminNoticeEditorTemplate.tsx
 * 화면: 관리자 공지 작성·수정 (/notices/new, /notices/[id]/edit) 의 "입력 묶음" (입력값을 기억하는 곳)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 공지 작성·수정 화면의 흰 카드(입력칸 + 이미지 칸 + 버튼 줄)를 한데 묶고, 입력값을 이 파일 한 곳에서만 기억합니다. (학교 비유: 선생님)
 *   입력칸·이미지 칸은 "바뀌었어요!" 하고 알리기만 하고, 이 파일이 값 상자(values)를 새로 만들어 다시 나눠 줍니다.
 * - 등록과 수정이 같은 화면입니다. (Figma 메모 "등록과 수정이 같은 화면 (수정 시 기존 값이 채워짐)")
 *     · notice 를 안 받으면 = 새 공지 작성: 빈 칸으로 시작, 버튼 글자 "등록"
 *     · notice 를 받으면   = 공지 수정: 그 공지의 값이 칸에 채워진 채 시작, 버튼 글자 "수정"
 *
 * ★ 변경 (#117): [등록]/[수정]이 실제로 저장합니다 (actions/admin-notice-actions.ts → community NOTICE 게시판).
 *   저장에 성공하면 공지 목록(listHref)으로 이동합니다. 예약 공개·상단 고정은 뺐습니다.
 *   사진은 고르는 즉시 /notices/images 로 1장씩 올리고, 돌려받은 CDN 주소를 본문 아래에 붙여 저장합니다.
 *   아래 [화면 안에서만 반응하는 것]·[빠진 칸 검사] 중 이미지 미리 보기·예약·고정 설명은 이전 기준입니다.
 *
 * [화면 안에서만 반응하는 것] — 저장·업로드 없음 (API 확정 후 별도 Issue)
 * - 입력칸: 쓰는 대로 바뀜 / 이미지: 고르면 미리 보기, 대표 지정·빼기
 * - [미리보기]: 누르면 아래에 미리보기 카드가 열리고 다시 누르면 닫힘
 * - [등록]/[수정]: 빠진 칸이 있으면 빨간 글자로 알려 주고, 모두 채웠으면 "아직 저장되지 않습니다" 안내를 보여 줌
 * - [취소]: 공지 관리 목록으로 돌아가며 이전 검색 조건을 유지
 *   ★ 변경 (2026-12-04, Admin #10): 전에는 늘 "/notices"(전체 목록). 이제 페이지가 넘긴 listHref(검색 조건을 지닌 목록 주소)로 갑니다.
 * - ★ 변경 (2026-12-05, 새 Admin #38): 입력(사진 포함)이 처음 값과 달라졌으면, 탭 닫기 · 새로고침 · [취소] · 메뉴 이동 전에
 *   "저장하지 않은 내용이 있어요" 확인을 받음 (utils/use-unsaved-changes-warning.ts — FAQ · 알림 편집과 같은 방식).
 *   서버 저장이 없어 [등록]/[수정]을 눌러도 경고는 남음 — 저장 API 연결 때 저장 성공 뒤 경고를 끄도록 바꿈
 *
 * [빠진 칸 검사 — DDL 규칙에 맞춤]
 * - 제목: 비면 안 됨 (DDL posts.title NOT NULL) / 내용: 비면 안 됨 (DDL posts.content NOT NULL)
 * - 게시 방식이 "예약 공개"면 예약 공개 일시가 있어야 함 (DDL: DRAFT 가 아니면 scheduledAt 이 공개 시각)
 * - ⚠️ 이 검사는 화면 도우미일 뿐, 최종 검사는 서버(Spring Boot)가 합니다. (AGENTS.md "핵심 규칙은 서버가 최종 처리")
 *
 * [정하지 않은 것 — 팀 확인 필요]
 * - 고정 개수 제한(boardTypes.maxPinCount 기본 5): Figma 가 "팀 결정 필요" 라서 여기서도 막지 않음
 * - 예약 일시가 지난 시각이어도 되는지, 종료일이 오늘보다 앞이어도 되는지: 규칙이 없어서 막지 않음
 *
 * [작동 순서]
 * 1) 페이지가 notice(수정일 때만)를 넘겨줍니다.
 * 2) useState 로 입력값 상자(values), [미리보기] 열림 여부, 안내 글(message)을 기억합니다. 처음 값은 createInitialValues 가 만듭니다.
 * 3) 입력칸이 바뀌면 handleChange 가 바뀐 칸만 덮어쓴 새 상자로 바꿉니다. 이미지를 더하면 handleAddFiles, 대표 지정은 handleSelectCover, 빼기는 handleRemoveImage
 * 4) [등록]/[수정] → handleSubmit 이 빠진 칸을 검사해 안내 글을 정합니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: useState, next/link, AdminNotice 타입, 입력값 모양(types/admin-notice-form.ts),
 *   AdminNoticeEditorFields, AdminNoticeImageField, AdminNoticePreview
 * - 이 부품을 부르는 곳: src/app/(admin)/notices/new/page.tsx, src/app/(admin)/notices/[id]/edit/page.tsx
 * - 본보기: templates/AdminNoticesTemplate.tsx (#48), templates/AdminProgramsTemplate.tsx (#40)
 *
 * [Client Component]
 * - "use client": 기억 상자(useState)와 입력·클릭 반응은 브라우저에서만 되므로. 이 화면에서 이 파일 하나뿐입니다.
 * - 글자색은 감싸는 <span> 에 줍니다. 팀 globals.css 의 `a { color: inherit }` 때문에 링크에 직접 준 글자색은 무시되기 때문입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 Client Component 라는 표시 (맨 위 코드 줄)
"use client";

// 화면 이동 링크 (Next.js 공용)
import Link from "next/link";
// ★ 변경 (#117): 저장 뒤 목록으로 이동
import { useRouter } from "next/navigation";
// 기억 상자 / ★ 변경 (#117): 저장 중 표시
import { useState, useTransition } from "react";
// ★ 변경 (#117): 저장 Server Action
import { saveNoticeAction } from "@/features/admin/actions/admin-notice-actions";
import type { AdminNotice } from "@/features/admin/types/admin-notice";
import type {
  AdminNoticeFormImage,
  AdminNoticeFormValues,
} from "@/features/admin/types/admin-notice-form";
import { AdminNoticeEditorFields } from "@/features/admin/components/organisms/AdminNoticeEditorFields";
import { AdminNoticeImageField } from "@/features/admin/components/organisms/AdminNoticeImageField";
import { AdminNoticePreview } from "@/features/admin/components/organisms/AdminNoticePreview";
import { useUnsavedChangesWarning } from "@/features/admin/utils/use-unsaved-changes-warning";

// 이 부품이 받는 값: listHref = [취소]·저장 뒤 돌아갈 목록 주소, notice = 수정할 공지 (작성이면 없음)
type AdminNoticeEditorTemplateProps = Readonly<{
  listHref: string;
  notice?: AdminNotice;
}>;

// 버튼 줄 왼쪽 안내 글: error = 빨간 글자, info = 흐린 글자
type EditorMessage = Readonly<{
  kind: "error" | "info";
  text: string;
}>;

// 아래 규칙 안내 (관리자용)
// ★ 변경 (#117): 사진·상단 고정 안내 → 실제 저장 규칙 안내
const ruleNotes = [
  "등록과 수정이 같은 화면입니다 (수정할 때는 기존 값이 채워짐)",
  "즉시 게시한 공지는 커뮤니티 공지사항에 바로 보입니다.",
  "직접 쓴 공지만 수정할 수 있습니다.",
  "사진은 글 아래에 붙고, 맨 앞 사진이 대표 사진입니다.",
];

// 처음 입력값: 작성이면 빈 칸, 수정이면 그 공지의 값
function createInitialValues(notice?: AdminNotice): AdminNoticeFormValues {
  if (notice === undefined) {
    return { title: "", status: "PUBLISHED", content: "", images: [] };
  }
  return {
    title: notice.title,
    status: notice.status,
    content: notice.content ?? "",
    images: (notice.images ?? []).map((image, index) => ({
      id: image.mediaUuid,
      name: `사진 ${index + 1}`,
      previewUrl: image.mediaUrl,
    })),
  };
}

// 사진 1장을 관리자 서버로 올림 → { mediaUuid, mediaUrl } 또는 실패 안내 글
async function uploadImage(file: File): Promise<AdminNoticeFormImage | string> {
  const body = new FormData();
  body.append("file", file);
  try {
    const response = await fetch("/notices/images", { method: "POST", body });
    const data = (await response.json().catch(() => null)) as Record<string, unknown> | null;
    if (response.ok && typeof data?.mediaUuid === "string" && typeof data.mediaUrl === "string") {
      return { id: data.mediaUuid, name: file.name, previewUrl: data.mediaUrl };
    }
    return typeof data?.message === "string" ? data.message : "사진을 올리지 못했습니다.";
  } catch {
    return "사진을 올리지 못했습니다. 잠시 후 다시 시도해 주세요.";
  }
}

export function AdminNoticeEditorTemplate({ listHref, notice }: AdminNoticeEditorTemplateProps) {
  const router = useRouter();
  const isEdit = notice !== undefined;
  // ★ 변경 (#117): 이미 게시한 공지는 게시 방식을 바꿀 수 없음
  const statusLocked = notice?.status === "PUBLISHED";
  const [values, setValues] = useState<AdminNoticeFormValues>(() => createInitialValues(notice));
  const [initialValues] = useState<AdminNoticeFormValues>(() => createInitialValues(notice));
  const hasUnsavedChanges = JSON.stringify(values) !== JSON.stringify(initialValues);
  useUnsavedChangesWarning(hasUnsavedChanges);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [message, setMessage] = useState<EditorMessage | null>(null);
  // ★ 변경 (#117): 저장 중이면 버튼을 잠금
  const [isSaving, startSaving] = useTransition();
  // ★ 변경 (#117): 사진을 올리는 중이면 고르기·저장 잠금
  const [isUploading, setIsUploading] = useState(false);

  function handleChange(patch: Partial<AdminNoticeFormValues>) {
    setValues((current) => ({ ...current, ...patch }));
    setMessage(null);
  }

  // 사진을 고르면: 1장씩 올리고, 올라간 사진만 목록 뒤에 붙임
  async function handleAddFiles(files: File[]) {
    setIsUploading(true);
    setMessage({ kind: "info", text: `사진 ${files.length}장을 올리고 있어요…` });
    const failures: string[] = [];
    for (const file of files) {
      const result = await uploadImage(file);
      if (typeof result === "string") {
        failures.push(`${file.name}: ${result}`);
        continue;
      }
      setValues((current) => ({ ...current, images: [...current.images, result] }));
    }
    setIsUploading(false);
    setMessage(failures.length > 0 ? { kind: "error", text: failures.join(" / ") } : null);
  }

  // 사진을 눌러 대표로 지정하면: 그 사진을 맨 앞으로 옮김 (맨 앞 = 대표)
  function handleSelectCover(imageId: string) {
    setValues((current) => {
      const target = current.images.find((image) => image.id === imageId);
      if (target === undefined) return current;
      return {
        ...current,
        images: [target, ...current.images.filter((image) => image.id !== imageId)],
      };
    });
  }

  // 사진 [×]: 목록에서 뺌 (이미 올라간 파일은 media 서비스가 쓰이지 않는 파일로 정리)
  function handleRemoveImage(imageId: string) {
    setValues((current) => ({
      ...current,
      images: current.images.filter((image) => image.id !== imageId),
    }));
  }

  // [등록]/[수정]: 빠진 칸 검사 → 서버에 저장 → 성공하면 목록으로
  function handleSubmit() {
    // trim(): 앞뒤 빈칸을 뺀 글자. 빈칸만 쓴 것도 "비었다"고 봄
    if (values.title.trim() === "") {
      setMessage({ kind: "error", text: "제목을 입력해 주세요." });
      return;
    }
    if (values.content.trim() === "") {
      setMessage({ kind: "error", text: "내용을 입력해 주세요." });
      return;
    }
    setMessage({ kind: "info", text: "저장하고 있어요…" });
    startSaving(async () => {
      const result = await saveNoticeAction({
        postUuid: notice?.id,
        title: values.title,
        status: values.status,
        content: values.content,
        images: values.images.map((image) => ({ mediaUuid: image.id, mediaUrl: image.previewUrl })),
      });
      if (!result.ok) {
        setMessage({ kind: "error", text: result.message });
        return;
      }
      setMessage({ kind: "info", text: "저장했습니다. 목록으로 이동합니다." });
      router.push(listHref);
    });
  }

  return (
    // 카드 + 아래 미리보기 + 아래 규칙 안내를 위에서 아래로, 사이 24px
    <div className="flex flex-col gap-6">
      {/* 흰 카드 상자 = 입력 form. noValidate: 브라우저 기본 경고 대신 아래 handleSubmit 안내를 씀 */}
      <form
        aria-label={isEdit ? "공지 수정" : "공지 작성"}
        noValidate
        onSubmit={(event) => {
          // form 기본 동작(페이지 새로고침)을 막고 우리 검사 함수를 부름
          event.preventDefault();
          handleSubmit();
        }}
        className="flex flex-col gap-6 rounded-xl border border-border bg-surface p-6"
      >
        {/* 글자·고르기 입력칸 3개 */}
        <AdminNoticeEditorFields
          values={values}
          statusLocked={statusLocked}
          onChange={handleChange}
        />

        {/* 사진 첨부 칸 (★ 변경 #117: 고르면 바로 서버에 올림) */}
        <AdminNoticeImageField
          images={values.images}
          uploading={isUploading}
          onAddFiles={handleAddFiles}
          onSelectCover={handleSelectCover}
          onRemove={handleRemoveImage}
        />

        {/* ── 버튼 줄: 왼쪽 안내 글, 오른쪽 [미리보기] [취소] [등록/수정] ── */}
        <div className="flex flex-wrap items-center justify-end gap-2">
          {/* 안내 글: role="status" 라서 바뀌면 화면 읽기 프로그램이 읽어 줌. mr-auto: 남는 자리를 왼쪽에 줘서 버튼들이 오른쪽으로 감 */}
          <p
            role="status"
            className={`mr-auto text-label-13 ${message?.kind === "error" ? "text-error" : "text-muted"}`}
          >
            {message?.text}
          </p>

          {/* 미리보기 열고 닫기. aria-pressed: 열려 있으면 "눌린 상태" */}
          <button
            type="button"
            onClick={() => setIsPreviewOpen((current) => !current)}
            aria-pressed={isPreviewOpen}
            className="rounded-md border border-border bg-white px-4 py-2.5 text-label-13 font-bold text-ink hover:bg-subtle"
          >
            {isPreviewOpen ? "미리보기 닫기" : "미리보기"}
          </button>

          {/* 취소: 목록으로. 글자색·테두리는 바깥 span 에 (링크는 색을 물려받음), 누르는 면은 Link 가 꽉 채움 */}
          <span className="rounded-md border border-border bg-white text-ink hover:bg-subtle">
            <Link href={listHref} className="block px-4 py-2.5 text-label-13 font-bold">
              취소
            </Link>
          </span>

          {/* 등록(새 공지) / 수정(기존 공지). type="submit": 눌리면 위 form 의 onSubmit 이 불림 */}
          {/* ★ 변경 (#117): 저장 중이면 잠금 */}
          <button
            type="submit"
            disabled={isSaving || isUploading}
            className="rounded-md bg-primary px-5 py-2.5 text-label-13 font-bold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "저장 중" : isEdit ? "수정" : "등록"}
          </button>
        </div>
      </form>

      {/* 미리보기가 열려 있을 때만 */}
      {isPreviewOpen && <AdminNoticePreview values={values} />}

      {/* 규칙 안내 (관리자용) */}
      <ul className="flex flex-col gap-1 text-label-12 text-muted">
        {ruleNotes.map((note) => (
          <li key={note}>· {note}</li>
        ))}
      </ul>
    </div>
  );
}
