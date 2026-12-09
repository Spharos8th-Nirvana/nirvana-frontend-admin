/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminFaqEditorTemplate.tsx
 * 화면: 관리자 FAQ 등록·수정 (/faqs/new, /faqs/[id]/edit) 의 "입력 묶음" (입력값을 기억하는 곳)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - FAQ 등록·수정 화면의 흰 카드(입력칸 + 버튼 줄)를 한데 묶고, 입력값을 이 파일 한 곳에서만 기억합니다. (학교 비유: 선생님)
 *   입력칸은 "바뀌었어요!" 하고 알리기만 하고, 이 파일이 값 상자(values)를 새로 만들어 다시 나눠 줍니다.
 * - 등록과 수정이 같은 화면입니다. (Figma 그림 이름 "자주 묻는 질문 작성·수정" — 공지 #51 메모 "수정 시 기존 값이 채워짐" 과 같은 방식)
 *     · faq 를 안 받으면 = 새 FAQ 등록: 빈 칸으로 시작, 버튼 글자 "등록"
 *     · faq 를 받으면   = FAQ 수정: 그 FAQ 의 값이 칸에 채워진 채 시작, 버튼 글자 "수정"
 *
 * [화면 안에서만 반응하는 것] — 저장 없음 (API 확정 후 별도 Issue)
 * - 입력칸: 쓰는 대로 바뀜 / 상단 고정을 켜야 종료일 칸이 열림
 * - [미리보기]: 누르면 아래에 미리보기 카드가 열리고 다시 누르면 닫힘
 * - [등록]/[수정]: 빠진 칸이 있으면 빨간 글자로 알려 주고, 모두 채웠으면 "아직 저장되지 않습니다" 안내를 보여 줌
 * - [취소]: FAQ 관리 목록(/faqs)으로 돌아감
 * - ★ 변경 (2026-12-05, 새 Admin #38): 입력이 처음 값과 달라졌으면, 탭 닫기 · 새로고침 · [취소] · 메뉴 이동 전에
 *   "저장하지 않은 내용이 있어요" 확인을 받음 (utils/use-unsaved-changes-warning.ts). 아직 서버 저장이 없어
 *   [등록]/[수정]을 눌러도 경고는 남음 — 저장 API 를 연결할 때 저장 성공 뒤 경고를 끄도록 바꿈
 *
 * [빠진 칸 검사 — DDL 규칙에 맞춤]
 * - 질문: 비면 안 됨 (DDL posts.title NOT NULL) / 답변: 비면 안 됨 (DDL posts.content NOT NULL)
 * - ⚠️ 이 검사는 화면 도우미일 뿐, 최종 검사는 서버(Spring Boot)가 합니다. (AGENTS.md "핵심 규칙은 서버가 최종 처리")
 *
 * [정하지 않은 것 — 팀 확인 필요]
 * - 고정 개수 제한(boardTypes.maxPinCount 기본 5): 정해진 규칙이 없어 막지 않음 (#48·#51 과 같음)
 * - 숨김을 고른 FAQ 를 고정해도 되는지: 규칙이 없어 막지 않음 (#54 목록과 같음)
 * - 노출 순서: Figma 목록 메모 "노출순서는…" 이 잘려 있어 순서 칸을 만들지 않음 (#54 와 같음)
 *
 * [작동 순서]
 * 1) 페이지가 faq(수정일 때만)를 넘겨줍니다.
 * 2) useState 로 입력값 상자(values), [미리보기] 열림 여부, 안내 글(message)을 기억합니다. 처음 값은 createInitialValues 가 만듭니다.
 * 3) 입력칸이 바뀌면 handleChange 가 바뀐 칸만 덮어쓴 새 상자로 바꿉니다.
 * 4) [등록]/[수정] → handleSubmit 이 빠진 칸을 검사해 안내 글을 정합니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: useState, next/link, AdminFaq 타입, AdminFaqFormValues 타입, AdminFaqEditorFields, AdminFaqPreview
 * - 이 부품을 부르는 곳: src/app/(admin)/faqs/new/page.tsx, src/app/(admin)/faqs/[id]/edit/page.tsx
 * - 본보기: templates/AdminNoticeEditorTemplate.tsx (#51 — 같은 구조, 이미지 칸만 없음)
 *
 * [Client Component]
 * - "use client": 기억 상자(useState)와 입력·클릭 반응은 브라우저에서만 되므로. 이 화면에서 이 파일 하나뿐입니다.
 * - [취소] 링크의 글자색은 감싸는 <span> 에 줍니다. (#51 과 같은 방식 — 링크가 감싼 요소의 색을 물려받게)
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 Client Component 라는 표시 (맨 위 코드 줄)
"use client";

// 화면 이동 링크 (Next.js 공용) — [취소]
import Link from "next/link";
// 기억 상자
import { useState } from "react";
// FAQ 모양 (수정할 FAQ 를 받을 때)
import type { AdminFaq } from "@/features/admin/types/admin-faq";
// 입력값 상자 모양
import type { AdminFaqFormValues } from "@/features/admin/types/admin-faq-form";
// 입력칸 묶음
import { AdminFaqEditorFields } from "@/features/admin/components/organisms/AdminFaqEditorFields";
// 미리보기 카드
import { AdminFaqPreview } from "@/features/admin/components/organisms/AdminFaqPreview";
// ★ 변경 (2026-12-05, 새 Admin #38): 저장하지 않고 나갈 때 경고 도우미
import { useUnsavedChangesWarning } from "@/features/admin/utils/use-unsaved-changes-warning";

// 이 부품이 받는 값: faq = 수정할 FAQ (새로 쓸 때는 안 넘김 → ? 로 "없어도 됨")
type AdminFaqEditorTemplateProps = Readonly<{
  faq?: AdminFaq;
}>;

// 안내 글 하나: kind = error(빨강, 빠진 칸) / info(보통, 저장 안내), text = 보여 줄 글
type EditorMessage = Readonly<{
  kind: "error" | "info";
  text: string;
}>;

// ★ 변경 (2026-12-07 — 화면 메모 정리): 개발 · 검토용 메모(DB 표 이름 · Figma · 팀 확인 · 임시 상태)를 화면에서 빼고,
//   관리자에게 필요한 안내만 짧게 남김. 뺀 메모는 아래 주석에 그대로 보관 (화면에는 안 보임)
// 화면 아래 규칙 안내 (관리자용)
const ruleNotes = ["등록과 수정이 같은 화면입니다 (수정할 때는 기존 값이 채워짐)"];
// [화면에서 뺀 메모 — 보관] 아래 두 줄은 입력 칸 안내와 겹쳐서 뺌
// - 숨김을 고르면 사용자 화면에 보이지 않습니다 (DB posts.hidden) — 공개 상태 칸 아래 안내와 같음
// - 상단 고정 종료일은 비워 두면 계속 고정 (DB postPins.pinnedUntil) — 종료일 칸 이름에 이미 있음

// 처음 입력값 상자를 만듭니다: 수정이면 그 FAQ 의 값, 등록이면 빈 값
function createInitialValues(faq?: AdminFaq): AdminFaqFormValues {
  // 새 FAQ: 모두 빈 칸, 게시, 고정 끔
  if (faq === undefined) {
    return { title: "", content: "", visibility: "visible", pinned: false, pinnedUntil: "" };
  }
  // 수정: FAQ 값을 칸에 맞는 모양으로 채움
  return {
    // 목록 타입의 question = DDL posts.title
    title: faq.question,
    // 답변이 없는 FAQ 는 빈 칸으로 (?? = 왼쪽이 없으면 오른쪽 값)
    content: faq.content ?? "",
    // hidden 참/거짓 → 라디오 값 글자
    visibility: faq.hidden ? "hidden" : "visible",
    pinned: faq.pinned,
    // 임시 데이터에 종료일이 없어 빈 칸(= 계속 고정)으로 시작 (API 확정 후 pinnedUntil 연결)
    pinnedUntil: "",
  };
}

// 이름 붙여 내보내기
export function AdminFaqEditorTemplate({ faq }: AdminFaqEditorTemplateProps) {
  // 수정 화면인지 (faq 가 있으면 수정)
  const isEdit = faq !== undefined;
  // 입력값 상자를 기억. useState(함수): 처음 한 번만 createInitialValues 를 실행해 처음 값으로 씀
  const [values, setValues] = useState<AdminFaqFormValues>(() => createInitialValues(faq));
  // ★ 변경 (2026-12-05, 새 Admin #38): 처음 값을 따로 기억 (비교 기준 — 한 번 만든 뒤 바뀌지 않음)
  const [initialValues] = useState<AdminFaqFormValues>(() => createInitialValues(faq));
  // ★ 변경: 칸 값을 글자로 바꿔 처음 값과 비교 → 하나라도 다르면 "저장하지 않은 변경 있음"
  const hasUnsavedChanges = JSON.stringify(values) !== JSON.stringify(initialValues);
  // ★ 변경: 변경이 있을 때만 나가기 전에 확인 (탭 닫기 · 새로고침 · [취소] · 메뉴)
  useUnsavedChangesWarning(hasUnsavedChanges);
  // [미리보기] 카드가 열려 있는지
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  // 버튼 줄에 보여 줄 안내 글 (없으면 null)
  const [message, setMessage] = useState<EditorMessage | null>(null);

  // 입력칸이 바뀌면: 바뀐 칸만 덮어쓴 새 상자로 바꾸고, 예전 안내 글은 지움
  function handleChange(patch: Partial<AdminFaqFormValues>) {
    setValues((current) => ({ ...current, ...patch }));
    setMessage(null);
  }

  // [등록]/[수정]을 누르면: 빠진 칸이 있는지 보고 안내 글을 정함 (저장은 안 함)
  function handleSubmit() {
    // trim(): 앞뒤 빈칸을 뺀 글자. 빈칸만 쓴 것도 "비었다"고 봄
    if (values.title.trim() === "") {
      setMessage({ kind: "error", text: "질문을 입력해 주세요." });
      return;
    }
    if (values.content.trim() === "") {
      setMessage({ kind: "error", text: "답변을 입력해 주세요." });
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
        aria-label={isEdit ? "FAQ 수정" : "FAQ 등록"}
        noValidate
        onSubmit={(event) => {
          // form 기본 동작(페이지 새로고침)을 막고 우리 검사 함수를 부름
          event.preventDefault();
          handleSubmit();
        }}
        className="flex flex-col gap-6 rounded-xl border border-border bg-surface p-6"
      >
        {/* 입력칸 묶음 (질문·답변·게시 상태·상단 고정) */}
        <AdminFaqEditorFields values={values} onChange={handleChange} />

        {/* ── 버튼 줄: 왼쪽 안내 글, 오른쪽 [미리보기] [취소] [등록/수정] (Figma 순서) ── */}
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
            <Link href="/faqs" className="block px-4 py-2.5 text-label-13 font-bold">
              취소
            </Link>
          </span>

          {/* 등록(새 FAQ) / 수정(기존 FAQ). type="submit": 눌리면 위 form 의 onSubmit 이 불림 */}
          <button
            type="submit"
            className="rounded-md bg-primary px-5 py-2.5 text-label-13 font-bold text-white hover:bg-primary-hover"
          >
            {isEdit ? "수정" : "등록"}
          </button>
        </div>
      </form>

      {/* 미리보기가 열려 있을 때만 (A && B = A 가 참일 때만 B 를 그림) */}
      {isPreviewOpen && <AdminFaqPreview values={values} />}

      {/* 규칙 안내 (작은 흐린 글자) */}
      <ul className="flex flex-col gap-1 text-label-12 text-muted">
        {ruleNotes.map((note) => (
          <li key={note}>· {note}</li>
        ))}
      </ul>
    </div>
  );
}
