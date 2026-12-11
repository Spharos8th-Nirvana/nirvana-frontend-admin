/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminCategoryActiveTable.tsx
 * 화면: 관리자 커뮤니티 관리 (/community) 왼쪽 위 "운영 중인 카테고리" 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 운영 중인 카테고리를 순서대로 보여 주고, 줄마다 [↑][↓](순서), [이름 수정], [보관] 을 누르면 위(묶음 부품)에 알립니다.
 * - 목록·순서·고치는 중인 줄을 직접 기억하지 않습니다. (기억은 templates/AdminCommunityTemplate.tsx 한 곳)
 * - 순서를 바꾸면 "변경 사항 있음" 알약이 보이고, [순서 저장]을 누르면 지금 순서를 저장한 것으로 봅니다. (화면 안에서만)
 *
 * [화면 배치 — Figma "18. 커뮤니티 관리 (카테고리)" 왼쪽 위]
 * - 제목 "운영 중인 카테고리" + 안내 한 줄 + 오른쪽 "변경 사항 있음" 알약·[순서 저장]
 * - 칸: 순서 / 카테고리 / 게시글 수 / 관리([이름 수정] [보관])
 * - Figma 의 "≡ 를 끌어서 옮기기" 는 새 패키지가 필요해 [↑][↓] 버튼으로 바꿨습니다. (판단, 팀 확인 필요)
 *   그래서 제목도 "(끌어서 순서 변경)" 대신 "(↑↓ 로 순서 변경)" 입니다.
 * - [이름 수정]을 누르면 그 줄의 이름 칸이 입력칸으로 바뀌고 [저장][취소] 가 나옵니다. (Figma 에 수정 화면이 없어 판단)
 *
 * [작동 순서]
 * 1) 묶음 부품이 운영 중 목록(순서대로), 고치는 중인 줄 id, 순서가 바뀌었는지, 안내 글, 함수 6개를 넘겨줍니다.
 * 2) .map() 으로 줄을 그림. 맨 위 줄은 [↑], 맨 아래 줄은 [↓] 가 흐리게(disabled)
 * 3) 버튼마다 해당 함수를 불러 위에 알림 (이름 저장은 form 제출 → FormData 로 글자를 꺼내 onRename)
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminBoardCategory 타입·이름 최대 글자 수 (types/admin-community.ts)
 * - 이 부품을 부르는 곳: templates/AdminCommunityTemplate.tsx
 * - 본보기: organisms/AdminFaqTable.tsx (#54 — 화면 안 버튼), organisms/AdminPolicyEditPanel.tsx (#56 — FormData 로 값 꺼내기)
 *
 * [Server / Client]
 * - 'use client' 는 없지만, 함수들을 받아서 Client Component(묶음 부품) 안에서만 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// 카테고리 이름 최대 글자 수 (값)
import { ADMIN_CATEGORY_NAME_MAX_LENGTH } from "@/features/admin/types/admin-community";
// 카테고리 하나의 모양 (모양만 쓰므로 import type)
import type { AdminBoardCategory } from "@/features/admin/types/admin-community";

// 안내 글: kind = error(빨강) / info(보통)
type CategoryMessage = Readonly<{
  kind: "error" | "info";
  text: string;
}>;

// 받는 값: 운영 중 목록 / 고치는 중인 줄 id(없으면 null) / 순서가 바뀌었는지 / 안내 글 / 함수 6개
type AdminCategoryActiveTableProps = Readonly<{
  categories: AdminBoardCategory[];
  editingId: string | null;
  hasOrderChanges: boolean;
  /** API 연결 시 일괄 순서 저장 API 가 없으면 false (PR #77 리뷰) */
  orderSaveEnabled?: boolean;
  message: CategoryMessage | null;
  // 순서 바꾸기: direction -1 = 위로, 1 = 아래로
  onMove: (id: string, direction: -1 | 1) => void;
  // [이름 수정] 을 누름 → 그 줄을 입력칸으로
  onStartRename: (id: string) => void;
  // 입력칸에서 [저장] → 새 이름을 넘김
  onRename: (id: string, name: string) => void;
  // 입력칸에서 [취소]
  onCancelRename: () => void;
  // [보관]
  onArchive: (id: string) => void;
  // [순서 저장]
  onSaveOrder: () => void;
}>;

// 표 칸 이름 (Figma 순서, 마지막 "관리"는 버튼 칸)
const columnTitles = ["순서", "카테고리", "게시글 수", "관리"];

// 표 안 작은 버튼 모양 (disabled 면 흐리게)
const smallButtonClassName =
  "rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-40";
// ↑↓ 같은 정사각 작은 버튼 모양
const arrowButtonClassName =
  "size-7 rounded-md border border-border text-label-12 text-ink hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-30";

// ★ 변경 (2026-12-08 — H+C-2): 꺼진 버튼에 마우스를 올리면 이유를 보여 줍니다.
const orderSaveUnavailable = "순서를 바꾼 뒤에 눌러 주세요.";
const moveUpUnavailable = "맨 위 항목이라 더 위로 옮길 수 없어요.";
const moveDownUnavailable = "맨 아래 항목이라 더 아래로 옮길 수 없어요.";

// ★ 변경 (2026-12-07 — 중간 폭 관리 칸 고정)
const actionHeaderClassName =
  "sticky right-0 z-20 bg-subtle px-3 py-3 text-label-13 font-bold whitespace-nowrap shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";
const actionCellClassName =
  "sticky right-0 z-10 bg-surface px-3 py-3 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";

// 이름 붙여 내보내기
export function AdminCategoryActiveTable({
  categories,
  editingId,
  hasOrderChanges,
  orderSaveEnabled = true,
  message,
  onMove,
  onStartRename,
  onRename,
  onCancelRename,
  onArchive,
  onSaveOrder,
}: AdminCategoryActiveTableProps) {
  return (
    // 흰 카드 상자 + 영역 이름 (아래 h2)
    <section
      aria-labelledby="admin-category-active-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 줄: 왼쪽 제목·안내, 오른쪽 변경 알약·[순서 저장]. 좁으면 다음 줄로 */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          {/* 제목 (Figma "운영 중인 카테고리 (끌어서 순서 변경)" → 끌기 대신 ↑↓) */}
          <h2 id="admin-category-active-title" className="text-body-15 font-bold text-ink">
            운영 중인 카테고리 (↑↓ 로 순서 변경)
          </h2>
          {/* 안내 한 줄 (Figma 글자를 버튼 방식에 맞게) */}
          <p className="text-label-12 text-muted">
            {orderSaveEnabled
              ? "[↑][↓]로 줄을 옮긴 뒤 [순서 저장]을 누르세요. 맨 위 줄은 [↑], 맨 아래 줄은 [↓]를 쓸 수 없어요."
              : "[↑][↓]로 미리 볼 순서는 바꿀 수 있지만, [순서 저장]은 일괄 API가 준비될 때까지 사용할 수 없습니다. 이름 수정·보관만 서버에 반영됩니다."}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {/* 순서가 저장된 것과 다를 때만 "변경 사항 있음" 알약 (Figma) */}
          {hasOrderChanges && (
            <span className="rounded-full bg-primary px-2.5 py-0.5 text-label-12 whitespace-nowrap text-white">
              변경 사항 있음
            </span>
          )}
          {/* ★ 변경 (2026-12-10 — PR #68 리뷰): 꺼진 [순서 저장] 이유를 마우스가 아닌 눈·키보드로도 볼 수 있게 */}
          {!hasOrderChanges && <p className="text-label-12 text-muted">{orderSaveUnavailable}</p>}
          {/* [순서 저장]: 바뀐 것이 없으면 흐리게(disabled) */}
          <button
            type="button"
            onClick={onSaveOrder}
            disabled={!orderSaveEnabled || !hasOrderChanges}
            title={
              !orderSaveEnabled
                ? "카테고리 순서를 한 번에 저장하는 API가 준비될 때까지 사용할 수 없습니다."
                : !hasOrderChanges
                  ? orderSaveUnavailable
                  : undefined
            }
            aria-describedby={
              orderSaveEnabled && !hasOrderChanges ? "admin-category-order-save-note" : undefined
            }
            className="rounded-md bg-primary px-4 py-2 text-label-13 font-bold whitespace-nowrap text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
          >
            순서 저장
          </button>
          <span id="admin-category-order-save-note" className="sr-only">
            {orderSaveUnavailable}
          </span>
        </div>
      </div>

      {/* 안내 글: 있을 때만. role="status" = 바뀌면 화면 읽기 프로그램이 읽어 줌. 빨강 = 잘못된 이름 */}
      {message !== null && (
        <p
          role="status"
          className={`mb-3 text-label-13 ${message.kind === "error" ? "text-error" : "text-muted"}`}
        >
          {message.text}
        </p>
      )}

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
            {/* 운영 중인 카테고리가 없으면 한 줄 안내 (모두 보관했을 때) */}
            {categories.length === 0 ? (
              <tr>
                <td
                  colSpan={columnTitles.length}
                  className="px-3 py-6 text-center text-label-13 text-muted"
                >
                  운영 중인 카테고리가 없습니다.
                </td>
              </tr>
            ) : (
              categories.map((category, index) => {
                // 이 줄의 이름을 고치는 중인지
                const isEditing = category.id === editingId;
                return (
                  // key = 카테고리 id (겹치지 않음)
                  <tr key={category.id} className="border-b border-border">
                    {/* 순서: 번호 + [↑][↓]. 맨 위 줄은 ↑, 맨 아래 줄은 ↓ 를 흐리게 */}
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        {/* 화면에 보이는 순서 번호 (1부터) — tabular-nums: 숫자 폭을 같게 */}
                        <span className="w-5 text-center tabular-nums">{index + 1}</span>
                        {/* aria-label: 화살표 기호만 있어서 화면 읽기 프로그램용 이름 */}
                        <button
                          type="button"
                          onClick={() => onMove(category.id, -1)}
                          disabled={index === 0}
                          title={index === 0 ? moveUpUnavailable : undefined}
                          aria-label={`${category.name} 위로`}
                          className={arrowButtonClassName}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => onMove(category.id, 1)}
                          disabled={index === categories.length - 1}
                          title={index === categories.length - 1 ? moveDownUnavailable : undefined}
                          aria-label={`${category.name} 아래로`}
                          className={arrowButtonClassName}
                        >
                          ↓
                        </button>
                      </div>
                    </td>
                    {/* 카테고리 이름: 고치는 중이면 입력칸 + [저장][취소], 아니면 글자 */}
                    <td className="min-w-48 px-3 py-3">
                      {isEditing ? (
                        // form: [저장](submit) 을 누르면 입력칸 글자를 꺼내 onRename
                        <form
                          className="flex flex-wrap items-center gap-2"
                          onSubmit={(event) => {
                            // 기본 동작(페이지 새로고침)을 막음
                            event.preventDefault();
                            // FormData: form 안 입력칸 값을 name 으로 꺼내는 도구
                            const value = new FormData(event.currentTarget).get("name");
                            onRename(category.id, typeof value === "string" ? value : "");
                          }}
                        >
                          {/* defaultValue: 처음 값 = 지금 이름. maxLength 100 = DDL name VARCHAR(100). autoFocus: 바로 입력 가능 */}
                          <input
                            name="name"
                            aria-label={`${category.name} 새 이름`}
                            defaultValue={category.name}
                            maxLength={ADMIN_CATEGORY_NAME_MAX_LENGTH}
                            autoFocus
                            className="h-9 min-w-0 flex-1 rounded-md border border-border bg-white px-2 text-label-14 text-ink outline-none focus:border-primary"
                          />
                          {/* [저장]: form 제출 */}
                          <button type="submit" className={smallButtonClassName}>
                            저장
                          </button>
                          {/* [취소]: 입력칸을 닫음 */}
                          <button
                            type="button"
                            onClick={onCancelRename}
                            className={smallButtonClassName}
                          >
                            취소
                          </button>
                        </form>
                      ) : (
                        category.name
                      )}
                    </td>
                    {/* 게시글 수 (posts 에서 세는 값, 임시). 0 은 Figma 처럼 굵게 — 비어 있는 카테고리가 눈에 띄게 */}
                    <td
                      className={`px-3 py-3 tabular-nums ${category.postCount === 0 ? "font-bold" : ""}`}
                    >
                      {/* ★ 변경 (2026-12-03): API 목록에는 게시글 수가 없어 "-" */}
                      {category.postCount ?? "-"}
                    </td>
                    <td className={actionCellClassName}>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onStartRename(category.id)}
                          disabled={isEditing}
                          className={smallButtonClassName}
                        >
                          이름 수정
                        </button>
                        <button
                          type="button"
                          onClick={() => onArchive(category.id)}
                          className={smallButtonClassName}
                        >
                          보관
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
