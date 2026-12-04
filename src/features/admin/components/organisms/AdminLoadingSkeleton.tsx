/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminLoadingSkeleton.tsx
 * 화면: 관리자 화면 전체 — 화면을 불러오는 동안 잠깐 보이는 "자리 표시"
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자 화면을 여는 동안(서버가 화면을 만드는 동안) 사이드바 오른쪽에 잠깐 보이는 회색 상자들입니다.
 *   제목 줄 · 검색줄 · 표 자리를 흐린 회색으로 그려 "곧 나와요"를 보여 줍니다. (스켈레톤)
 * - 지금은 임시 데이터라 거의 순간적으로 지나가지만, API 를 붙이면 기다리는 시간이 생깁니다.
 *
 * [화면 배치]
 * - Figma 그림은 없어서 관리자 목록 화면(제목 → 검색줄 → 흰 카드 표)과 같은 배치로 둡니다. (판단)
 * - animate-pulse: 천천히 깜빡여 "불러오는 중"임을 알림. 움직임을 줄이는 설정(motion-reduce)에서는 멈춤
 *
 * [작동 순서]
 * 1) 사용자가 관리자 메뉴를 누름
 * 2) Next.js 가 새 화면을 준비하는 동안 app 의 loading.tsx 가 이 부품을 바로 보여 줌
 * 3) 화면이 준비되면 자동으로 바뀜
 *
 * [연결점]
 * - 이 부품을 부르는 곳: src/app/(admin)/loading.tsx
 *
 * [Server Component]
 * - 'use client' 없음. 그리기만 합니다.
 * ─────────────────────────────────────────────────────────────
 */

// 회색 막대 공통 모양
const barClassName = "rounded-md bg-subtle motion-safe:animate-pulse";

// 표 자리에 그릴 줄 수
const ROWS = 6;

// 이름 붙여 내보내기
export function AdminLoadingSkeleton() {
  return (
    // role="status" + aria-label: 화면 읽기 프로그램이 "관리자 화면을 불러오는 중"이라고 읽음
    // aria-busy: 아직 내용이 준비 중임을 알림
    <div
      role="status"
      aria-label="관리자 화면을 불러오는 중"
      aria-busy="true"
      className="flex flex-col gap-6"
    >
      {/* 제목 자리 */}
      <div className={`${barClassName} h-9 w-48`} />
      {/* 검색줄 자리 (흰 카드 + 회색 칸 3개) */}
      <div className="flex flex-wrap gap-4 rounded-xl border border-border bg-surface p-5">
        <div className={`${barClassName} h-12 min-w-60 flex-1`} />
        <div className={`${barClassName} h-12 w-40`} />
        <div className={`${barClassName} h-12 w-40`} />
      </div>
      {/* 표 자리 (흰 카드 + 회색 줄 6개) */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-5">
        <div className={`${barClassName} h-10 w-full`} />
        {Array.from({ length: ROWS }, (_, index) => (
          <div key={index} className={`${barClassName} h-8 w-full`} />
        ))}
      </div>
      {/* 화면 읽기 프로그램용 글자 (눈에는 안 보임) */}
      <span className="sr-only">불러오는 중입니다.</span>
    </div>
  );
}
