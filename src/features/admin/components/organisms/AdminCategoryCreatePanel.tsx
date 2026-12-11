/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminCategoryCreatePanel.tsx
 * 화면: 관리자 커뮤니티 관리 (/community) 오른쪽 "카테고리 추가" 칸
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 카테고리 이름을 적고 [추가]를 누르면 "이 이름으로 추가해 주세요!" 하고 위(묶음 부품)에 알립니다.
 * - 적은 글자를 직접 기억하지 않습니다. 빈칸·중복 검사와 목록 반영은 묶음 부품이 합니다.
 *
 * [화면 배치 — Figma "18. 커뮤니티 관리 (카테고리)" 오른쪽]
 * - 제목 "카테고리 추가" → 이름표 "카테고리명" + 입력칸 → 안내 "추가한 카테고리는 목록 맨 아래에 놓이고…" → 오른쪽 [추가]
 * - 안내 글은 끌기 대신 ↑↓ 를 쓰므로 "이후 [↑][↓] 로 순서를 바꿉니다" 로 바꿨습니다. (판단)
 *
 * [작동 순서]
 * 1) 묶음 부품이 안내 글, 칸을 비울 때 바뀌는 key, "추가하면 부를 함수"를 넘겨줍니다.
 * 2) [추가] → form 제출 → 입력칸 글자를 꺼내 onCreate(글자)
 * 3) 추가에 성공하면 묶음 부품이 key 를 바꿔 form 이 새로 그려지고 칸이 비워집니다.
 *    (★ 변경 2026-12-11, #94: 서버 저장 중에는 [추가]가 잠기고 "추가 중…", 실패하면 칸 글자가 남음)
 *
 * [연결점]
 * - 가져다 쓰는 것: 이름 최대 글자 수 (types/admin-community.ts)
 * - 이 부품을 부르는 곳: templates/AdminCommunityTemplate.tsx
 * - 본보기: organisms/AdminAccountCreatePanel.tsx (#59 — formKey 로 칸 비우기)
 *
 * [Server / Client]
 * - 'use client' 는 없지만, onCreate(함수)를 받아서 Client Component(묶음 부품) 안에서만 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// 카테고리 이름 최대 글자 수 (DDL name VARCHAR(100))
import { ADMIN_CATEGORY_NAME_MAX_LENGTH } from "@/features/admin/types/admin-community";

// 안내 글: kind = error(빨강) / info(보통)
type CategoryMessage = Readonly<{
  kind: "error" | "info";
  text: string;
}>;

// 받는 값: 안내 글(없으면 null) / 칸을 비울 때 바뀌는 key / 추가하면 부를 함수
type AdminCategoryCreatePanelProps = Readonly<{
  message: CategoryMessage | null;
  formKey: number;
  // ★ 변경 (2026-12-11, #94): 저장 중이면 true → [추가] 잠금 + "추가 중…"
  isCreating: boolean;
  onCreate: (name: string) => void;
}>;

// 이름 붙여 내보내기
export function AdminCategoryCreatePanel({
  message,
  formKey,
  isCreating,
  onCreate,
}: AdminCategoryCreatePanelProps) {
  return (
    // 흰 카드 상자, 안을 세로로 쌓기(사이 12px). aria-labelledby: 아래 제목을 영역 이름으로
    <section
      aria-labelledby="admin-category-create-title"
      className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자 "카테고리 추가") */}
      <h2 id="admin-category-create-title" className="text-body-15 font-bold text-ink">
        카테고리 추가
      </h2>

      {/* key 가 바뀌면 form 이 다시 그려져 칸이 비워짐 */}
      <form
        key={formKey}
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          // 기본 동작(페이지 새로고침)을 막음
          event.preventDefault();
          // FormData 로 "name" 칸 글자를 꺼내 위에 알림 (글자가 아니면 빈 글자)
          const value = new FormData(event.currentTarget).get("name");
          onCreate(typeof value === "string" ? value : "");
        }}
      >
        {/* 이름표 + 입력칸. label 로 감싸 글자를 눌러도 칸에 커서. maxLength 100 = DDL name VARCHAR(100) */}
        <label className="flex flex-col gap-2 text-label-13 font-bold text-ink">
          카테고리명
          <input
            name="name"
            type="text"
            maxLength={ADMIN_CATEGORY_NAME_MAX_LENGTH}
            className="h-12 w-full rounded-md border border-border bg-white px-3 text-sm font-normal text-ink outline-none focus:border-primary"
          />
        </label>
        {/* 안내 (Figma 글자를 ↑↓ 방식에 맞게) */}
        <p className="text-label-12 text-muted">
          추가한 카테고리는 목록 맨 아래에 놓이고, 이후 [↑][↓] 로 순서를 바꿉니다.
        </p>
        {/* [추가]: 오른쪽 끝. type="submit" 이라 누르면 위 form 의 onSubmit 이 불림 */}
        <div className="flex justify-end">
          {/* ★ 변경 (#94): 저장 중에는 버튼을 잠가 두 번 추가를 막음 */}
          <button
            type="submit"
            disabled={isCreating}
            className="rounded-md bg-primary px-5 py-2.5 text-label-14 font-bold whitespace-nowrap text-white hover:bg-primary-hover disabled:opacity-50"
          >
            {isCreating ? "추가 중…" : "추가"}
          </button>
        </div>
      </form>

      {/* 안내 글: 있을 때만. 빨강 = 빈칸·중복, 보통 = 화면에서만 추가됨 */}
      {message !== null && (
        <p
          role="status"
          className={`text-label-12 ${message.kind === "error" ? "text-error" : "text-muted"}`}
        >
          {message.text}
        </p>
      )}
    </section>
  );
}
