/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/loading.tsx
 * 화면: 관리자 화면 전체 (/ 과 그 아래 모든 주소) — 불러오는 중
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - Next.js 약속 이름 loading.tsx 입니다. 이 폴더(/)와 그 아래 화면을 불러오는 동안 자동으로 보입니다.
 *   (Next.js 16 문서 file-conventions/loading.md — page 를 Suspense 로 감싸 이 화면을 먼저 보여 줌)
 * - 사이드바 틀((admin)/layout.tsx)은 그대로 두고, 오른쪽 내용 자리만 이 화면으로 바뀝니다.
 *
 * [작동 순서]
 * 1) 사용자가 관리자 메뉴를 누름 → 2) 새 page.tsx 가 준비되는 동안 이 화면 → 3) 준비되면 자동으로 바뀜
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminLoadingSkeleton (features/admin/components/organisms)
 * - 이 파일을 부르는 것: Next.js (자동)
 *
 * [Server Component]
 * - 'use client' 없음.
 * ─────────────────────────────────────────────────────────────
 */

// 회색 자리 표시 부품
import { AdminLoadingSkeleton } from "@/features/admin/components/organisms/AdminLoadingSkeleton";

// Next.js 가 부르는 대표 함수 (이름은 자유, 약속은 파일 이름 loading.tsx)
export default function AdminLoading() {
  return (
    // 다른 관리자 화면과 같은 본문 여백 (p-8)
    <main className="p-8">
      <AdminLoadingSkeleton />
    </main>
  );
}
