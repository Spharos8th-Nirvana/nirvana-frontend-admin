/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-community.ts
 * 화면: 관리자 커뮤니티 관리 (/community) 에서 쓰는 "커뮤니티 카테고리 하나"의 데이터 모양
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 커뮤니티 게시판의 카테고리(예: 자유 이야기) 하나가 어떤 정보를 갖는지 "모양(타입)"만 정하는 파일입니다. (붕어빵 틀)
 * - 카테고리 이름 최대 글자 수도 함께 둡니다.
 *
 * [값의 출처 — 기준: DDL로 데이터, Figma로 배치 (03_AI_RULES.md 8-7)]
 * - DDL 후보 nirvana_all.sql 커뮤니티 서비스 **boardCategories** 표
 *     typeId "FK: boardTypes.id" — 커뮤니티 게시판(boardTypes.code = 'COMMUNITY')의 카테고리만 이 화면에서 다룸
 *     name VARCHAR(100) / active "FALSE=보관" / sortOrder (순서) / updatedAt·updatedBy (마지막 수정)
 *     UNIQUE (typeId, name) → 같은 게시판 안에서 카테고리 이름이 겹치면 안 됨 (보관된 것도 포함)
 * - 게시글 수: boardCategories 에는 칸이 없고, posts.categoryId 가 이 카테고리인 글을 세는 값입니다. → API 가 함께 줄지 확인 필요
 * - 화면 글자: Figma "18. 커뮤니티 관리 (카테고리)" (refs\18. 커뮤니티 관리 (카테고리).png)
 *
 * [DDL 과 Figma 를 맞춘 곳] — 발표 때 짚을 점
 * - Figma "운영 중 / 보관된 카테고리" 두 표 = DDL active TRUE / FALSE
 * - Figma "끌어서 순서 변경" = DDL sortOrder. 끌기 기능은 새 패키지가 필요해서, 지금은 [↑][↓] 버튼으로 순서를 바꿉니다. (판단, 팀 확인 필요)
 * - Figma 에는 마지막 수정 칸이 없어 updatedAt·updatedBy 는 화면에 두지 않았습니다. (모양에도 넣지 않음 — 화면에서 쓰지 않는 값)
 * - 카테고리 삭제는 없습니다. Figma 메모 "삭제 대신 보관과 복원" (DDL 에도 삭제 표시 칸이 없고 active 로 보관)
 *
 * [작동 순서]
 * 1) 이 파일이 카테고리 하나의 모양과 이름 최대 글자 수를 내보냅니다.
 * 2) data/admin-community.ts 가 이 모양대로 임시 카테고리 7개(운영 중 5 · 보관 2)를 만듭니다.
 * 3) 표·추가 칸·묶음 부품이 이 모양을 씁니다.
 *
 * [연결점]
 * - 이 모양을 쓸 곳: data/admin-community.ts, organisms/AdminCategoryActiveTable.tsx, organisms/AdminCategoryArchivedTable.tsx,
 *   organisms/AdminCategoryCreatePanel.tsx, templates/AdminCommunityTemplate.tsx
 * - 본보기: types/admin-policy.ts (#56)
 *
 * [Server/Client Component]
 * - 해당 없음. "모양"과 값 하나만 있는 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

/** 카테고리 이름 최대 글자 수. DDL boardCategories.name VARCHAR(100) */
export const ADMIN_CATEGORY_NAME_MAX_LENGTH = 100;

/** 커뮤니티 카테고리 하나 (운영 중 표 또는 보관 표의 한 줄) */
export type AdminBoardCategory = {
  /** 카테고리를 구분하는 값 (cat-001). 표 key 와 버튼에 씀. DDL boardCategories.uuid 자리 (화면용 임시 글자) */
  id: string;
  /** 카테고리 이름. 표 "카테고리" 칸. DDL name VARCHAR(100), 같은 게시판 안에서 겹치면 안 됨 */
  name: string;
  /** 운영 중이면 true, 보관이면 false. DDL active ("FALSE=보관") */
  active: boolean;
  /** 운영 중 표의 순서 (1부터). DDL sortOrder. 보관된 카테고리는 순서를 쓰지 않음 */
  sortOrder: number;
  /**
   * 게시글 수. 표 "게시글 수" 칸
   * DDL: boardCategories 에는 없고, posts.categoryId 로 세는 값입니다. → API 가 함께 줄지 확인 필요 (임시 숫자)
   * ★ 변경 (2026-12-03, 커뮤니티 API 조회): 관리자 카테고리 API 응답에 이 값이 없어 "없을 수 있음(?)"으로 바꿈.
   *   API 로 받은 목록은 비어 있고, 표는 "-" 로 보여 줌. 임시 데이터에는 숫자가 그대로 있음
   */
  postCount?: number;
};

/**
 * ★ 변경 (2026-12-03): 화면 목록을 어디서 받았는지
 * - "api": 백엔드 관리자 카테고리 API (GET /api/v1/admin/boards/{boardCode}/categories)
 * - "temp": 임시 데이터 (data/admin-community.ts) — API 설정이 없거나, 부르다 실패했을 때
 */
export type AdminCategorySource = "api" | "temp";
