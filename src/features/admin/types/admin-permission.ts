/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-permission.ts
 * 화면: 관리자 권한 관리 (/permissions) 에서 쓰는 "관리자 계정 한 명"의 데이터 모양
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 권한 관리 화면의 관리자 계정 표 한 줄이 어떤 정보를 갖는지 "모양(타입)"만 정하는 파일입니다. (붕어빵 틀)
 * - 역할·계정 상태의 영어 코드와, 화면에 보여 줄 한글 이름표도 함께 둡니다.
 *
 * [값의 출처 — 기준: DDL로 데이터, Figma로 배치 (03_AI_RULES.md 8-7)]
 * - DDL 후보 nirvana_all.sql 인증 서비스 **admins** 표
 *     email "관리자 로그인 이메일" / name / role ENUM('ADMIN','SUPER_ADMIN')
 *     status ENUM('ACTIVE','INACTIVE','SUSPENDED') / createdAt / updatedAt / deletedAt
 *     password 는 해시라 이 화면에 칸을 두지 않습니다.
 * - 화면 글자: Figma "16. 권한 관리" (refs\16. 권한 관리.png) 에 있는 글자를 우선
 *
 * [DDL 과 Figma 를 맞춘 곳]
 * - Figma 역할은 "최고 관리자 · 운영 관리자 · 콘텐츠 관리자" 와 역할 코드 SUPER · OPS · CONTENT 입니다.
 *   DDL admins.role 은 ADMIN · SUPER_ADMIN 두 개뿐이라, SUPER_ADMIN 만 "최고 관리자" 로 보여주고
 *   ADMIN 은 "관리자" 로 보여 줍니다. 운영 관리자·콘텐츠 관리자·역할 코드 표는 만들지 않습니다. (팀 확인 필요)
 * - Figma "역할별 접근 권한" 메뉴 표(대시보드·회원 관리 …)는 admins 에 없습니다.
 *   templeRolePermissions 는 사찰 운영자(MANAGER·STAFF·TRAINEE) 권한이고,
 *   boardPermissions 는 게시판 읽기·쓰기(GUEST·USER·OPERATOR·ADMIN)라 이 화면이 아닙니다.
 * - Figma "마지막 로그인" 칸은 admins 에 없습니다. 만들지 않습니다. (회원 관리 #18 과 같은 종류의 빈 칸)
 * - status 의 SUSPENDED 는 Figma 계정 상태 알약(활성·비활성)에 없습니다. 글자는 회원 관리와 같이 "이용 제한" 입니다. (팀 확인 필요)
 * - createdAt 은 Figma 표에 없지만 DDL 에 있어 "생성 일시" 칸으로 넣습니다.
 *   updatedAt·deletedAt 은 수정 시각·소프트 삭제 시각이라 표 칸으로 두지 않고, 삭제된 계정(deletedAt 이 있는 줄)은 목록에 넣지 않습니다.
 *
 * [작동 순서]
 * 1) 이 파일이 계정 한 명의 모양과 이름표를 내보냅니다.
 * 2) data/admin-permissions.ts 가 이 모양대로 임시 계정 3명을 만듭니다.
 * 3) 표·추가 칸·묶음 부품이 이 모양을 씁니다.
 *
 * [연결점]
 * - 이 모양을 쓸 곳: data/admin-permissions.ts, organisms/AdminAccountTable.tsx, organisms/AdminAccountCreatePanel.tsx, templates/AdminPermissionsTemplate.tsx
 * - 본보기: types/admin-policy.ts (#56)
 *
 * [Server/Client Component]
 * - 해당 없음. "모양"과 이름표만 있는 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

/** 관리자 역할. DDL admins.role ENUM('ADMIN','SUPER_ADMIN') */
// | 는 "또는". 이 두 값 말고 다른 글자(예: "OPS")를 넣으면 TypeScript가 오류로 알려 줍니다.
export type AdminRole = "ADMIN" | "SUPER_ADMIN";

/** 계정 상태. DDL admins.status ENUM('ACTIVE','INACTIVE','SUSPENDED') */
export type AdminAccountStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

/**
 * 역할 코드 → 화면 글자
 * SUPER_ADMIN 은 Figma "최고 관리자". ADMIN 은 Figma 역할 목록에 없어 DDL 코드 이름으로 "관리자".
 */
// Record<A, B> = "A의 값 하나하나마다 B 하나씩 짝지은 목록". 하나라도 빠뜨리면 TypeScript가 알려 줍니다.
export const adminRoleLabels: Record<AdminRole, string> = {
  // 모든 메뉴를 다루는 관리자 → Figma 글자 "최고 관리자"
  SUPER_ADMIN: "최고 관리자",
  // 일반 관리자 → Figma 에 이 이름이 없어 DDL 코드 뜻 그대로 "관리자" (팀 확인 필요)
  ADMIN: "관리자",
};

/**
 * 계정 상태 코드 → 화면 글자
 * ACTIVE·INACTIVE 는 Figma "활성"·"비활성". SUSPENDED 글자 "이용 제한" 은 Figma 에 없음 (위 설명).
 */
export const adminAccountStatusLabels: Record<AdminAccountStatus, string> = {
  // 로그인해서 쓸 수 있는 계정 → Figma 알약 "활성" (진한 알약)
  ACTIVE: "활성",
  // 쓰지 않는 계정 → Figma 알약 "비활성" (테두리 알약)
  INACTIVE: "비활성",
  // DDL 에만 있는 값 → 회원 관리(#52)와 같은 글자 "이용 제한" (Figma 에 없음, 팀 확인 필요)
  SUSPENDED: "이용 제한",
};

/** 관리자 계정 한 명 (표의 한 줄) */
export type AdminAccount = {
  /**
   * 화면에서만 쓰는 임시 번호 (adm-001). 목록에서 줄을 구분하는 키.
   * DDL 의 실제 키는 uuid BINARY(16) 입니다. 이 문자열은 UUID 가 아닙니다.
   */
  id: string;
  /** 로그인 이메일. DDL admins.email (UNIQUE) */
  email: string;
  /** 이름. DDL admins.name VARCHAR(100) */
  name: string;
  /** 역할. DDL admins.role */
  role: AdminRole;
  /** 계정 상태. DDL admins.status */
  status: AdminAccountStatus;
  /** 생성 일시. "2026.11.01 09:00" 처럼 화면 글자 그대로 (임시). DDL admins.createdAt */
  createdAt: string;
};
