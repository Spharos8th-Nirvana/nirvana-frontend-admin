/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/notices/page.tsx
 * 화면: 관리자 공지 관리 (브라우저 주소 /notices)
 *
 * ★ 변경 (2026-12-03, 검색·필터 실제 동작): 주소 뒤 검색 조건(searchParams, 예 ?status=…)을 await 로 꺼내
 *   utils/admin-list-search.ts 의 parseNoticeSearch · filterNotices 로 정리·필터한 목록만 표에 넘기고, 조건은 검색줄 칸에 다시 채웁니다.
 *   Next.js 16 에서 searchParams 는 Promise (page.md "Handling filtering with searchParams"). 요약 카드 등 전체 숫자는 걸러지지 않은 목록 그대로.
 *   API 가 생기면 search 를 API 에 넘기고 filterNotices 만 빼면 됩니다.
 *
 * ★ 변경 (2026-12-04, Admin #10 — 목록 복귀 때 검색 조건 유지): 지금 검색 조건을 주소 글자(searchSuffix)로 만들어
 *   목록 묶음에 넘깁니다. 표의 [+ 공지 작성]·[수정] 링크가 그 글자를 달고 새 탭을 열고,
 *   작성·수정 화면의 [취소]·"공지 관리" 위치 링크가 같은 조건의 목록으로 돌아옵니다. (전에는 늘 전체 목록 /notices 로 돌아감)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /notices 에 들어왔을 때 보는 "공지 관리" 목록 페이지입니다.
 * - "조립만" 합니다: 제목 + 검색줄(AdminNoticeSearchBar) + 공지 목록 묶음(AdminNoticesTemplate) + 규칙 안내
 * - 공지는 관리자만 작성합니다. ★ 변경: 작성·수정 화면(새 탭, Figma 9-1)이 생겨서, 목록 표의 [+ 공지 작성]·[수정]이 그 화면(/notices/new, /notices/<id>/edit)을 새 탭으로 엽니다. (이 파일은 바뀐 것 없이 설명만 고침)
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/notices/page.tsx  →  /notices
 * - 사이드바 "공지 관리" 메뉴 주소와 같습니다. 이 파일이 생기기 전에는 404 였습니다.
 *
 * [작동 순서]
 * 1) 사이드바 "공지 관리" → 루트 틀 → 관리자 틀(사이드바 강조) → 이 파일
 * 2) ★ 변경 (#117): 임시 공지 대신 community NOTICE 게시판 공지(getAdminNotices)를 받아 묶음 부품에 넘김
 * 3) 탭 제목 "공지 관리 | NIRVANA"
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminNoticeSearchBar (molecules), AdminNoticesTemplate (templates), getAdminNotices (api — #117)
 * - 이 파일을 부르는 것: Next.js (주소 /notices)
 * - 본보기: src/app/(admin)/reports/page.tsx (#46)
 *
 * [Server Component]
 * - 'use client' 없음. 클릭 반응은 AdminNoticesTemplate 안에서만.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 검색줄 (★ 변경 2026-12-03: 실제로 거름)
import { AdminNoticeSearchBar } from "@/features/admin/components/molecules/AdminNoticeSearchBar";
// 공지 목록 묶음 (유일한 Client Component)
import { AdminNoticesTemplate } from "@/features/admin/components/templates/AdminNoticesTemplate";
// ★ 변경 (#117): 임시 공지 → 서버 공지 목록 / 실패 이유 안내
import { getAdminNotices } from "@/features/admin/api/admin-notice-api";
import { adminApiDetailNotice } from "@/features/admin/api/admin-api-notice";
// ★ 변경: 주소의 검색 조건 정리 + 목록 거르기 도우미
// ★ 변경 (2026-12-04, Admin #10): + noticeSearchSuffix — 검색 조건을 주소 뒤 글자로 (작성·수정 링크에 붙임)
import {
  filterNotices,
  noticeSearchSuffix,
  parseNoticeSearch,
} from "@/features/admin/utils/admin-list-search";

// ★ 변경: 이 페이지가 받는 값 — 주소 뒤 검색 조건 (Next.js 16: Promise)
type PageProps = Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

// 탭 제목: "공지 관리 | NIRVANA"
export const metadata: Metadata = {
  title: "공지 관리",
};

// ★ 변경 (2026-12-07 — 화면 메모 정리): 개발 · 검토용 메모(DB 표 이름 · Figma · 팀 확인 · 임시 상태)를 화면에서 빼고,
//   관리자에게 필요한 안내만 짧게 남김. 뺀 메모는 아래 주석에 그대로 보관 (화면에는 안 보임)
// 아래 규칙 안내 (관리자용)
// ★ 변경 (#117): 고정 안내 → 실제 연결 규칙 안내
const ruleNotes = [
  "공지 작성·수정은 새 탭에서 열립니다.",
  "게시한 공지는 커뮤니티 공지사항에 보입니다.",
  "직접 쓴 공지만 수정할 수 있습니다.",
];
// [화면에서 뺀 개발 메모 — 보관]
// - 공지는 관리자만 작성 (Figma 회색 메모)
// - 고정 개수 제한 여부는 팀 결정 필요

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page
// ★ 변경: async — searchParams(Promise)를 await 로 꺼내기 위해
export default async function AdminNoticesPage({ searchParams }: PageProps) {
  // ★ 변경: 주소의 검색 조건 → 정리된 조건 (모르는 값은 "전체")
  const search = parseNoticeSearch(await searchParams);
  // ★ 변경 (#117): 서버에서 공지 목록을 받음 (공개 공지 + 내 임시저장·숨김 공지)
  const result = await getAdminNotices();

  return (
    // 본문: 여백 32px, 위에서 아래로(사이 24px)
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (Figma 글자 "공지 관리") */}
      <h1 className="text-display-30 font-bold text-ink">공지 관리</h1>

      {/* 검색줄 (★ 변경 2026-12-03: 실제로 거름) */}
      <AdminNoticeSearchBar values={search} />

      {/* 공지 목록 (고정 버튼은 화면 안에서 동작) */}
      {/* ★ 변경: 걸러진 목록(rows)만. key: 조건이 바뀌면 새로 그려 고른 줄을 비움 */}
      {/* ★ 변경 (2026-12-04, Admin #10): searchSuffix — 지금 검색 조건 "?keyword=…" (없으면 ""). 표의 작성·수정 링크에 붙음 */}
      {/* ★ 변경 (#117): 목록을 못 받으면 이유 안내 (임시 데이터는 보여 주지 않음) */}
      {result.kind !== "ok" ? (
        <p
          role="alert"
          className="rounded-xl border border-border bg-surface p-5 text-label-14 text-error"
        >
          {adminApiDetailNotice(result, "공지")}
        </p>
      ) : (
        <AdminNoticesTemplate
          notices={filterNotices(result.data, search)}
          searchSuffix={noticeSearchSuffix(search)}
        />
      )}

      {/* 규칙 안내 (관리자용) */}
      <ul className="flex flex-col gap-1 text-label-12 text-muted">
        {ruleNotes.map((note) => (
          <li key={note}>· {note}</li>
        ))}
      </ul>
    </main>
  );
}
