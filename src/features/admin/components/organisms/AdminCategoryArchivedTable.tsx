/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminCategoryArchivedTable.tsx
 * 화면: 관리자 커뮤니티 관리 (/community) 왼쪽 아래 "보관된 카테고리" 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 보관된(DDL active = FALSE) 카테고리를 보여 주고, [복원]을 누르면 "이 카테고리를 다시 운영해 주세요!" 하고 위에 알립니다.
 * - 목록을 직접 기억하지 않습니다. (기억은 templates/AdminCommunityTemplate.tsx 한 곳)
 *
 * [화면 배치 — Figma "18. 커뮤니티 관리 (카테고리)" 왼쪽 아래]
 * - 제목 "보관된 카테고리" / 칸: 카테고리 / 게시글 수 / 관리([복원])
 * - 표 아래 안내: "보관하면 사용자 화면에서 숨겨지고 기존 글은 보존됩니다. 복원하면 운영 중 목록 맨 아래로 돌아옵니다." (Figma 글자)
 *
 * [작동 순서]
 * 1) 묶음 부품이 보관된 목록과 "복원하면 부를 함수"를 넘겨줍니다.
 * 2) .map() 으로 줄을 그림. [복원] → onRestore(id)
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminBoardCategory 타입 (types/admin-community.ts)
 * - 이 부품을 부르는 곳: templates/AdminCommunityTemplate.tsx
 * - 짝 부품: organisms/AdminCategoryActiveTable.tsx ([보관] 을 누르면 이 표로 옴)
 *
 * [Server / Client]
 * - 'use client' 는 없지만, onRestore(함수)를 받아서 Client Component(묶음 부품) 안에서만 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// 카테고리 하나의 모양 (모양만 쓰므로 import type)
import type { AdminBoardCategory } from "@/features/admin/types/admin-community";

// 받는 값: 보관된 목록 / [복원]을 누르면 부를 함수
type AdminCategoryArchivedTableProps = Readonly<{
  categories: AdminBoardCategory[];
  onRestore: (id: string) => void;
}>;

// 표 칸 이름 (Figma 순서, 마지막 "관리"는 버튼 칸)
const columnTitles = ["카테고리", "게시글 수", "관리"];

// 표 안 작은 버튼 모양
const smallButtonClassName =
  "rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink hover:bg-subtle";

const actionHeaderClassName =
  "sticky right-0 z-20 bg-subtle px-3 py-3 text-label-13 font-bold whitespace-nowrap shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";
const actionCellClassName =
  "sticky right-0 z-10 bg-surface px-3 py-3 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";

// 이름 붙여 내보내기
export function AdminCategoryArchivedTable({
  categories,
  onRestore,
}: AdminCategoryArchivedTableProps) {
  return (
    // 흰 카드 상자 + 영역 이름
    <section
      aria-labelledby="admin-category-archived-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자 "보관된 카테고리") */}
      <h2 id="admin-category-archived-title" className="mb-4 text-body-15 font-bold text-ink">
        보관된 카테고리
      </h2>

      <p className="mb-2 text-label-12 text-muted md:hidden">
        오른쪽 관리 칸은 화면에 고정되어 있어요. 앞쪽 칸은 표를 옆으로 밀면 볼 수 있어요.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-label-14 text-ink">
          <thead className="bg-subtle">
            <tr>
              {columnTitles.map((title) => (
                <th
                  key={title}
                  scope="col"
                  className={
                    title === "관리"
                      ? actionHeaderClassName
                      : "px-3 py-3 text-label-13 font-bold whitespace-nowrap"
                  }
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* 보관된 것이 없으면 한 줄 안내, 있으면 한 줄씩 */}
            {categories.length === 0 ? (
              <tr>
                <td
                  colSpan={columnTitles.length}
                  className="px-3 py-6 text-center text-label-13 text-muted"
                >
                  보관된 카테고리가 없습니다.
                </td>
              </tr>
            ) : (
              categories.map((category) => (
                <tr key={category.id} className="border-b border-border">
                  {/* 카테고리 이름 */}
                  <td className="min-w-48 px-3 py-3">{category.name}</td>
                  {/* 게시글 수 (posts 에서 세는 값, 임시) — 보관해도 기존 글은 남음 */}
                  {/* ★ 변경 (2026-12-03): API 목록에는 게시글 수가 없어 "-" */}
                  <td className="px-3 py-3 tabular-nums">{category.postCount ?? "-"}</td>
                  <td className={actionCellClassName}>
                    <button
                      type="button"
                      onClick={() => onRestore(category.id)}
                      className={smallButtonClassName}
                    >
                      복원
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 표 아래 안내 (Figma 글자) */}
      <p className="mt-3 text-label-12 text-muted">
        보관하면 사용자 화면에서 숨겨지고 기존 글은 보존됩니다. 복원하면 운영 중 목록 맨 아래로
        돌아옵니다.
      </p>
    </section>
  );
}
