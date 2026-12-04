/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminFaqsTemplate.tsx
 * 화면: 관리자 FAQ 관리 (/faqs) 의 "자주 묻는 질문 목록 + 숨김 목록" 묶음 (숨김 여부를 기억하는 곳)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - FAQ 목록을 한 곳에서 기억하고, 숨김(hidden) 값에 따라 두 표로 나눠 보여 줍니다. (학교 비유: 선생님)
 *     hidden = false → 위 "자주 묻는 질문 목록" / hidden = true → 아래 "숨김 목록"
 * - [숨김]을 누르면 그 FAQ 가 아래 표로, [게시]를 누르면 위 표로 옮겨 갑니다. (화면 안에서만, 새로고침하면 처음으로)
 * - 위 표는 고정이 앞, 그 안에서는 작성일이 늦은 것이 앞
 *
 * [정하지 않은 것 — 팀 확인 필요]
 * - 숨긴 FAQ 의 고정을 풀지: DDL 에 규칙이 없어 고정 표시를 그대로 둠
 * - 노출 순서: Figma 메모 "노출순서는…" (글이 잘려 있음). posts 에 순서 칸이 없어 지금은 고정 → 작성일 순
 *
 * [작동 순서]
 * 1) 페이지가 FAQ 목록을 faqs 로 넘겨줍니다.
 * 2) useState 로 FAQ 목록을 기억 (처음 값 = 받은 목록)
 * 3) [숨김]/[게시] → handleToggleHidden 이 그 FAQ 의 hidden 을 뒤집은 새 목록으로 바꿈
 * 4) hidden 으로 두 묶음으로 나눠 AdminFaqTable 을 두 번 그림
 *
 * [연결점]
 * - 가져다 쓰는 것: useState, AdminFaq 타입, AdminFaqTable
 * - 이 부품을 부르는 것: src/app/(admin)/faqs/page.tsx
 * - 본보기: templates/AdminNoticesTemplate.tsx (#48)
 *
 * [Client Component]
 * - "use client": 기억 상자(useState)와 클릭 반응은 브라우저에서만 되므로. 이 화면에서 이 파일 하나뿐입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 Client Component 라는 표시 (맨 위 코드 줄)
"use client";

// 기억 상자
import { useState } from "react";
// FAQ 모양
import type { AdminFaq } from "@/features/admin/types/admin-faq";
// FAQ 표 (두 번 씀)
import { AdminFaqTable } from "@/features/admin/components/organisms/AdminFaqTable";

// 받는 값: faqs = FAQ 목록
type AdminFaqsTemplateProps = Readonly<{
  faqs: AdminFaq[];
}>;

// 이름 붙여 내보내기
export function AdminFaqsTemplate({ faqs }: AdminFaqsTemplateProps) {
  // FAQ 목록을 기억 (숨김을 바꾸면 이 목록을 새로 만들어 넣음)
  const [faqList, setFaqList] = useState<AdminFaq[]>(faqs);

  // [숨김]/[게시]가 눌리면: 그 FAQ 만 hidden 을 뒤집은 새 목록으로 바꿈
  function handleToggleHidden(target: AdminFaq) {
    setFaqList((current) =>
      current.map((faq) => (faq.id === target.id ? { ...faq, hidden: !faq.hidden } : faq)),
    );
  }

  // 위 표: 숨기지 않은 FAQ. 고정이 앞, 그 안에서는 작성일이 늦은 것이 앞 ("2026.11.29" 글자 순서 = 날짜 순서)
  const visibleFaqs = faqList
    .filter((faq) => !faq.hidden)
    .sort((a, b) =>
      a.pinned !== b.pinned ? (a.pinned ? -1 : 1) : b.createdAt.localeCompare(a.createdAt),
    );
  // 아래 표: 숨긴 FAQ. 작성일이 늦은 것이 앞
  const hiddenFaqs = faqList
    .filter((faq) => faq.hidden)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    // 위에서 아래로 두 표, 사이 24px
    <div className="flex flex-col gap-6">
      {/* 위: 자주 묻는 질문 목록 (Figma 글자) + [+ FAQ 등록] */}
      <AdminFaqTable
        title="자주 묻는 질문 목록"
        sectionId="admin-faq-visible-title"
        faqs={visibleFaqs}
        onToggleHidden={handleToggleHidden}
        showCreate
      />
      {/* 아래: 숨김 목록 (Figma 글자) */}
      <AdminFaqTable
        title="숨김 목록"
        sectionId="admin-faq-hidden-title"
        faqs={hiddenFaqs}
        onToggleHidden={handleToggleHidden}
      />
    </div>
  );
}
