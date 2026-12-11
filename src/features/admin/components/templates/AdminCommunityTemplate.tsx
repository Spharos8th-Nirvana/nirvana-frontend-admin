/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminCommunityTemplate.tsx
 * 화면: 관리자 커뮤니티 관리 (/community) 의 "운영 중 표 + 보관 표 + 추가 칸" 묶음 (기억하는 곳)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 카테고리 목록과 그 순서를 이 파일 한 곳에서만 기억하고, 두 표와 추가 칸에 나눠 줍니다. (학교 비유: 선생님)
 *     ① 카테고리 목록 ② 마지막으로 [순서 저장]한 순서 ③ 이름을 고치는 중인 줄 ④ 안내 글 두 개(표 위, 추가 칸 아래) ⑤ 추가 칸 비우기용 key
 * - 표·추가 칸은 버튼이 눌리면 알리기만 합니다.
 *
 * [화면 안에서만 반응하는 것] — 저장 API 없음, 새로고침하면 처음 7개로
 * - [↑][↓]: 옆 줄과 순서를 바꿈 → 마지막 저장 순서와 다르면 "변경 사항 있음" + [순서 저장] 이 눌림
 * - [순서 저장]: 지금 순서를 "저장한 순서"로 기억 + 안내 (서버로는 안 보냄)
 * - [이름 수정] → [저장]: 빈칸·100자 넘음·이미 있는 이름이면 빨간 안내, 맞으면 이름을 바꿈
 * - [보관]: 운영 중 → 보관 표로 / [복원]: 보관 → 운영 중 맨 아래로 (Figma 안내 글)
 * - [추가]: 같은 검사 후 운영 중 맨 아래에 한 줄
 * - 이름 중복 검사는 보관된 카테고리까지 봅니다. DDL UNIQUE (typeId, name) 이 보관 여부와 상관없이 걸리기 때문입니다.
 *   대소문자는 구분하지 않습니다. (DDL 글자 비교 규칙 utf8mb4_0900_ai_ci 가 대소문자를 구분하지 않음)
 * - ⚠️ 이 검사는 화면 도우미일 뿐, 최종 검사는 서버(Spring Boot)가 합니다.
 *
 * [정하지 않은 것 — 팀 확인 필요]
 * - 보관된 카테고리의 기존 글을 어떻게 보여 줄지 (Figma 메모 "팀 결정 필요") → 이 화면은 게시글 수만 보여 줌
 * - 끌어서 순서 바꾸기 대신 [↑][↓] (새 패키지 없이 만들려고 — 판단)
 *
 * [작동 순서]
 * 1) 페이지가 임시 카테고리 목록을 categories 로 넘겨줍니다.
 * 2) 운영 중 목록 = active 인 것을 sortOrder 순으로, 보관 목록 = active 가 아닌 것
 * 3) 버튼마다 handle… 함수가 새 목록을 만들어 기억을 바꿈 → 다시 그려짐
 * 4) 순서·보관·복원·추가 뒤에는 renumber 로 운영 중 순서를 1, 2, 3 … 으로 다시 매김
 *
 * [연결점]
 * - 가져다 쓰는 것: useState, AdminBoardCategory 타입·이름 최대 글자 수 (types/admin-community.ts),
 *   AdminCategoryActiveTable, AdminCategoryArchivedTable, AdminCategoryCreatePanel (organisms)
 * - 이 부품을 부르는 곳: src/app/(admin)/community/page.tsx
 * - 본보기: templates/AdminPermissionsTemplate.tsx (#59), templates/AdminFaqsTemplate.tsx (#54)
 *
 * [Client Component]
 * - "use client": 기억 상자(useState)와 클릭 반응은 브라우저에서만 되므로. 이 화면에서 이 파일 하나뿐입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 Client Component 라는 표시 (맨 위 코드 줄)
"use client";

// 기억 상자
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  archiveCommunityCategoryAction,
  createCommunityCategoryAction,
  renameCommunityCategoryAction,
  restoreCommunityCategoryAction,
} from "@/features/admin/actions/admin-community-actions";
// 카테고리 이름 최대 글자 수 (값)
import { ADMIN_CATEGORY_NAME_MAX_LENGTH } from "@/features/admin/types/admin-community";
// 카테고리 하나의 모양 (모양만 쓰므로 import type)
import type { AdminBoardCategory } from "@/features/admin/types/admin-community";
// 운영 중 표, 보관 표, 추가 칸
import { AdminCategoryActiveTable } from "@/features/admin/components/organisms/AdminCategoryActiveTable";
import { AdminCategoryArchivedTable } from "@/features/admin/components/organisms/AdminCategoryArchivedTable";
import { AdminCategoryCreatePanel } from "@/features/admin/components/organisms/AdminCategoryCreatePanel";

// 받는 값: categories = 처음 카테고리 목록
type AdminCommunityTemplateProps = Readonly<{
  categories: AdminBoardCategory[];
  apiConnected: boolean;
}>;

// 안내 글 하나: kind = error(빨강) / info(보통)
type CategoryMessage = Readonly<{
  kind: "error" | "info";
  text: string;
}>;

// 운영 중 카테고리만 골라 순서(sortOrder)대로 줄 세우는 작은 함수
// [...list] 로 복사한 뒤 정렬 (원래 목록을 건드리지 않게)
const activeInOrder = (list: AdminBoardCategory[]) =>
  [...list].filter((item) => item.active).sort((a, b) => a.sortOrder - b.sortOrder);

// 운영 중 순서를 1, 2, 3 … 으로 다시 매기는 작은 함수 (보관된 것은 0)
function renumber(list: AdminBoardCategory[]): AdminBoardCategory[] {
  // 운영 중 id 를 순서대로 모음
  const orderedIds = activeInOrder(list).map((item) => item.id);
  // 줄마다: 운영 중이면 (자리 + 1), 보관이면 0
  return list.map((item) => ({
    ...item,
    sortOrder: item.active ? orderedIds.indexOf(item.id) + 1 : 0,
  }));
}

// 이름 검사: 문제가 있으면 안내 글자, 없으면 null
// exceptId: 이름을 고칠 때 자기 자신은 중복 검사에서 뺌
function validateName(
  name: string,
  list: AdminBoardCategory[],
  exceptId: string | null,
): string | null {
  // 빈칸만 쓴 것도 "비었다"고 봄 (DDL name NOT NULL)
  if (name === "") return "카테고리명을 입력해 주세요.";
  // DDL name VARCHAR(100)
  if (name.length > ADMIN_CATEGORY_NAME_MAX_LENGTH)
    return `카테고리명은 ${ADMIN_CATEGORY_NAME_MAX_LENGTH}자까지 쓸 수 있습니다.`;
  // DDL UNIQUE (typeId, name) — 보관된 것까지, 대소문자 구분 없이
  const duplicated = list.some(
    (item) => item.id !== exceptId && item.name.toLowerCase() === name.toLowerCase(),
  );
  if (duplicated) return "이미 있는 카테고리명입니다. (보관된 카테고리 포함)";
  return null;
}

// 이름 붙여 내보내기
export function AdminCommunityTemplate({ categories, apiConnected }: AdminCommunityTemplateProps) {
  // ① 카테고리 목록 (처음 값 = 받은 목록)
  const router = useRouter();
  const [, startTransition] = useTransition();
  // ★ 변경 (2026-12-11, #94): [추가] 저장 중인지 (저장 중에는 버튼을 잠가 두 번 추가를 막음)
  const [isCreating, startCreateTransition] = useTransition();
  const [categoryList, setCategoryList] = useState<AdminBoardCategory[]>(categories);
  // ② 마지막으로 저장한 운영 중 순서 (id 목록). 처음 = 받은 순서
  const [savedOrder, setSavedOrder] = useState<string[]>(() =>
    activeInOrder(categories).map((item) => item.id),
  );
  // ③ 이름을 고치는 중인 줄 id (없으면 null)
  const [editingId, setEditingId] = useState<string | null>(null);
  // ④ 표 위 안내 글 / 추가 칸 안내 글
  const [listMessage, setListMessage] = useState<CategoryMessage | null>(null);
  const [createMessage, setCreateMessage] = useState<CategoryMessage | null>(null);

  // ★ 변경 (2026-12-10 — PR #77 검사): 서버 목록(categories)이 바뀌면 목록 · 저장한 순서만 새로 받음.
  //   예전에는 page.tsx 의 key 로 부품을 통째로 새로 만들어 안내 글(④)까지 지워졌음.
  //   React 문서 "props 가 바뀔 때 state 맞추기" 방식 — 렌더 중에 이전 값과 비교해 한 번만 맞춤
  const [lastServerCategories, setLastServerCategories] = useState(categories);
  if (categories !== lastServerCategories) {
    setLastServerCategories(categories);
    setCategoryList(categories);
    setSavedOrder(activeInOrder(categories).map((item) => item.id));
    setEditingId(null);
  }
  // ⑤ 추가에 성공할 때마다 1씩 올려 추가 칸을 비움
  const [formKey, setFormKey] = useState(0);

  // 지금 운영 중 목록(순서대로)과 보관 목록
  const activeCategories = activeInOrder(categoryList);
  const archivedCategories = categoryList.filter((item) => !item.active);
  // 지금 순서가 저장한 순서와 다른지 (id 를 "," 로 이어 붙여 한 번에 비교)
  const hasOrderChanges =
    activeCategories.map((item) => item.id).join(",") !== savedOrder.join(",");

  // [↑]/[↓]: 그 줄과 옆 줄의 순서 번호를 맞바꿈
  function handleMove(id: string, direction: -1 | 1) {
    // 지금 자리와 옮길 자리
    const index = activeCategories.findIndex((item) => item.id === id);
    const target = activeCategories[index + direction];
    // 맨 위에서 ↑, 맨 아래에서 ↓ 이면 옆 줄이 없음 → 아무것도 안 함 (버튼도 흐리게 되어 있음)
    if (index === -1 || target === undefined) return;
    const current = activeCategories[index];
    // 두 줄의 sortOrder 만 맞바꾼 새 목록
    setCategoryList((list) =>
      list.map((item) => {
        if (item.id === current.id) return { ...item, sortOrder: target.sortOrder };
        if (item.id === target.id) return { ...item, sortOrder: current.sortOrder };
        return item;
      }),
    );
    setListMessage(null);
  }

  // [순서 저장]: 지금 순서를 저장한 순서로 기억 (임시 데이터일 때만 — API 연결 시에는 일괄 저장 API 가 없어 버튼을 끔)
  function handleSaveOrder() {
    // ★ 변경 (2026-12-10 — PR #77 검사): 새 작업을 시작하면 다른 칸의 지난 안내를 지움 (두 안내가 겹쳐 보이지 않게)
    setCreateMessage(null);
    setSavedOrder(activeCategories.map((item) => item.id));
    setListMessage({
      kind: "info",
      text: "순서를 바꿨습니다. 현재 화면에서만 바뀌었으며 실제 서비스에는 반영되지 않습니다.",
    });
  }

  // [이름 수정]: 그 줄을 입력칸으로 (다른 줄을 고치던 중이면 그 줄은 닫힘)
  function handleStartRename(id: string) {
    setEditingId(id);
    setListMessage(null);
  }

  // 입력칸 [저장]: 검사 후 이름 바꿈
  function handleRename(id: string, rawName: string) {
    // ★ 변경 (2026-12-10 — PR #77 검사): 새 작업을 시작하면 다른 칸의 지난 안내를 지움 (두 안내가 겹쳐 보이지 않게)
    setCreateMessage(null);
    // trim(): 앞뒤 빈칸을 뺀 글자
    const name = rawName.trim();
    const problem = validateName(name, categoryList, id);
    if (problem !== null) {
      setListMessage({ kind: "error", text: problem });
      return;
    }
    // 그 줄의 이름만 바꾼 새 목록, 입력칸 닫기
    if (!apiConnected) {
      setCategoryList((list) => list.map((item) => (item.id === id ? { ...item, name } : item)));
      setEditingId(null);
      setListMessage({
        kind: "info",
        text: `이름을 "${name}"(으)로 바꿨습니다. 현재 화면에서만 바뀌었으며 실제 서비스에는 반영되지 않습니다.`,
      });
      return;
    }
    startTransition(async () => {
      const result = await renameCommunityCategoryAction(id, name);
      if (!result.ok) {
        setListMessage({ kind: "error", text: result.message });
        return;
      }
      setEditingId(null);
      setListMessage({ kind: "info", text: `이름을 "${name}"(으)로 저장했습니다.` });
      router.refresh();
    });
  }

  // 입력칸 [취소]: 입력칸 닫기
  function handleCancelRename() {
    setEditingId(null);
    setListMessage(null);
  }

  // [보관]: 운영 중 → 보관 (DDL active = FALSE). 저장한 순서에서도 뺌 (보관은 순서 변경이 아니라서)
  function handleArchive(id: string) {
    // ★ 변경 (2026-12-10 — PR #77 검사): 새 작업을 시작하면 다른 칸의 지난 안내를 지움 (두 안내가 겹쳐 보이지 않게)
    setCreateMessage(null);
    // ★ 변경 (2026-12-10 — PR #77 검사): 서버 저장이 실패하면 되돌릴 수 있게 바꾸기 전 상태를 기억
    const previousList = categoryList;
    const previousOrder = savedOrder;
    setCategoryList((list) =>
      renumber(list.map((item) => (item.id === id ? { ...item, active: false } : item))),
    );
    setSavedOrder((order) => order.filter((savedId) => savedId !== id));
    // 보관한 줄을 고치던 중이었으면 입력칸 닫기
    if (editingId === id) setEditingId(null);
    if (!apiConnected) {
      setListMessage({
        kind: "info",
        text: "현재 화면에서만 보관 처리됐으며 실제 서비스에는 반영되지 않습니다.",
      });
      return;
    }
    startTransition(async () => {
      const result = await archiveCommunityCategoryAction(id);
      if (!result.ok) {
        // ★ 변경 (2026-12-10 — PR #77 검사): 실패하면 보관 전으로 되돌림 (예전에는 보관된 것처럼 남았음)
        setCategoryList(previousList);
        setSavedOrder(previousOrder);
        setListMessage({ kind: "error", text: result.message });
        return;
      }
      setListMessage({ kind: "info", text: "보관했습니다." });
      router.refresh();
    });
  }

  // [복원]: 보관 → 운영 중 맨 아래 (Figma 안내). 저장한 순서 맨 뒤에도 붙임
  function handleRestore(id: string) {
    // ★ 변경 (2026-12-10 — PR #77 검사): 새 작업을 시작하면 다른 칸의 지난 안내를 지움 (두 안내가 겹쳐 보이지 않게)
    setCreateMessage(null);
    // ★ 변경 (2026-12-10 — PR #77 검사): 서버 저장이 실패하면 되돌릴 수 있게 바꾸기 전 상태를 기억
    const previousList = categoryList;
    const previousOrder = savedOrder;
    // 운영 중 맨 아래 = 지금 운영 중 개수 + 1
    const bottom = activeCategories.length + 1;
    setCategoryList((list) =>
      renumber(
        list.map((item) => (item.id === id ? { ...item, active: true, sortOrder: bottom } : item)),
      ),
    );
    setSavedOrder((order) => [...order, id]);
    if (!apiConnected) {
      setListMessage({
        kind: "info",
        text: "운영 중 목록 맨 아래로 복원했습니다. 현재 화면에서만 바뀌었으며 실제 서비스에는 반영되지 않습니다.",
      });
      return;
    }
    startTransition(async () => {
      const result = await restoreCommunityCategoryAction(id);
      if (!result.ok) {
        // ★ 변경 (2026-12-10 — PR #77 검사): 실패하면 복원 전으로 되돌림
        setCategoryList(previousList);
        setSavedOrder(previousOrder);
        setListMessage({ kind: "error", text: result.message });
        return;
      }
      setListMessage({ kind: "info", text: "운영 중 목록 맨 아래로 복원했습니다." });
      router.refresh();
    });
  }

  // [추가]: 검사 후 운영 중 맨 아래에 한 줄
  function handleCreate(rawName: string) {
    // ★ 변경 (#94): 저장 중에 또 누르면 무시 (요청 한 번만)
    if (isCreating) return;
    // ★ 변경 (2026-12-10 — PR #77 검사): 새 작업을 시작하면 다른 칸의 지난 안내를 지움 (두 안내가 겹쳐 보이지 않게)
    setListMessage(null);
    const name = rawName.trim();
    const problem = validateName(name, categoryList, null);
    if (problem !== null) {
      setCreateMessage({ kind: "error", text: problem });
      return;
    }
    const sortOrder = activeCategories.length + 1;
    // ★ 변경 (2026-12-11, #94): 서버에 연결된 경우 "저장 성공 뒤" 서버가 돌려준 카테고리(진짜 번호)로 줄을 더함
    //   예전: 화면용 임시 번호(cat-008)로 줄을 먼저 만들고 저장 → 새로고침 전에 [수정] · [보관]을 누르면
    //         서버에 없는 번호로 요청이 가서 404 가 났음
    //   실패하면 줄을 더하지 않고 안내만 (formKey 를 안 바꿔서 입력한 이름이 칸에 남음)
    if (apiConnected) {
      setCreateMessage(null);
      startCreateTransition(async () => {
        const result = await createCommunityCategoryAction(name, sortOrder);
        if (!result.ok) {
          setCreateMessage({ kind: "error", text: result.message });
          return;
        }
        const category = result.data;
        if (!category) {
          setCreateMessage({ kind: "error", text: "추가한 카테고리를 불러오지 못했습니다." });
          router.refresh();
          return;
        }
        // 서버 목록 갱신이 먼저 도착했을 수도 있으므로 같은 번호를 중복 추가하지 않습니다.
        setCategoryList((list) =>
          list.some((item) => item.id === category.id) ? list : [...list, category],
        );
        setSavedOrder((order) => (order.includes(category.id) ? order : [...order, category.id]));
        setFormKey((key) => key + 1);
        setCreateMessage({ kind: "info", text: `"${name}"을(를) 추가했습니다.` });
        router.refresh();
      });
      return;
    }

    // 임시 목록(서버 연결 안 됨)일 때만 화면용 번호(cat-008 처럼 지금 개수 + 1)로 바로 추가 — 예전과 같음
    const next: AdminBoardCategory = {
      id: `cat-${String(categoryList.length + 1).padStart(3, "0")}`,
      name,
      active: true,
      sortOrder,
      postCount: 0,
    };
    setCategoryList((list) => renumber([...list, next]));
    setSavedOrder((order) => [...order, next.id]);
    setFormKey((key) => key + 1);
    setCreateMessage({
      kind: "info",
      text: `"${name}"을(를) 목록 맨 아래에 추가했습니다. 현재 화면에서만 바뀌었으며 실제 서비스에는 반영되지 않습니다.`,
    });
  }

  return (
    // 바둑판 배치: 작은 화면 한 칸(minmax(0,1fr) — #38 교훈), 큰 화면 왼쪽 + 오른쪽 360px. items-start: 위쪽 맞춤
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      {/* 왼쪽: 운영 중 표(위) + 보관 표(아래), 사이 24px. min-w-0: 표가 칸을 밀어내지 않게 */}
      <div className="flex min-w-0 flex-col gap-6">
        <AdminCategoryActiveTable
          categories={activeCategories}
          editingId={editingId}
          hasOrderChanges={hasOrderChanges}
          message={listMessage}
          orderSaveEnabled={!apiConnected}
          onMove={handleMove}
          onStartRename={handleStartRename}
          onRename={handleRename}
          onCancelRename={handleCancelRename}
          onArchive={handleArchive}
          onSaveOrder={handleSaveOrder}
        />
        <AdminCategoryArchivedTable categories={archivedCategories} onRestore={handleRestore} />
      </div>
      {/* 오른쪽: 카테고리 추가 칸 */}
      <AdminCategoryCreatePanel
        message={createMessage}
        formKey={formKey}
        isCreating={isCreating}
        onCreate={handleCreate}
      />
    </div>
  );
}
