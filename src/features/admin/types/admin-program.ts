/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-program.ts
 * 화면: 관리자 프로그램 관리 (/programs) 에서 쓰는 "프로그램 한 개"와 "회차 한 개"의 데이터 모양
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 사찰 체험 프로그램 한 개가 관리자 목록에서 어떤 정보를 갖는지, 그리고 그 프로그램의 회차(날짜별 일정) 한 개가
 *   어떤 정보를 갖는지 "모양(타입)"만 정해 두는 파일입니다. (붕어빵 틀)
 * - 화면 코드는 없습니다. 실제 값은 data/admin-programs.ts(임시 데이터)에 넣습니다.
 * - 화면에 보일 한글 글자(예: OVERNIGHT → "숙박형")를 정한 "이름표 목록"도 함께 둡니다.
 *   (값은 DDL 영어 코드로 저장하고, 화면에 보일 때만 한글로 바꾸는 방식 — #20·#37 과 같음)
 *
 * [값의 출처 — 기준: DDL로 데이터, Figma로 배치 (03_AI_RULES.md 8-7)]
 * - 칸 이름과 값: DDL 후보 파일 nirvana_all.sql (2026-11-23 기준)의 programs, programSchedules 표
 * - 화면 글자: Figma "5. 프로그램 관리" 그림의 글자 (refs\5. 프로그램 관리.png)
 * - ⚠️ 이 DDL 파일이 팀 공식 최신본인지는 아직 확인 필요입니다. (Issue #40 참고)
 *
 * [운영 상태가 두 가지인 이유] — 헷갈리기 쉬운 부분
 * - status (활성 / 중지): **사찰 운영자**가 정하는 판매 상태입니다. 운영자가 켜고 끕니다. (DDL: 신규는 중지로 시작)
 * - adminSuspended (참/거짓): **플랫폼 관리자**가 문제가 있는 프로그램을 강제로 멈춘 것입니다.
 *   DDL 설명 "플랫폼 관리자 강제 중지. 운영자는 해제 불가 (PRG-M-002, D-11 A)"
 *   → 관리자 화면의 [운영 중지] / [운영 재개] 버튼은 이 값을 바꾸는 버튼입니다. (status 는 건드리지 않음)
 *
 * [작동 순서]
 * 1) 이 파일이 모양 3개(카테고리·상태·회차 상태), 프로그램·회차 모양, 한글 이름표 목록을 내보냅니다.
 * 2) data/admin-programs.ts 가 이 모양대로 임시 프로그램과 회차를 만듭니다.
 * 3) 표·조치 칸·회차 칸 부품이 영어 코드 값을 이름표 목록으로 한글로 바꿔 화면에 그립니다.
 *
 * [연결점]
 * - 이 모양을 쓸 곳 (Issue #40 에서 차례로 만들 파일):
 *     src/features/admin/data/admin-programs.ts (임시 데이터)
 *     src/features/admin/components/molecules/AdminProgramSearchBar.tsx (검색줄의 ▼ 선택지)
 *     src/features/admin/components/organisms/AdminProgramTable.tsx (프로그램 목록 표)
 *     src/features/admin/components/organisms/AdminProgramActionPanel.tsx (운영 상태 조치 칸)
 *     src/features/admin/components/organisms/AdminProgramSchedulePanel.tsx (회차 현황 칸)
 *     src/features/admin/components/templates/AdminProgramsTemplate.tsx (표 + 오른쪽 두 칸 묶음)
 * - 본보기로 삼은 코드: src/features/admin/types/admin-temple.ts (#37), admin-operator-application.ts (#20)
 * - 이름 규칙: 팀 admin README 규칙 2 → types/admin-화면이름.ts
 *
 * [Server/Client Component]
 * - 해당 없음. 화면을 그리는 부품이 아니라 "모양"과 "글자 목록"만 있는 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

/**
 * 프로그램 카테고리. DDL programs.category 의 값 4가지 (DDL 설명: 숙박형/당일형/체험형/휴식형)
 */
// | 는 "또는"이라는 뜻입니다. 이 4가지 말고 다른 글자를 넣으면 TypeScript가 오류로 알려 줍니다.
export type AdminProgramCategory = "OVERNIGHT" | "DAY" | "EXPERIENCE" | "REST";

/**
 * 운영자 판매 상태. DDL programs.status 의 값 2가지 (기본값 SUSPENDED — 새 프로그램은 중지로 시작)
 * - ACTIVE: 활성 (판매 중)
 * - SUSPENDED: 중지 (운영자가 판매를 멈춤)
 */
export type AdminProgramStatus = "ACTIVE" | "SUSPENDED";

/**
 * 회차 상태. DDL programSchedules.status 의 값 3가지 (기본값 ACTIVE)
 * - ACTIVE: 활성 / SUSPENDED: 정지 / INACTIVE: 비활성
 * Figma 의 "정원 마감"은 DDL 값이 아니라, 확정 + 임시 확보 가 정원 이상일 때 화면에서 계산해서 보여 줍니다.
 */
export type AdminScheduleStatus = "ACTIVE" | "SUSPENDED" | "INACTIVE";

/** 회차 한 개 (회차 현황 칸의 한 줄) */
// export: 다른 파일에서 import 해서 쓸 수 있게 내보냅니다.
export type AdminProgramSchedule = {
  /** 회차를 서로 구분하는 값. 표의 key 로 씁니다. DDL: programSchedules.uuid (화면에서는 글자, 임시) */
  id: string;
  /** 입실일. "2026.12.05" 처럼 화면 글자 그대로 (임시). DDL: operationStartDate (DATE) */
  startDate: string;
  /** 시작 시각. "14:00" 처럼 화면 글자 그대로 (임시). DDL: startTime (TIME) */
  startTime: string;
  /** 정원. 회차 현황 "정원" 칸. DDL: maxCapacity (1 이상) */
  maxCapacity: number;
  /**
   * 확정 인원 (결제 완료). 회차 현황 "확정" 칸
   * DDL: 프로그램 표에는 없고, 예약 서비스 scheduleInventory.reservedCount 는 "결제 대기 + 확정" 합계 하나뿐입니다.
   * → 확정과 임시 확보를 나눈 값을 API 가 줄지 팀 확인 필요 (지금은 임시 값)
   */
  confirmedCount: number;
  /** 임시 확보 인원 (결제 대기 중 확보). 회차 현황 "임시 확보" 칸 (위와 같은 이유로 확인 필요, 임시 값) */
  pendingCount: number;
  /** 회차 상태. 회차 현황 "회차 상태" 배지. DDL: programSchedules.status */
  status: AdminScheduleStatus;
};

/** 프로그램 한 개 (프로그램 목록 표의 한 줄 + 오른쪽 칸에 보일 정보) */
export type AdminProgram = {
  /** 프로그램을 서로 구분하는 값. 표의 key 와 "지금 고른 프로그램" 기억에 씁니다. DDL: programs.uuid (임시 글자) */
  id: string;
  /** 프로그램명. 표 1번째 칸 "프로그램". DDL: name (VARCHAR 150) */
  name: string;
  /**
   * 사찰명. 표 2번째 칸 "사찰"
   * DDL: programs 에는 templeId 만 있고, 이름은 같은 DB 의 temples.name 입니다. (API 가 함께 줄지 확인 필요)
   */
  templeName: string;
  /** 카테고리. 표 3번째 칸 배지. DDL: category */
  category: AdminProgramCategory;
  /** 운영자 판매 상태. 표 4번째 칸 "운영 상태" 배지 (활성/중지). DDL: status */
  status: AdminProgramStatus;
  /** 관리자 강제 중지 여부. true 면 표에 "관리자 중지" 표시 + 버튼이 [운영 재개]. DDL: adminSuspended */
  adminSuspended: boolean;
  /** 관리자 중지 사유. 관리자 중지일 때만 있음 → ? (있을 수도, 없을 수도). DDL: adminSuspendReason (VARCHAR 500) */
  adminSuspendReason?: string;
  /**
   * 중지한 관리자 이름. 관리자 중지일 때만 있음
   * DDL: programs 에는 adminSuspendedBy(관리자 번호)만 있고, 이름은 다른 서비스의 admins.name 입니다. (확인 필요)
   */
  adminSuspendedByName?: string;
  /** 관리자 중지 일시. "2026.11.28" 처럼 화면 글자 그대로 (임시). DDL: adminSuspendedAt (DATETIME) */
  adminSuspendedAt?: string;
  /** 이 프로그램의 회차 목록. 오른쪽 "회차 현황" 칸에 보입니다. DDL: programSchedules (programId 로 연결) */
  schedules: AdminProgramSchedule[];
};

/**
 * 카테고리 → 화면 글자 (Figma 배지 글자 = DDL 설명 글자)
 * Record<A, B> = "A의 값 하나하나마다 B 하나씩 짝지은 목록". 하나라도 빠뜨리면 TypeScript가 알려 줍니다.
 */
export const adminProgramCategoryLabels: Record<AdminProgramCategory, string> = {
  // 1박 이상 머무는 템플스테이
  OVERNIGHT: "숙박형",
  // 하루 안에 끝나는 프로그램
  DAY: "당일형",
  // 체험 위주 프로그램 (예: 사찰 음식, 연등 만들기)
  EXPERIENCE: "체험형",
  // 쉬는 데 초점을 둔 프로그램
  REST: "휴식형",
};

/** 운영자 판매 상태 → 화면 글자 (Figma 배지 글자 "활성", "중지") */
export const adminProgramStatusLabels: Record<AdminProgramStatus, string> = {
  // 판매 중 → 테두리 배지
  ACTIVE: "활성",
  // 운영자가 멈춤 → 진한 배지 (Figma 와 같음)
  SUSPENDED: "중지",
};

/** 회차 상태 → 화면 글자 (Figma 배지 글자 "활성", "정지", "비활성") */
export const adminScheduleStatusLabels: Record<AdminScheduleStatus, string> = {
  // 예약 받는 회차 → 테두리 배지
  ACTIVE: "활성",
  // 잠시 멈춘 회차 → 진한 배지
  SUSPENDED: "정지",
  // 쓰지 않는 회차 → 진한 배지
  INACTIVE: "비활성",
};

/** 정원 마감 배지 글자 (DDL 값이 아니라 화면에서 계산: 확정 + 임시 확보 ≥ 정원) */
export const adminScheduleFullLabel = "정원 마감";
