/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminFaqPreview.tsx
 * 화면: 관리자 FAQ 등록·수정 (/faqs/new, /faqs/[id]/edit) 의 "미리보기" 카드
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 지금 입력칸에 적힌 값으로 FAQ 한 개가 대략 어떻게 보일지 보여 주는 카드입니다. [미리보기] 버튼을 눌렀을 때만 나타납니다.
 * - 보여 주기만 합니다. (Q 질문 / A 답변 / 게시 상태·고정 안내 한 줄) 사용자 화면의 진짜 모양과는 다릅니다.
 *   사용자 쪽 FAQ 화면 디자인은 이 작업 범위가 아니라서, 입력한 내용을 확인하는 용도의 간단한 모양입니다. (판단 — #51 공지 미리보기와 같은 생각)
 *
 * [왜 organisms 인가]
 * - 질문 + 답변 + 안내 줄이 모여 "미리보기"라는 하나의 덩어리를 이루므로 organisms 에 둡니다.
 *
 * [화면 배치]
 * - 카드 제목 "미리보기" → 회색 상자 안에 "Q. 질문"(굵게) → "A. 답변" → 작은 글자 한 줄(게시 상태 · 고정 여부)
 * - 비어 있는 칸은 "(질문 없음)" "(답변 없음)" 처럼 흐린 안내 글로 보여 줍니다.
 *
 * [값의 출처]
 * - 모두 입력값 상자(values)의 값 (types/admin-faq-form.ts). 날짜 "2026-12-31" → "2026.12.31" 로 목록 표와 같은 점 모양으로 바꿔 보여 줍니다.
 *
 * [작동 순서]
 * 1) 묶음 부품이 [미리보기]가 눌린 동안에만 이 카드를 그리고, 지금 입력값 상자를 넘겨줍니다.
 * 2) 입력칸을 고치면 값이 바뀌어 이 카드도 바로 따라 바뀝니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminFaqFormValues 타입, 게시 상태 이름표 (types/admin-faq-form.ts)
 * - 이 부품을 부르는 곳: templates/AdminFaqEditorTemplate.tsx
 * - 본보기: organisms/AdminNoticePreview.tsx (#51)
 *
 * [Server Component]
 * - 'use client' 없음. 받은 값을 그리기만 합니다. (묶음 부품 안에서 불려 함께 그려짐)
 * ─────────────────────────────────────────────────────────────
 */

// 게시 상태 이름표 ("게시", "숨김")
import { adminFaqVisibilityOptionLabels } from "@/features/admin/types/admin-faq-form";
// 입력값 상자 모양 (모양만 쓰므로 import type)
import type { AdminFaqFormValues } from "@/features/admin/types/admin-faq-form";

// 이 부품이 받는 값: values = 지금 입력값 상자
type AdminFaqPreviewProps = Readonly<{
  values: AdminFaqFormValues;
}>;

// 날짜 칸 글자 "2026-12-31" 을 목록 표와 같은 "2026.12.31" 모양으로 바꾸는 작은 함수
// replace(/-/g, "."): 줄표(-)를 모두 점(.)으로
const toDisplayDate = (value: string) => value.replace(/-/g, ".");

// 이름 붙여 내보내기
export function AdminFaqPreview({ values }: AdminFaqPreviewProps) {
  // 작은 글자 한 줄에 이어 붙일 조각들: 게시 상태, (고정이면) 고정 안내
  const metaParts = [`게시 상태: ${adminFaqVisibilityOptionLabels[values.visibility]}`];
  // 상단 고정이면 "상단 고정 ~ 2026.12.31" 또는 종료일이 없으면 "상단 고정 (계속)"
  if (values.pinned) {
    metaParts.push(
      values.pinnedUntil ? `상단 고정 ~ ${toDisplayDate(values.pinnedUntil)}` : "상단 고정 (계속)",
    );
  }

  return (
    // 흰 카드 상자 + 영역 이름(아래 h2 와 연결)
    <section
      aria-labelledby="admin-faq-preview-title"
      className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-5"
    >
      {/* 카드 제목 */}
      <h2 id="admin-faq-preview-title" className="text-body-15 font-bold text-ink">
        미리보기
      </h2>

      {/* 회색 상자: 실제 FAQ 처럼 보이는 부분 */}
      <div className="flex flex-col gap-3 rounded-md bg-subtle p-4">
        {/* Q. 질문: 비어 있으면 흐린 안내 글. break-words: 긴 글자는 칸 안에서 줄을 바꿈 */}
        <h3
          className={`text-body-15 font-bold break-words ${values.title ? "text-ink" : "text-muted"}`}
        >
          Q. {values.title || "(질문 없음)"}
        </h3>
        {/* A. 답변: whitespace-pre-wrap = 입력한 줄바꿈 그대로 보여 줌 */}
        <p
          className={`text-label-14 break-words whitespace-pre-wrap ${values.content ? "text-ink" : "text-muted"}`}
        >
          A. {values.content || "(답변 없음)"}
        </p>
        {/* 게시 상태 · 고정 안내 한 줄 */}
        <p className="text-label-12 text-muted">{metaParts.join(" · ")}</p>
      </div>
    </section>
  );
}
