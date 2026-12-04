/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/data/admin-community.ts
 * 화면: 관리자 커뮤니티 관리 (/community) 의 두 표에 보여 줄 "임시" 카테고리 데이터
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - API 가 아직 없어서 쓰는 가짜 커뮤니티 카테고리 7개입니다. 모양은 types/admin-community.ts 의 AdminBoardCategory 를 따릅니다.
 * - 카테고리 이름은 지어낸 예시입니다. (Figma 는 "카테고리명 1" 같은 자리 글자)
 * - 게시글 수는 Figma 예시 숫자(0·7·14·21·28 / 3·4)를 그대로 썼습니다. (임시)
 *
 * [어떻게 섞었나] — Figma 와 같은 비율
 * - 운영 중 5개 (순서 1~5, 게시글 0개인 카테고리 포함) · 보관 2개
 *
 * [작동 순서]
 * 1) 페이지(src/app/(admin)/community/page.tsx)가 adminBoardCategories 를 가져와 묶음 부품에 넘겨줍니다.
 * 2) 순서 바꾸기·이름 수정·보관·복원·추가는 화면 기억만 바꾸고, 이 파일의 값은 바뀌지 않습니다. 새로고침하면 이 7개로 돌아갑니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminBoardCategory 타입 (types/admin-community.ts)
 * - 이 데이터를 쓰는 곳: src/app/(admin)/community/page.tsx
 *
 * [Server/Client Component]
 * - 해당 없음. 값만 담긴 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 카테고리 하나의 모양만 가져옵니다 (import type)
import type { AdminBoardCategory } from "@/features/admin/types/admin-community";

// 카테고리 7개 (운영 중은 순서대로, 그다음 보관)
export const adminBoardCategories: AdminBoardCategory[] = [
  // ① 운영 중 1번 — 게시글 0개 (Figma 첫 줄 "0")
  {
    // 화면용 번호 (DDL uuid 아님)
    id: "cat-001",
    // 카테고리 이름 (지어낸 예시) → 표 "카테고리" 칸
    name: "자유 이야기",
    // 운영 중 → 위 표
    active: true,
    // 순서 1번
    sortOrder: 1,
    // 게시글 수 (Figma 예시 숫자, 임시)
    postCount: 0,
  },
  // ② 운영 중 2번
  { id: "cat-002", name: "사찰 여행 이야기", active: true, sortOrder: 2, postCount: 7 },
  // ③ 운영 중 3번
  { id: "cat-003", name: "명상·수행", active: true, sortOrder: 3, postCount: 14 },
  // ④ 운영 중 4번
  { id: "cat-004", name: "사찰 음식", active: true, sortOrder: 4, postCount: 21 },
  // ⑤ 운영 중 5번
  { id: "cat-005", name: "사진 나눔", active: true, sortOrder: 5, postCount: 28 },
  // ⑥ 보관 — 아래 표. 보관된 카테고리는 순서를 쓰지 않아 0
  { id: "cat-006", name: "(지난 행사) 가을 이벤트", active: false, sortOrder: 0, postCount: 3 },
  // ⑦ 보관
  { id: "cat-007", name: "(옛 주제) 준비물 묻기", active: false, sortOrder: 0, postCount: 4 },
];
