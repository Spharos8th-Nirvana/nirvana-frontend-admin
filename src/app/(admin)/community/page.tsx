/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/community/page.tsx
 * 화면: 관리자 커뮤니티 관리 (브라우저 주소 /community)
 *
 * - ★ 변경 (#24): 카테고리 목록을 관리자 API(GET /api/v1/admin/boards/COMMUNITY/categories)로 받습니다.
 *   서버가 답하지 않거나 거절하면 기존 임시 카테고리 7개를 보여 주고 그 사실을 안내합니다.
 * - 추가·수정·순서 변경·보관·복원은 현재 화면에서만 반영됩니다.
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /community 에 들어왔을 때 보는 "커뮤니티 관리" 페이지입니다. (Figma "18. 커뮤니티 관리 (카테고리)")
 * - "조립만" 합니다: 제목 + 묶음 부품(AdminCommunityTemplate: 운영 중 표 · 보관 표 · 추가 칸) + 아래 규칙 안내
 * - 커뮤니티 게시판(DDL boardTypes.code = 'COMMUNITY')의 카테고리(DDL boardCategories)를 다룹니다.
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/community/page.tsx  →  /community
 * - 사이드바 "커뮤니티 관리" 메뉴 주소와 같습니다. 이 파일이 생기기 전에는 404 였습니다.
 *
 * [작동 순서]
 * 1) 사이드바 "커뮤니티 관리" → 루트 틀 → 관리자 틀(사이드바 강조) → 이 파일
 * 2) 관리자 API 로 카테고리 목록을 받아 묶음 부품에 넘김 (실패하면 임시 7개)
 * 3) 탭 제목 "커뮤니티 관리 | NIRVANA"
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminCommunityTemplate (templates), getAdminCommunityCategories (api), adminBoardCategories (data — 실패 때만)
 * - 이 파일을 부르는 것: Next.js (주소 /community)
 * - 본보기: src/app/(admin)/permissions/page.tsx (#59)
 *
 * [Server Component]
 * - 'use client' 없음. 클릭 반응은 AdminCommunityTemplate 안에서만.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// ★ 변경 (#104): [게시판 관리] 링크
import Link from "next/link";
// 운영 중 표 + 보관 표 + 추가 칸 묶음 (유일한 Client Component)
import { AdminCommunityTemplate } from "@/features/admin/components/templates/AdminCommunityTemplate";
// ★ 변경 (#24): 관리자 카테고리 API (서버에서만 실행)
import { getAdminCommunityCategories } from "@/features/admin/api/admin-community-api";
// 서버 목록을 못 받았을 때만 쓰는 임시 카테고리 7개
import { adminBoardCategories } from "@/features/admin/data/admin-community";

// 탭 제목: "커뮤니티 관리 | NIRVANA"
export const metadata: Metadata = {
  title: "커뮤니티 관리",
};

// ★ 변경 (2026-12-07 — 화면 메모 정리, PR #62): 개발 · 검토용 메모(DB 표 이름 · Figma · 팀 확인 · 임시 상태)를 화면에서 빼고,
//   관리자에게 필요한 안내만 짧게 남김. 뺀 메모는 아래 주석에 그대로 보관 (화면에는 안 보임)
// ★ 변경 (PR #65 리뷰 반영, 2026-12-09): develop 병합 때 되돌아간 5줄을 다시 2줄로 맞춤
// 아래 규칙 안내 (관리자용)
const ruleNotes = [
  "카테고리는 지우지 않고 보관·복원합니다.",
  "같은 이름의 카테고리는 만들 수 없습니다 (보관된 것 포함).",
];
// [화면에서 뺀 개발 메모 — 보관]
// - 카테고리는 관리자만 추가·이름 수정·순서 변경. 삭제 대신 보관 · 복원 (DB boardCategories.active)
// - 카테고리는 커뮤니티 게시판에서만 씀 (공지 · FAQ 에는 없음)
// - 보관된 카테고리의 기존 글을 어떻게 보여 줄지는 팀 결정 필요
// - Figma 의 끌어서 순서 바꾸기는 [↑][↓] 버튼으로 바꿈 (새 패키지 없이). 게시글 수는 posts 에서 세는 값이라 API 확인 필요
// - 순서 · 이름 · 보관 · 추가는 아직 화면 안에서만 바뀌고 새로고침하면 처음으로 (서버 저장은 API 연결 뒤)

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page
export default async function AdminCommunityPage() {
  // ★ 변경 (#24): 서버 목록을 먼저 받고, 못 받으면 임시 목록 + 안내 문장
  const result = await getAdminCommunityCategories();
  const categories = result.kind === "ok" ? result.data : adminBoardCategories;
  const fallbackNotice =
    result.kind === "ok"
      ? null
      : result.kind === "unauthorized"
        ? "로그인이 만료되어 서버 목록을 불러오지 못했습니다. 다시 로그인해 주세요. 아래는 임시 목록입니다."
        : // ★ 변경 (PR #65 리뷰 반영): 403 = 관리자 권한 부족. 다시 로그인해도 풀리지 않으므로 로그인 안내를 하지 않음
          result.kind === "forbidden"
          ? "이 계정에는 커뮤니티 카테고리를 관리할 권한이 없어 서버 목록을 불러오지 못했습니다. 아래는 임시 목록입니다."
          : "서버 목록을 불러오지 못했습니다. 아래는 임시 목록입니다.";

  return (
    // 본문: 여백 32px, 위에서 아래로(사이 24px) — 다른 관리자 화면과 같음
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (Figma 글자 "커뮤니티 관리") */}
      <h1 className="text-display-30 font-bold text-ink">커뮤니티 관리</h1>

      {/* ★ 변경 (2026-12-11, #104): 게시판 종류 관리 화면으로 가는 링크 */}
      <Link
        href="/community/boards"
        className="self-start rounded-md border border-border px-4 py-2 text-label-14 hover:bg-subtle"
      >
        게시판 관리
      </Link>

      {/* ★ 변경 (#24): 서버 목록을 못 받았을 때만 안내합니다. */}
      {fallbackNotice ? (
        <p role="status" className="text-label-13 text-muted">
          {fallbackNotice}
        </p>
      ) : null}

      {/* 운영 중 표 + 보관 표 + 추가 칸 */}
      {/* ★ 변경 (2026-12-10 — PR #77 검사): 목록 내용으로 만든 key 를 뺌. 저장 성공 뒤 목록이 바뀌면
          부품이 통째로 새로 만들어져 "저장했습니다" 안내까지 지워졌음. 목록 맞추기는 부품 안에서 함 */}
      <AdminCommunityTemplate categories={categories} apiConnected={result.kind === "ok"} />

      {/* 규칙 안내 (관리자용) */}
      <ul className="flex flex-col gap-1 text-label-12 text-muted">
        {ruleNotes.map((note) => (
          <li key={note}>· {note}</li>
        ))}
      </ul>
    </main>
  );
}
