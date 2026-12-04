/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/molecules/AdminStatusMessage.tsx
 * 화면: 관리자 화면 전체 — "문제가 생겼어요"(error) · "찾는 항목이 없어요"(not-found) 안내 상자
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 오류·없음 안내에 같이 쓰는 흰 카드 상자입니다. 큰 제목 · 설명 · 버튼 자리(children)만 있습니다.
 * - 어떤 일이 일어났는지(제목·설명)와 무엇을 누를지(버튼)는 부르는 쪽(app 의 error.tsx · not-found.tsx)이 정합니다.
 *
 * [화면 배치]
 * - Figma 에 오류 화면 그림은 없어서, 다른 관리자 화면의 흰 카드(rounded-xl · border · bg-surface)와 같은 모양으로 둡니다. (판단)
 * - 위에서 아래로: 작은 알림 글자(kind) → 큰 제목 → 설명 → 버튼 줄
 *
 * [작동 순서]
 * 1) error.tsx 또는 not-found.tsx 가 제목·설명·버튼을 넘김
 * 2) 이 부품은 그리기만 함
 *
 * [연결점]
 * - 이 부품을 부르는 곳: src/app/(admin)/error.tsx, src/app/(admin)/not-found.tsx
 *
 * [Server / Client]
 * - 'use client' 없음. 그리기만 합니다. (Client 인 error.tsx 안에서 써도 괜찮음)
 * ─────────────────────────────────────────────────────────────
 */

// 버튼 자리(children)의 모양
import type { ReactNode } from "react";

// 받는 값: 작은 알림 글자 / 큰 제목 / 설명 / 버튼들
type AdminStatusMessageProps = Readonly<{
  kind: string;
  title: string;
  description: string;
  children?: ReactNode;
}>;

// 이름 붙여 내보내기
export function AdminStatusMessage({
  kind,
  title,
  description,
  children,
}: AdminStatusMessageProps) {
  return (
    // role="alert" 대신 section + 제목: 페이지를 열자마자 화면 읽기 프로그램이 제목을 읽음
    <section
      aria-labelledby="admin-status-title"
      className="flex max-w-xl flex-col gap-3 rounded-xl border border-border bg-surface p-8"
    >
      {/* 작은 알림 글자 (예: "오류", "404") */}
      <p className="text-label-13 font-bold text-muted">{kind}</p>
      {/* 큰 제목 */}
      <h1 id="admin-status-title" className="text-display-30 font-bold text-ink">
        {title}
      </h1>
      {/* 설명: 쉬운 말로 무엇이 일어났고 무엇을 하면 되는지 */}
      <p className="text-body-15 text-muted">{description}</p>
      {/* 버튼 줄 (다시 시도 · 목록으로 등) */}
      {children && <div className="mt-2 flex flex-wrap gap-2">{children}</div>}
    </section>
  );
}
