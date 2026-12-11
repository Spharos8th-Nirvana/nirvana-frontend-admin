/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-temple.ts
 * 화면: 관리자 운영자 및 사찰 관리 → [등록 사찰] 탭 (/operators/temples) 에서 쓰는 "등록된 사찰 한 곳"의 데이터 모양
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 플랫폼에 등록된 사찰 한 곳이 목록 화면에서 어떤 정보를 갖는지 "모양(타입)"만 정해 두는 파일입니다. (붕어빵 틀)
 * - 화면 코드는 없습니다. 실제 값은 data/admin-temples.ts(임시 데이터)에 넣습니다.
 * - 화면에 보일 한글 글자(예: ACTIVE → "운영 중")를 정한 "이름표 목록"과, 검색줄 지역 선택지 목록도 함께 둡니다.
 *   (값은 DDL 영어 코드로 저장하고, 화면에 보일 때만 한글로 바꿔 주는 방식 — 운영자 신청 탭(#20)과 같은 방식)
 *
 * [값의 출처 — 기준: DDL로 데이터, Figma로 배치 (03_AI_RULES.md 8-7)]
 * - 칸 이름과 값: DDL 후보 파일 nirvana_all.sql (2026-11-23 기준)의 temples 표
 *   (위치: C:\Users\G14\Downloads\NirVaNa 너바나 프로젝트\nirvana_all.sql)
 * - 화면 글자(한글 이름표): Figma "4-1. 운영자 및 사찰 관리 (등록 사찰 목록)" 그림의 글자
 * - ⚠️ 이 DDL 파일이 팀 공식 최신본인지는 아직 확인 필요입니다. (Issue #37 참고)
 * - 목록에 보이는 칸만 담았습니다. DDL temples 의 주소·우편번호·연락처·소개·편의시설·위도·경도·최대 수용 인원은
 *   Figma 목록 화면에 없어서 넣지 않았습니다. (관리자용 사찰 상세 화면이 생기면 그때 추가)
 *
 * [이 화면에서 관리자가 할 수 있는 일]
 * - 등록된 사찰을 찾아보고 상태를 확인하는 것까지입니다.
 * - Figma 에는 줄마다 [상태 변경] 버튼이 있지만, DDL templeStatusHistories 설명에
 *   "사찰 상태는 OWNER만 바꾼다. 플랫폼 관리자 상태 변경 없음 (TEM-S-006, 11/23)" 이라고 되어 있어 만들지 않습니다. (팀 확인 요청)
 *
 * [작동 순서]
 * 1) 이 파일이 "사찰 한 곳의 모양", "운영 상태 이름표 목록", "지역 선택지 목록"을 내보냅니다. (export)
 * 2) data/admin-temples.ts 가 이 모양대로 임시 사찰 여러 곳을 만듭니다.
 * 3) 요약 카드·검색줄·표 부품이 사찰을 받아서, 영어 코드 값을 이름표 목록으로 한글로 바꿔 화면에 그립니다.
 *
 * [연결점]
 * - 이 모양을 쓸 곳 (Issue #37 에서 차례로 만들 파일):
 *     src/features/admin/data/admin-temples.ts (임시 데이터) — 파일 2
 *     src/features/admin/components/organisms/AdminTempleSummaryCards.tsx (요약 카드 4개) — 파일 4
 *     src/features/admin/components/molecules/AdminTempleSearchBar.tsx (검색줄의 ▼ 선택지) — 파일 5
 *     src/features/admin/components/organisms/AdminTempleTable.tsx (등록된 사찰 표) — 파일 6
 * - 본보기로 삼은 코드: src/features/admin/types/admin-operator-application.ts (#20, 같은 방식)
 * - 이름 규칙: 팀 admin README 규칙 2 → types/admin-화면이름.ts
 *
 * [Server/Client Component]
 * - 해당 없음. 화면을 그리는 부품이 아니라 "모양"과 "글자 목록"만 있는 파일이라
 *   서버 부품, 브라우저 부품 어느 쪽에서든 가져다 쓸 수 있습니다.
 * ─────────────────────────────────────────────────────────────
 */

/**
 * 사찰 운영 상태. DDL temples.status 의 값 4가지 (기본값 PREPARING)
 * - PREPARING: 준비 중 (등록은 됐지만 아직 운영 시작 전)
 * - ACTIVE: 운영 중
 * - INACTIVE: 비활성 (잠시 운영을 멈춤)
 * - CLOSED: 폐쇄 (운영을 끝냄)
 */
// | 는 "또는"이라는 뜻입니다. 이 4가지 말고 다른 글자를 넣으면 TypeScript가 오류로 알려 줍니다.
export type AdminTempleStatus = "PREPARING" | "ACTIVE" | "INACTIVE" | "CLOSED";

// ★ 변경 (2026-12-11, #98): 관리자 운영 중지 사유 최대 글자 수 (Swagger AdminChangeTempleStatusRequest.reason maxLength 255)
export const ADMIN_TEMPLE_STATUS_REASON_MAX_LENGTH = 255;

/**
 * 지역(시·도). DDL temples.region = "시·도 코드 (TD-06 A, 자유 입력 금지)"
 * - DDL 에 코드 목록이 없어서, 팀 사용자 화면(programs 검색)과 같은 방식으로 시·도 짧은 이름을 임시 값으로 씁니다. (팀 확인 필요)
 * - 코드 목록이 정해지면 이 줄과 아래 adminTempleRegions 만 고치면 됩니다.
 */
export type AdminTempleRegion =
  | "서울"
  | "부산"
  | "대구"
  | "인천"
  | "광주"
  | "대전"
  | "울산"
  | "세종"
  | "경기"
  | "강원"
  | "충북"
  | "충남"
  | "전북"
  | "전남"
  | "경북"
  | "경남"
  | "제주";

/** 등록된 사찰 한 곳 (표의 한 줄) */
// export: 다른 파일에서 import 해서 쓸 수 있게 내보냅니다.
// 칸 이름은 DDL 칸 이름을 그대로 따랐고, 다른 표·서비스를 거쳐야 하는 값은 칸 설명에 적었습니다.
export type AdminTemple = {
  /** 사찰을 서로 구분하는 값. 표의 key 로 씁니다. DDL: temples.uuid (원래 BINARY(16), 화면에서는 글자로 다룸. 임시) */
  id: string;
  /** 사찰명. 표 1번째 칸 "사찰". DDL: name (VARCHAR 100) */
  name: string;
  /** 지역(시·도). 표 2번째 칸 "지역". DDL: region (위 AdminTempleRegion 설명 참고) */
  region: AdminTempleRegion;
  /**
   * 담당 운영자. 표 3번째 칸 "담당 운영자"
   * DDL: temples 에는 없고, templeMembers(role = OWNER)의 operatorUuid → operatorAccounts.loginId 를 거쳐야 하는 값입니다.
   * operatorAccounts 에는 이름 칸이 없어 "로그인 아이디"를 보여 줍니다. (Figma 는 "운영자명" — 팀 확인 필요)
   */
  ownerLoginId: string;
  /**
   * 프로그램 수. 표 4번째 칸 "프로그램 수"
   * DDL: temples 에는 없고, programs 표에서 이 사찰(templeId)의 프로그램 개수를 세야 하는 값입니다. (API 가 함께 줄지 팀 확인 필요)
   */
  programCount: number;
  /** 운영 상태. 표 5번째 칸 배지, 요약 카드 숫자 계산. DDL: status */
  status: AdminTempleStatus;
  /**
   * 상태 전환 절차 중인지. DDL: statusChanging (기본 false)
   * DDL 설명: 비활성·폐쇄로 바뀌는 절차가 진행 중이면 true, 그동안 이 사찰 회차는 판매 불가 (TEM-S-012)
   * Figma 에는 없는 값이라, 표의 상태 배지 옆에 작게 "전환 중"으로만 보여 줍니다. (규칙: DDL에 있고 Figma에 없으면 DDL대로 + 주석)
   */
  statusChanging: boolean;
  /** 등록일. 표 6번째 칸 "등록일". "2026.11.20" 처럼 화면 글자 그대로 (임시). DDL: createdAt (DATETIME) */
  createdAt: string;
};

/**
 * ★ 변경 (2026-12-11, #98): 사찰 상세 한 곳의 모양 (Swagger TempleDetailResponse 에서 관리자 화면이 쓰는 칸)
 * - 번호 · 이름 · 지역 · 상태는 목록(AdminTemple)과 같은 모양을 그대로 씀 (Pick = 골라 쓰기)
 * - ? 가 붙은 칸은 서버가 비워 보낼 수 있음 → 화면에서 "—"
 */
export type AdminTempleDetail = Pick<AdminTemple, "id" | "name" | "region" | "status"> & {
  address: string;
  postalCode?: string;
  contactNumber?: string;
  facilities?: string;
  introduction?: string;
  maxConcurrentCapacity?: number;
  createdAt?: string;
  updatedAt?: string;
};

/**
 * 운영 상태 → 화면 글자 (Figma 배지 글자: 준비 중 / 운영 중 / 비활성 / 폐쇄)
 * Record<A, B> = "A의 값 하나하나마다 B 하나씩 짝지은 목록" 이라는 뜻입니다.
 * 4가지 상태 중 하나라도 글자를 빠뜨리면 TypeScript가 오류로 알려 줘서, 빈 배지가 생기는 실수를 막아 줍니다.
 */
export const adminTempleStatusLabels: Record<AdminTempleStatus, string> = {
  // 등록 후 운영 시작 전 → "준비 중" 배지 (테두리만)
  PREPARING: "준비 중",
  // 운영하는 중 → "운영 중" 배지 (테두리만)
  ACTIVE: "운영 중",
  // 잠시 멈춤 → "비활성" 배지 (진하게, 눈에 띄게)
  INACTIVE: "비활성",
  // 운영 끝 → "폐쇄" 배지 (진하게, 눈에 띄게)
  CLOSED: "폐쇄",
};

/**
 * 검색줄 "지역 ▼" 선택지 목록 (위 AdminTempleRegion 과 같은 순서)
 * : AdminTempleRegion[] 를 붙여 두었기 때문에, 위 17개에 없는 지역 이름(오타 등)을 넣으면 TypeScript가 알려 줍니다.
 */
export const adminTempleRegions: AdminTempleRegion[] = [
  // 특별시·광역시·특별자치시 (행정 구역 순서)
  "서울",
  "부산",
  "대구",
  "인천",
  "광주",
  "대전",
  "울산",
  "세종",
  // 도·특별자치도
  "경기",
  "강원",
  "충북",
  "충남",
  "전북",
  "전남",
  "경북",
  "경남",
  "제주",
];
