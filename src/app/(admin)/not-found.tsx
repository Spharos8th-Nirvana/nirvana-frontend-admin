/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/not-found.tsx
 * 화면: 관리자 화면 전체 — 찾는 항목이 없어요 (404)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - Next.js 약속 이름 not-found.tsx 입니다. 관리자 화면 안에서 notFound() 를 부르면 이 안내가 보입니다.
 *   예) 없는 번호의 수정 화면 /faqs/missing-id/edit, /notices/missing-id/edit, /notifications/missing-id/edit
 * - 전에는 Next.js 기본 영어 화면("This page could not be found.")이 나왔습니다. 이제 사이드바가 남은 한국어 안내입니다.
 * - 아예 없는 주소(예 /qna)는 Next.js 규칙상 맨 위(app)의 not-found 가 맡습니다. ★ 변경 (2026-12-11): src/app/not-found.tsx 를 만들어 한국어로 나옴
 *
 * [작동 순서]
 * 1) 수정 화면이 없는 번호를 받음 → page.tsx 가 notFound() → 2) 이 화면 → 3) [대시보드로] 또는 뒤로 가기
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminStatusMessage (molecules), Link
 *
 * [Server Component]
 * - 'use client' 없음.
 * ─────────────────────────────────────────────────────────────
 */

// 페이지 이동 링크
import Link from "next/link";
// 흰 카드 안내 상자
import { AdminStatusMessage } from "@/features/admin/components/molecules/AdminStatusMessage";

// Next.js 가 부르는 대표 함수
export default function AdminNotFound() {
  return (
    <main className="p-8">
      <AdminStatusMessage
        kind="404"
        title="찾는 항목이 없어요"
        description="주소가 바뀌었거나 이미 지워진 항목일 수 있어요. 목록에서 다시 골라 주세요."
      >
        {/* [대시보드로]: 안전한 첫 화면으로 */}
        <Link
          href="/"
          className="rounded-md bg-primary px-5 py-2.5 text-label-14 font-bold text-white hover:bg-primary-hover"
        >
          대시보드로
        </Link>
      </AdminStatusMessage>
    </main>
  );
}
