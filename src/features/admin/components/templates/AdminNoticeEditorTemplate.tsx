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
// 기억 상자
import { useState } from "react";
// 공지 모양 (수정할 공지를 받을 때)
import type { AdminNotice } from "@/features/admin/types/admin-notice";
// 입력값·이미지 모양
import type {
  AdminNoticeFormImage,
  AdminNoticeFormValues,
} from "@/features/admin/types/admin-notice-form";
// 글자·고르기 입력칸 묶음
import { AdminNoticeEditorFields } from "@/features/admin/components/organisms/AdminNoticeEditorFields";
// 이미지 첨부 칸
import { AdminNoticeImageField } from "@/features/admin/components/organisms/AdminNoticeImageField";
// 미리보기 카드
import { AdminNoticePreview } from "@/features/admin/components/organisms/AdminNoticePreview";
// ★ 변경 (2026-12-05, 새 Admin #38): 저장하지 않고 나갈 때 경고 도우미
import { useUnsavedChangesWarning } from "@/features/admin/utils/use-unsaved-changes-warning";

// 이 부품이 받는 값: notice = 수정할 공지 (새로 쓸 때는 안 넘김)
type AdminNoticeEditorTemplateProps = Readonly<{
  // ★ 변경 (2026-12-04, Admin #10): [취소]가 돌아갈 목록 주소 (예 "/notices?keyword=환불", 조건이 없으면 "/notices")
  listHref: string;
  notice?: AdminNotice;
}>;

// 안내 글 하나: kind = error(빨강, 빠진 칸) / info(보통, 저장 안내), text = 보여 줄 글
type EditorMessage = Readonly<{
  kind: "error" | "info";
  text: string;
}>;

// ★ 변경 (2026-12-07 — 화면 메모 정리): 말투만 관리자용으로 다듬음 (뺀 줄 없음)
// 화면 아래 규칙 안내 (Figma 아래 메모를 화면용으로 나눔)
const ruleNotes = [
  "등록과 수정이 같은 화면입니다 (수정할 때는 기존 값이 채워짐)",
  "사진은 본문과 함께 보이고, 대표 사진을 지정할 수 있습니다.",
  "상단 고정은 종료일이 지나면 자동으로 해제됩니다.",
];

// 화면 도우미: 목록 데이터의 날짜 글자("2026.12.31")를 날짜 입력칸 글자("2026-12-31")로 바꿈. 없으면 빈 글자
// slice(0, 10): 앞 10글자(날짜 부분)만, replace(/\./g, "-"): 점을 모두 줄표로
const toDateInputValue = (text?: string) => (text ? text.slice(0, 10).replace(/\./g, "-") : "");

// 화면 도우미: "2026.12.01 09:00" → "2026-12-01T09:00" (날짜+시각 입력칸 글자). 없으면 빈 글자
// slice(11, 16): 시각 부분 "09:00" 만
const toDateTimeInputValue = (text?: string) =>
  text ? `${toDateInputValue(text)}T${text.slice(11, 16)}` : "";

// 처음 입력값 상자를 만듭니다: 수정이면 그 공지의 값, 작성이면 빈 값
function createInitialValues(notice?: AdminNotice): AdminNoticeFormValues {
  // 새 공지: 즉시 게시, 모두 빈 칸, 고정 끔, 이미지 없음
  if (notice === undefined) {
    return {
      title: "",
      status: "PUBLISHED",
      scheduledAt: "",
      pinned: false,
      pinnedUntil: "",
      content: "",
      images: [],
    };
  }
  // 수정: 공지 값을 칸에 맞는 글자 모양으로 채움. 이미지는 임시 데이터에 없어서 빈 목록 (API 확정 후 연결)
  return {
    title: notice.title,
    status: notice.status,
    scheduledAt: toDateTimeInputValue(notice.scheduledAt),
    pinned: notice.pinned,
    pinnedUntil: toDateInputValue(notice.pinnedUntil),
    // content 가 없는 공지는 빈 칸으로
    content: notice.content ?? "",
    images: [],
  };
}

// 이름 붙여 내보내기
export function AdminNoticeEditorTemplate({ listHref, notice }: AdminNoticeEditorTemplateProps) {
  // 수정 화면인지 (notice 가 있으면 수정)
  const isEdit = notice !== undefined;
  // 입력값 상자를 기억. useState(함수): 처음 한 번만 createInitialValues 를 실행해 처음 값으로 씀
  const [values, setValues] = useState<AdminNoticeFormValues>(() => createInitialValues(notice));
  // ★ 변경 (2026-12-05, 새 Admin #38): 처음 값을 따로 기억 (비교 기준 — 한 번 만든 뒤 바뀌지 않음)
  const [initialValues] = useState<AdminNoticeFormValues>(() => createInitialValues(notice));
  // ★ 변경: 칸 값(사진 목록 포함)을 글자로 바꿔 처음 값과 비교 → 하나라도 다르면 "저장하지 않은 변경 있음"
  const hasUnsavedChanges = JSON.stringify(values) !== JSON.stringify(initialValues);
  // ★ 변경: 변경이 있을 때만 나가기 전에 확인 (탭 닫기 · 새로고침 · [취소] · 메뉴)
  useUnsavedChangesWarning(hasUnsavedChanges);
  // [미리보기] 카드가 열려 있는지
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  // 버튼 줄에 보여 줄 안내 글 (없으면 null)
  const [message, setMessage] = useState<EditorMessage | null>(null);

  // 입력칸이 바뀌면: 바뀐 칸만 덮어쓴 새 상자로 바꾸고, 예전 안내 글은 지움
  function handleChange(patch: Partial<AdminNoticeFormValues>) {
    setValues((current) => ({ ...current, ...patch }));
    setMessage(null);
  }

  // 이미지 파일을 고르면: 파일마다 "미리 보기 임시 주소"를 만들어 목록 뒤에 붙임 (서버로 보내지 않음)
  function handleAddFiles(files: File[]) {
    // URL.createObjectURL: 이 브라우저 안에서만 파일을 보여 주는 임시 주소(blob:…)를 만듦
    // crypto.randomUUID(): 칸마다 다른 구분 값
    const added: AdminNoticeFormImage[] = files.map((file) => ({
      id: crypto.randomUUID(),
      name: file.name,
      previewUrl: URL.createObjectURL(file),
    }));
    setValues((current) => ({ ...current, images: [...current.images, ...added] }));
    setMessage(null);
  }

  // 이미지를 눌러 대표로 지정하면: 그 이미지를 맨 앞으로 옮김 (맨 앞 = 대표)
  function handleSelectCover(imageId: string) {
    setValues((current) => {
      // 눌린 이미지 찾기 (없으면 아무것도 안 바꿈)
      const target = current.images.find((image) => image.id === imageId);
      if (target === undefined) return current;
      return {
        ...current,
        images: [target, ...current.images.filter((image) => image.id !== imageId)],
      };
    });
  }

  // 이미지 [×]를 누르면: 임시 주소를 풀어 주고(메모리 정리) 목록에서 뺌
  // (이 화면을 떠날 때 남은 임시 주소는 브라우저가 페이지를 닫으면서 같이 정리합니다)
  function handleRemoveImage(imageId: string) {
    const target = values.images.find((image) => image.id === imageId);
    if (target !== undefined) URL.revokeObjectURL(target.previewUrl);
    setValues((current) => ({
      ...current,
      images: current.images.filter((image) => image.id !== imageId),
    }));
  }

  // [등록]/[수정]을 누르면: 빠진 칸이 있는지 보고 안내 글을 정함 (저장은 안 함)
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
    if (values.status === "SCHEDULED" && values.scheduledAt === "") {
      setMessage({ kind: "error", text: "예약 공개 일시를 선택해 주세요." });
      return;
    }
    // 모두 채웠음: 저장은 아직 없다고 알림
    setMessage({
      kind: "info",
      // ★ 변경 (2026-12-07 — 버튼 안내 글 정리): 개발 상태 안내 "지금은 화면만 만든 단계라 … 저장되지는 않습니다" 는 화면에서 뺌 (API 연결 전이라 실제로는 아직 저장 안 됨)
      // ★ 변경 (2026-12-08 — PR #64 리뷰 반영): 저장 API 연결 전이라 실제 서비스에 반영되지 않는다는 사실을 함께 안내 (미현 님 리뷰: 운영자가 실제로 반영됐다고 오해할 수 있음)
      text: "입력을 확인했습니다. 실제 서비스에는 아직 반영되지 않습니다.",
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
        {/* 글자·고르기 입력칸 6개 */}
        <AdminNoticeEditorFields values={values} onChange={handleChange} />

        {/* 이미지 첨부 칸 */}
        <AdminNoticeImageField
          images={values.images}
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
            {/* ★ 변경 (2026-12-04, Admin #10): "/notices" → listHref (같은 검색 결과의 목록으로 돌아감) */}
            <Link href={listHref} className="block px-4 py-2.5 text-label-13 font-bold">
              취소
            </Link>
          </span>

          {/* 등록(새 공지) / 수정(기존 공지). type="submit": 눌리면 위 form 의 onSubmit 이 불림 */}
          <button
            type="submit"
            className="rounded-md bg-primary px-5 py-2.5 text-label-13 font-bold text-white hover:bg-primary-hover"
          >
            {isEdit ? "수정" : "등록"}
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
