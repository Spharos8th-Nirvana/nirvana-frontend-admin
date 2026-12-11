/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/not-found.tsx  (★ 새 파일 2026-12-11, 관리자 API 전체 시험에서 찾음)
 * 화면: 아예 없는 주소 (예 /qna, /no-such-page) — 404 안내
 * ─────────────────────────────────────────────────────────────
 *
 * [왜 만들었나]
 * - 관리자 화면 안의 404 는 (admin)/not-found.tsx 가 맡지만, 메뉴에 없는 주소는 Next.js 규칙상
 *   맨 위(app)의 not-found 가 맡습니다. 이 파일이 없어서 Next.js 기본 영어 화면("This page could not be found.")이 나왔습니다.
 * - 이제 같은 한국어 안내 상자(AdminStatusMessage)로 보여 줍니다.
 *
 * [작동 순서]
 * 1) 없는 주소로 들어옴 → 2) 이 화면 (HTTP 404) → 3) [대시보드로] (로그인 전이면 로그인 화면으로 이동)
 *
 * [Server Component]
 * - 'use client' 없음.
 * ─────────────────────────────────────────────────────────────
 */

// 페이지 이동 링크
import Link from "next/link";
// 흰 카드 안내 상자 (관리자 화면 안 404 와 같은 부품)
import { AdminStatusMessage } from "@/features/admin/components/molecules/AdminStatusMessage";

// Next.js 가 부르는 대표 함수
export default function NotFound() {
  return (
    <main className="p-8">
      <AdminStatusMessage
        kind="404"
        title="페이지를 찾을 수 없어요"
        description="주소가 바뀌었거나 없는 페이지예요. 주소를 다시 확인해 주세요."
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
