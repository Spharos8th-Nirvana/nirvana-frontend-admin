/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/data/admin-programs.ts
 * 화면: 관리자 프로그램 관리 (/programs) 의 프로그램 목록 표, 운영 상태 조치 칸, 회차 현황 칸에 보여 줄 "임시" 데이터
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - API(백엔드 서버)가 아직 없어서, 화면을 먼저 만들기 위해 쓰는 가짜 프로그램 8개와 그 회차들입니다. (붕어빵)
 * - 모양은 types/admin-program.ts 의 AdminProgram 틀을 그대로 따릅니다.
 * - 프로그램명은 지어낸 예시이고, 사찰명은 #37 임시 사찰("예시사찰 …")과 같은 이름을 써서 화면끼리 이어지게 했습니다.
 *
 * [어떻게 섞었나] — 화면에서 모든 경우를 눈으로 확인하기 위해
 * - 카테고리가 여러 가지 나오도록 (★ 변경 2026-12-11, #91: 옛 값을 백엔드 이전 규칙대로 새 값으로 바꿈 — 템플스테이 · 마음챙김 · 그 밖의 수행)
 * - 운영자 판매 상태: 활성 6 · 중지 2
 * - 관리자 중지 2개 (① 판매는 활성인데 관리자가 멈춘 것 ② 판매도 중지 + 관리자도 멈춘 것) → 사유·관리자·날짜가 있음
 * - 회차 상태: 활성 · 정지 · 비활성 + 정원 마감(확정 + 임시 확보 = 정원)이 모두 한 번 이상 나오도록
 * - 회차가 없는 프로그램 1개 (회차 현황 칸이 빈 목록도 견디는지 확인용)
 *
 * [나중에 바뀌는 점]
 * - 관리자용 프로그램 목록·회차 API 가 생기면 이 파일 대신 서버에서 받은 데이터를 씁니다. (팀 규칙: API 확정 전까지 data/ 의 임시 데이터)
 *
 * [작동 순서]
 * 1) 페이지(src/app/(admin)/programs/page.tsx)가 이 adminPrograms 배열을 가져옵니다.
 * 2) 페이지가 배열을 묶음 부품(AdminProgramsTemplate)에 넘겨줍니다.
 * 3) 표가 한 개씩 줄로 그리고, 고른 프로그램은 오른쪽 조치 칸·회차 칸에 보입니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminProgram 타입 (src/features/admin/types/admin-program.ts)
 * - 이 데이터를 쓰는 곳: 프로그램 관리 페이지 → 묶음 부품 → 표·조치 칸·회차 칸
 * - 본보기로 삼은 코드: src/features/admin/data/admin-temples.ts (#37)
 *
 * [Server/Client Component]
 * - 해당 없음. 값만 담긴 파일이고, 서버 부품인 page.tsx 에서 가져다 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// AdminProgram 이라는 "모양(타입)"만 가져옵니다. (실제 코드는 아니라서 import type)
import type { AdminProgram } from "@/features/admin/types/admin-program";

// adminPrograms: 프로그램 여러 개를 담은 배열(목록)
// : AdminProgram[] → "AdminProgram 모양의 것들이 여러 개 들어 있는 목록"
// 값이 틀과 다르면(예: category 에 "숙박형" 처럼 한글을 넣으면) TypeScript가 빨간 줄로 알려 줍니다.
export const adminPrograms: AdminProgram[] = [
  // ① 템플스테이(옛 숙박형) · 활성 — 회차 상태가 여러 가지 섞인 대표 프로그램 (정원 마감 포함)
  {
    // 프로그램 구분 값 (DDL uuid 자리, 임시 글자)
    id: "program-001",
    // 프로그램명 → 표 "프로그램" 칸
    name: "새벽 숲, 나를 깨우는 시간",
    // 사찰명 (DDL temples.name 자리) → 표 "사찰" 칸
    templeName: "예시사찰 넷",
    // ★ 변경 (#91): 옛 OVERNIGHT(숙박형) → TEMPLE_STAY(템플스테이)
    category: "TEMPLE_STAY",
    // 운영자 판매 상태: 활성
    status: "ACTIVE",
    // 관리자 중지 아님 → 표 버튼 [운영 중지]
    adminSuspended: false,
    // 회차 목록 → 오른쪽 "회차 현황" 칸
    schedules: [
      // 활성, 자리 남음
      {
        id: "s-001-1",
        startDate: "2026.12.05",
        startTime: "14:00",
        maxCapacity: 20,
        confirmedCount: 12,
        pendingCount: 3,
        status: "ACTIVE",
      },
      // 활성인데 확정 + 임시 확보 = 정원 → 화면에서 "정원 마감"
      {
        id: "s-001-2",
        startDate: "2026.12.12",
        startTime: "14:00",
        maxCapacity: 20,
        confirmedCount: 18,
        pendingCount: 2,
        status: "ACTIVE",
      },
      // 운영자가 잠시 멈춘 회차 → "정지"
      {
        id: "s-001-3",
        startDate: "2026.12.19",
        startTime: "14:00",
        maxCapacity: 20,
        confirmedCount: 0,
        pendingCount: 0,
        status: "SUSPENDED",
      },
      // 쓰지 않는 회차 → "비활성"
      {
        id: "s-001-4",
        startDate: "2026.12.26",
        startTime: "14:00",
        maxCapacity: 20,
        confirmedCount: 0,
        pendingCount: 0,
        status: "INACTIVE",
      },
    ],
  },
  // ② 템플스테이(옛 당일형) · 활성
  {
    id: "program-002",
    name: "스님과 함께 빚는 사찰의 맛",
    templeName: "예시사찰 다섯",
    // ★ 변경 (#91): 옛 DAY(당일형) → TEMPLE_STAY(템플스테이)
    category: "TEMPLE_STAY",
    status: "ACTIVE",
    adminSuspended: false,
    schedules: [
      {
        id: "s-002-1",
        startDate: "2026.12.06",
        startTime: "10:00",
        maxCapacity: 12,
        confirmedCount: 5,
        pendingCount: 1,
        status: "ACTIVE",
      },
      {
        id: "s-002-2",
        startDate: "2026.12.13",
        startTime: "10:00",
        maxCapacity: 12,
        confirmedCount: 2,
        pendingCount: 0,
        status: "ACTIVE",
      },
    ],
  },
  // ③ 그 밖의 수행(옛 체험형) · 활성 + 관리자 중지 — 판매는 켜져 있지만 관리자가 강제로 멈춘 경우 (버튼 [운영 재개])
  {
    id: "program-003",
    name: "연등 만들기 한나절",
    templeName: "예시사찰 물소리",
    // ★ 변경 (#91): 옛 EXPERIENCE(체험형) → OTHER(그 밖의 수행)
    category: "OTHER",
    status: "ACTIVE",
    // 관리자 강제 중지 → 표에 "관리자 중지" 표시
    adminSuspended: true,
    // 중지 사유 (지어낸 예시 문장) → 조치 칸에 읽기 전용으로 보임
    adminSuspendReason:
      "프로그램 설명과 실제 일정이 달라 이용자 문의가 반복되어, 운영자 확인 전까지 중지합니다.",
    // 중지한 관리자 이름 (DDL admins.name 자리, 지어낸 예시)
    adminSuspendedByName: "관리자 예시",
    // 중지 일시
    adminSuspendedAt: "2026.11.28",
    schedules: [
      {
        id: "s-003-1",
        startDate: "2026.12.07",
        startTime: "13:00",
        maxCapacity: 15,
        confirmedCount: 4,
        pendingCount: 0,
        status: "ACTIVE",
      },
    ],
  },
  // ④ 마음챙김(옛 휴식형) · 중지 — 운영자가 판매를 멈춘 경우 (관리자 중지 아님)
  {
    id: "program-004",
    name: "아무것도 하지 않는 하루",
    templeName: "예시사찰 달빛",
    // ★ 변경 (#91): 옛 REST(휴식형) → MINDFULNESS(마음챙김)
    category: "MINDFULNESS",
    // 운영자 판매 상태: 중지 → 진한 배지
    status: "SUSPENDED",
    adminSuspended: false,
    schedules: [
      {
        id: "s-004-1",
        startDate: "2026.12.08",
        startTime: "11:00",
        maxCapacity: 10,
        confirmedCount: 0,
        pendingCount: 0,
        status: "SUSPENDED",
      },
    ],
  },
  // ⑤ 템플스테이(옛 숙박형) · 활성 — 정원 마감 회차가 하나 더 있는 경우
  {
    id: "program-005",
    name: "산사에서 보내는 주말",
    templeName: "예시사찰 고요",
    category: "TEMPLE_STAY",
    status: "ACTIVE",
    adminSuspended: false,
    schedules: [
      {
        id: "s-005-1",
        startDate: "2026.12.05",
        startTime: "15:00",
        maxCapacity: 8,
        confirmedCount: 8,
        pendingCount: 0,
        status: "ACTIVE",
      },
      {
        id: "s-005-2",
        startDate: "2026.12.19",
        startTime: "15:00",
        maxCapacity: 8,
        confirmedCount: 3,
        pendingCount: 2,
        status: "ACTIVE",
      },
    ],
  },
  // ⑥ 템플스테이(옛 당일형) · 중지 + 관리자 중지 — 판매도 멈췄고 관리자도 멈춘 경우
  {
    id: "program-006",
    name: "차 한 잔의 명상",
    templeName: "예시사찰 노을",
    category: "TEMPLE_STAY",
    status: "SUSPENDED",
    adminSuspended: true,
    adminSuspendReason: "폐쇄된 사찰의 프로그램이 검색에 노출되어 관리자 중지합니다.",
    adminSuspendedByName: "관리자 예시",
    adminSuspendedAt: "2026.11.20",
    schedules: [
      {
        id: "s-006-1",
        startDate: "2026.11.29",
        startTime: "16:00",
        maxCapacity: 10,
        confirmedCount: 0,
        pendingCount: 0,
        status: "INACTIVE",
      },
    ],
  },
  // ⑦ 그 밖의 수행(옛 체험형) · 활성 — 회차가 아직 없는 새 프로그램 (회차 현황 칸 "등록된 회차가 없습니다")
  {
    id: "program-007",
    name: "사찰 음식 첫걸음",
    templeName: "예시사찰 가람",
    category: "OTHER",
    status: "ACTIVE",
    adminSuspended: false,
    // 빈 목록 → 회차 현황 칸이 안내 글을 보여 줌
    schedules: [],
  },
  // ⑧ 마음챙김(옛 휴식형) · 활성
  {
    id: "program-008",
    name: "숲길 걷기와 쉼",
    templeName: "예시사찰 구름",
    category: "MINDFULNESS",
    status: "ACTIVE",
    adminSuspended: false,
    schedules: [
      {
        id: "s-008-1",
        startDate: "2026.12.10",
        startTime: "09:30",
        maxCapacity: 25,
        confirmedCount: 9,
        pendingCount: 4,
        status: "ACTIVE",
      },
      {
        id: "s-008-2",
        startDate: "2026.12.17",
        startTime: "09:30",
        maxCapacity: 25,
        confirmedCount: 1,
        pendingCount: 0,
        status: "ACTIVE",
      },
    ],
  },
];
