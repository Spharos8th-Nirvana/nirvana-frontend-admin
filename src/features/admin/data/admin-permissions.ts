/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/data/admin-permissions.ts
 * 화면: 관리자 권한 관리 (/permissions) 의 임시 관리자 계정
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 서버 API 가 생기기 전에 표에 채워 볼 가짜 관리자 3명입니다.
 * - 이메일·이름은 Figma "16. 권한 관리" 예시 글자입니다. 실제 사람 계정이 아닙니다.
 *
 * [값의 출처]
 * - 역할·상태는 DDL admins.role · admins.status 영어 코드만 사용합니다.
 * - Figma 두 번째 줄 "운영 관리자", 세 번째 줄 "콘텐츠 관리자" 는 DDL 에 없어서
 *   둘 다 ADMIN 으로 두었습니다. 세 번째 줄의 "비활성" 만 INACTIVE 로 맞췄습니다.
 * - Figma "마지막 로그인 0000.00.00.00:00" 은 칸이 없어 넣지 않았습니다.
 * - 생성 일시는 Figma 에 없는 DDL createdAt 예시입니다. (임시 글자)
 *
 * [작동 순서]
 * 1) 이 파일이 계정 3명 배열을 내보냅니다.
 * 2) page.tsx 가 묶음 부품에 넘깁니다.
 * 3) 역할 변경·계정 추가는 화면 기억만 바꾸고, 이 파일의 배열은 바뀌지 않습니다. 새로고침하면 이 3명으로 돌아갑니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminAccount (types/admin-permission.ts)
 * - 이 데이터를 부르는 곳: src/app/(admin)/permissions/page.tsx
 * - 본보기: data/admin-policies.ts (#56)
 *
 * [Server/Client Component]
 * - 해당 없음. 데이터만 있는 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 계정 한 명의 모양
import type { AdminAccount } from "@/features/admin/types/admin-permission";

/** 임시 관리자 3명. API 가 생기면 이 배열 대신 서버 응답을 씁니다. */
export const adminAccounts: AdminAccount[] = [
  // ① Figma 첫째 줄 "최고 관리자 · 활성"
  {
    // 화면에서만 쓰는 줄 번호 (DDL uuid 아님)
    id: "adm-001",
    // Figma 예시 이메일 (실제 계정 아님) → 표 "이메일" 칸
    email: "admin0@email.com",
    // Figma 예시 이름 → 표 "이름" 칸
    name: "관리자명",
    // 최고 관리자 → 역할 선택 상자에 "최고 관리자"
    role: "SUPER_ADMIN",
    // 활성 → 진한 알약
    status: "ACTIVE",
    // DDL createdAt 예시 (임시 글자) → 표 "생성 일시" 칸
    createdAt: "2026.11.01 09:00",
  },
  // ② Figma 둘째 줄 "운영 관리자 · 활성" → DDL 에 운영 관리자가 없어 ADMIN
  {
    id: "adm-002",
    email: "admin1@email.com",
    name: "관리자명",
    // 운영 관리자 자리 → ADMIN ("관리자")
    role: "ADMIN",
    status: "ACTIVE",
    createdAt: "2026.11.02 09:00",
  },
  // ③ Figma 셋째 줄 "콘텐츠 관리자 · 비활성" → ADMIN + INACTIVE
  {
    id: "adm-003",
    email: "admin2@email.com",
    name: "관리자명",
    // 콘텐츠 관리자 자리 → ADMIN ("관리자")
    role: "ADMIN",
    // 비활성 → 테두리 알약
    status: "INACTIVE",
    createdAt: "2026.11.03 09:00",
  },
];
