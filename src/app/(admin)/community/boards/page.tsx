/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/community/boards/page.tsx  (★ 새 파일 2026-12-11, #104)
 * 화면: 관리자 커뮤니티 → 게시판 관리 (/community/boards)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 게시판 종류(공지 · 자유게시판 등)를 등록 · 설정 · 역할별 권한 · 비활성화하는 화면입니다.
 *   (커뮤니티 관리 화면의 [게시판 관리] 링크로 들어옴. Figma 에는 없는 화면 — Swagger 관리자 주소에 맞춰 만듦)
 *
 * [작동 순서]
 * 1) 운영 중 게시판 목록(GET /api/v1/boards)을 받아 왼쪽에 보여 줌
 * 2) 목록에서 하나를 누르면 주소가 ?board=<코드> → 그 게시판의 설정 폼 · 권한(GET …/permissions) 폼 · [비활성화]
 * 3) 아무것도 안 골랐으면 오른쪽에 "게시판 등록" 폼
 * 4) 저장 · 등록 · 비활성화는 폼(AdminBoardForms) → Server Action(admin-board-actions) → 관리자 API
 *
 * [Server Component]
 * - 'use client' 가 없습니다. 서버에서 목록 · 권한을 받아 그리고, 입력 폼만 Client Component 입니다.
 * ─────────────────────────────────────────────────────────────
 */

import type { Metadata } from "next";
import Link from "next/link";
import { adminApiDetailNotice } from "@/features/admin/api/admin-api-notice";
import {
  getActiveAdminBoards,
  getAdminBoardPermissions,
} from "@/features/admin/api/admin-community-api";
import {
  AdminBoardDeactivateForm,
  AdminBoardPermissionsForm,
  AdminBoardSettingsForm,
} from "@/features/admin/components/organisms/AdminBoardForms";
import { readParam } from "@/features/admin/utils/admin-search-params";

// 브라우저 탭 제목
export const metadata: Metadata = { title: "게시판 관리" };

// 이 화면 주소 (목록 링크 · [새 게시판] 링크에 씀)
const path = "/community/boards";

export default async function AdminBoardsPage({ searchParams }: PageProps<"/community/boards">) {
  // 주소 ?board=<코드> = 고른 게시판 (없으면 빈 글자 → 새 게시판 등록 폼)
  const code = readParam(await searchParams, "board");
  const result = await getActiveAdminBoards();
  // 고른 코드가 운영 중 목록에 있을 때만 그 게시판 (비활성 · 없는 코드는 undefined)
  const board = result.kind === "ok" ? result.data.find((item) => item.code === code) : undefined;
  // 고른 게시판이 있으면 역할별 권한도 서버에서 받음
  const permissions = board ? await getAdminBoardPermissions(board.code) : null;

  return (
    <main className="flex min-w-0 flex-col gap-6 p-8 text-ink">
      <Link href="/community" className="self-start text-label-14 underline">
        커뮤니티 관리
      </Link>
      <h1 className="text-display-30 font-bold">게시판 관리</h1>
      {/* 목록을 못 받으면 이유 안내 (임시 데이터는 보여 주지 않음 — 잘못 저장하지 않게) */}
      {result.kind !== "ok" ? (
        <p role="alert">{adminApiDetailNotice(result, "운영 중인 게시판")}</p>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          {/* 왼쪽: 운영 중 게시판 목록 (누르면 ?board=코드) + [새 게시판] */}
          <section
            aria-labelledby="active-boards-title"
            className="min-w-0 rounded-xl border border-border bg-surface p-5"
          >
            <h2 id="active-boards-title" className="mb-3 text-body-15 font-bold">
              운영 중인 게시판
            </h2>
            {result.data.length === 0 ? (
              <p>운영 중인 게시판이 없습니다.</p>
            ) : (
              <ul className="divide-y divide-border">
                {result.data.map((item) => (
                  <li key={item.code}>
                    <Link
                      href={{ pathname: path, query: { board: item.code } }}
                      prefetch={false}
                      aria-current={item.code === code ? "page" : undefined}
                      className="block rounded-md p-2 text-label-14 wrap-anywhere hover:bg-subtle aria-[current=page]:bg-subtle"
                    >
                      {item.name} <span className="text-muted">({item.code})</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Link href={path} className="mt-4 inline-block text-label-14 underline">
              새 게시판
            </Link>
          </section>
          {/* 오른쪽: 고른 게시판의 설정 · 권한 / 안 골랐으면 등록 폼 / 목록에 없는 코드면 안내. 맨 아래 비활성화 */}
          {/* key: 다른 게시판을 고르면 폼을 새로 만들어 지난 입력 · 안내가 남지 않게 */}
          <div className="flex min-w-0 flex-col gap-4">
            {board ? (
              <>
                <h2 className="text-body-15 font-bold wrap-anywhere">
                  {board.name} ({board.code})
                </h2>
                <AdminBoardSettingsForm key={`settings:${board.code}`} board={board} />
                {permissions?.kind === "ok" ? (
                  <AdminBoardPermissionsForm
                    key={`permissions:${board.code}`}
                    code={board.code}
                    permissions={permissions.data.permissions}
                  />
                ) : (
                  permissions && (
                    <p role="alert">{adminApiDetailNotice(permissions, "게시판 권한")}</p>
                  )
                )}
              </>
            ) : code ? (
              <p>선택한 게시판이 운영 중 목록에 없습니다.</p>
            ) : (
              <AdminBoardSettingsForm key="new" />
            )}
            <AdminBoardDeactivateForm board={board} selectedCode={code} />
          </div>
        </div>
      )}
    </main>
  );
}
