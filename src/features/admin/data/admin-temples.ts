/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/data/admin-temples.ts
 * 화면: 관리자 운영자 및 사찰 관리 → [등록 사찰] 탭 (/operators/temples) 의 요약 카드와 표에 보여 줄 "임시" 사찰 데이터
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - API(백엔드 서버)가 아직 없어서, 화면을 먼저 만들기 위해 쓰는 가짜 사찰 10곳입니다. (붕어빵)
 * - 모양은 types/admin-temple.ts 의 AdminTemple 틀을 그대로 따릅니다.
 * - 사찰명·운영자 아이디는 모두 지어낸 예시입니다. 실제 사찰이 아닙니다.
 *   (사찰명은 "예시사찰"로 시작해서 실제 이름과 헷갈리지 않게 함, 운영자 아이디는 #20 임시 신청과 같은 templeop 모양)
 *
 * [어떻게 섞었나] — 화면에서 모든 경우를 눈으로 확인하기 위해
 * - 운영 상태 4가지가 모두 나오도록: 운영 중 5 · 준비 중 2 · 비활성 2 · 폐쇄 1
 *   → 요약 카드 숫자: 전체 10 / 운영 중 5 / 준비 중 2 / 비활성·폐쇄 3
 * - "전환 중"(statusChanging) 사찰 1곳: 운영 중이지만 비활성·폐쇄로 바뀌는 절차가 진행 중인 경우 (DDL TEM-S-012)
 * - 프로그램 수 0 인 사찰 포함 (준비 중 사찰은 보통 아직 프로그램이 없음)
 * - 지역은 여러 시·도가 섞이게
 * - #20 임시 신청에서 "승인"된 templeop04 · templeop05 의 사찰도 넣어, 두 탭의 임시 데이터가 이어지게 함
 * - 순서: 최신 등록순 (Figma 정렬 기본값으로 가정 — 정렬 선택지는 임시, 팀 확인 필요)
 *
 * [나중에 바뀌는 점]
 * - 관리자용 사찰 목록 API가 생기면 이 파일 대신 서버에서 받은 데이터를 씁니다. (팀 규칙: API 확정 전까지 data/ 의 임시 데이터)
 * - DDL이 바뀌면 types 파일을 먼저 고치고, TypeScript가 알려 주는 대로 이 파일을 맞춥니다.
 *
 * [작동 순서]
 * 1) 페이지(src/app/(admin)/operators/temples/page.tsx — 파일 7)가 이 adminTemples 배열을 가져옵니다.
 * 2) 페이지가 배열을 요약 카드(파일 4)와 표(파일 6)에 넘겨줍니다.
 * 3) 요약 카드는 상태별로 개수를 세고, 표는 한 곳씩 꺼내(.map) 줄로 그립니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminTemple 타입 (src/features/admin/types/admin-temple.ts — 파일 1)
 * - 이 데이터를 쓰는 곳: 등록 사찰 페이지 → 요약 카드, 등록된 사찰 표
 * - 본보기로 삼은 코드: src/features/admin/data/admin-operator-applications.ts (#20 임시 데이터)
 * - 이름 규칙: 팀 admin README 규칙 2 → data/admin-화면이름.ts
 *
 * [Server/Client Component]
 * - 해당 없음. 값만 담긴 파일이고, 서버 부품인 page.tsx 에서 가져다 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// AdminTemple 이라는 "모양(타입)"만 가져옵니다. (실제 코드는 아니라서 import type 을 씁니다)
import type { AdminTemple } from "@/features/admin/types/admin-temple";

// adminTemples: 사찰 여러 곳을 담은 배열(목록)
// : AdminTemple[] → "AdminTemple 모양의 것들이 여러 개 들어 있는 목록"이라는 뜻입니다. ([] = 목록)
// 값이 틀(모양)과 다르면(예: status 에 "운영 중" 처럼 한글을 넣으면) TypeScript가 빨간 줄로 알려 줍니다.
export const adminTemples: AdminTemple[] = [
  // ① 준비 중 + 프로그램 0 — 막 등록된 사찰
  {
    // 사찰 구분 값 (DDL temples.uuid 자리, 임시 글자) → 표의 key
    id: "temple-010",
    // 사찰명 (지어낸 예시) → 표 "사찰" 칸
    name: "예시사찰 가람",
    // 지역 (시·도 짧은 이름, 임시) → 표 "지역" 칸
    region: "서울",
    // 담당 운영자 로그인 아이디 (templeMembers OWNER → operatorAccounts.loginId 자리, 지어낸 예시) → 표 "담당 운영자" 칸
    ownerLoginId: "templeop10",
    // 이 사찰의 프로그램 개수 (programs 표에서 세는 값, 임시) → 표 "프로그램 수" 칸
    programCount: 0,
    // 준비 중 → "준비 중" 배지(테두리), 요약 카드 "준비 중"에 셈
    status: "PREPARING",
    // 상태 전환 절차 없음 (보통)
    statusChanging: false,
    // 등록일 (화면 글자 그대로, 임시) → 표 "등록일" 칸
    createdAt: "2026.11.25",
  },
  // ② 운영 중 — #20 에서 승인된 templeop04 의 사찰
  {
    // 사찰 구분 값 (DDL temples.uuid 자리, 임시 글자) → 표의 key
    id: "temple-009",
    // 사찰명 (지어낸 예시) → 표 "사찰" 칸
    name: "예시사찰 넷",
    // 지역 (시·도 짧은 이름, 임시) → 표 "지역" 칸
    region: "경북",
    // 담당 운영자 로그인 아이디 (templeMembers OWNER → operatorAccounts.loginId 자리, 지어낸 예시) → 표 "담당 운영자" 칸
    ownerLoginId: "templeop04",
    // 이 사찰의 프로그램 개수 (programs 표에서 세는 값, 임시) → 표 "프로그램 수" 칸
    programCount: 2,
    // 운영 중 → "운영 중" 배지(테두리), 요약 카드 "운영 중"에 셈
    status: "ACTIVE",
    // 상태 전환 절차 없음 (보통)
    statusChanging: false,
    // 등록일 (화면 글자 그대로, 임시) → 표 "등록일" 칸
    createdAt: "2026.11.22",
  },
  // ③ 운영 중 — #20 에서 승인된 templeop05 의 사찰 (고유번호로 가입한 단체)
  {
    // 사찰 구분 값 (DDL temples.uuid 자리, 임시 글자) → 표의 key
    id: "temple-008",
    // 사찰명 (지어낸 예시) → 표 "사찰" 칸
    name: "예시사찰 다섯",
    // 지역 (시·도 짧은 이름, 임시) → 표 "지역" 칸
    region: "전남",
    // 담당 운영자 로그인 아이디 (templeMembers OWNER → operatorAccounts.loginId 자리, 지어낸 예시) → 표 "담당 운영자" 칸
    ownerLoginId: "templeop05",
    // 이 사찰의 프로그램 개수 (programs 표에서 세는 값, 임시) → 표 "프로그램 수" 칸
    programCount: 1,
    // 운영 중 → "운영 중" 배지(테두리), 요약 카드 "운영 중"에 셈
    status: "ACTIVE",
    // 상태 전환 절차 없음 (보통)
    statusChanging: false,
    // 등록일 (화면 글자 그대로, 임시) → 표 "등록일" 칸
    createdAt: "2026.11.21",
  },
  // ④ 준비 중 + 프로그램 0
  {
    // 사찰 구분 값 (DDL temples.uuid 자리, 임시 글자) → 표의 key
    id: "temple-007",
    // 사찰명 (지어낸 예시) → 표 "사찰" 칸
    name: "예시사찰 솔바람",
    // 지역 (시·도 짧은 이름, 임시) → 표 "지역" 칸
    region: "강원",
    // 담당 운영자 로그인 아이디 (templeMembers OWNER → operatorAccounts.loginId 자리, 지어낸 예시) → 표 "담당 운영자" 칸
    ownerLoginId: "templeop11",
    // 이 사찰의 프로그램 개수 (programs 표에서 세는 값, 임시) → 표 "프로그램 수" 칸
    programCount: 0,
    // 준비 중 → "준비 중" 배지(테두리), 요약 카드 "준비 중"에 셈
    status: "PREPARING",
    // 상태 전환 절차 없음 (보통)
    statusChanging: false,
    // 등록일 (화면 글자 그대로, 임시) → 표 "등록일" 칸
    createdAt: "2026.11.15",
  },
  // ⑤ 운영 중 + 전환 중 — 비활성·폐쇄로 바뀌는 절차가 진행 중 (표에 "전환 중" 작게 표시)
  {
    // 사찰 구분 값 (DDL temples.uuid 자리, 임시 글자) → 표의 key
    id: "temple-006",
    // 사찰명 (지어낸 예시) → 표 "사찰" 칸
    name: "예시사찰 물소리",
    // 지역 (시·도 짧은 이름, 임시) → 표 "지역" 칸
    region: "부산",
    // 담당 운영자 로그인 아이디 (templeMembers OWNER → operatorAccounts.loginId 자리, 지어낸 예시) → 표 "담당 운영자" 칸
    ownerLoginId: "templeop12",
    // 이 사찰의 프로그램 개수 (programs 표에서 세는 값, 임시) → 표 "프로그램 수" 칸
    programCount: 3,
    // 운영 중 → "운영 중" 배지(테두리), 요약 카드 "운영 중"에 셈
    status: "ACTIVE",
    // 상태 전환 절차 중 → 배지 옆에 "전환 중" 작게 (DDL TEM-S-012)
    statusChanging: true,
    // 등록일 (화면 글자 그대로, 임시) → 표 "등록일" 칸
    createdAt: "2026.11.08",
  },
  // ⑥ 비활성 — 잠시 운영을 멈춘 사찰
  {
    // 사찰 구분 값 (DDL temples.uuid 자리, 임시 글자) → 표의 key
    id: "temple-005",
    // 사찰명 (지어낸 예시) → 표 "사찰" 칸
    name: "예시사찰 구름",
    // 지역 (시·도 짧은 이름, 임시) → 표 "지역" 칸
    region: "경남",
    // 담당 운영자 로그인 아이디 (templeMembers OWNER → operatorAccounts.loginId 자리, 지어낸 예시) → 표 "담당 운영자" 칸
    ownerLoginId: "templeop13",
    // 이 사찰의 프로그램 개수 (programs 표에서 세는 값, 임시) → 표 "프로그램 수" 칸
    programCount: 4,
    // 비활성 → "비활성" 배지(진하게), 요약 카드 "비활성·폐쇄"에 셈
    status: "INACTIVE",
    // 상태 전환 절차 없음 (보통)
    statusChanging: false,
    // 등록일 (화면 글자 그대로, 임시) → 표 "등록일" 칸
    createdAt: "2026.11.02",
  },
  // ⑦ 운영 중 — 프로그램이 많은 사찰
  {
    // 사찰 구분 값 (DDL temples.uuid 자리, 임시 글자) → 표의 key
    id: "temple-004",
    // 사찰명 (지어낸 예시) → 표 "사찰" 칸
    name: "예시사찰 달빛",
    // 지역 (시·도 짧은 이름, 임시) → 표 "지역" 칸
    region: "경기",
    // 담당 운영자 로그인 아이디 (templeMembers OWNER → operatorAccounts.loginId 자리, 지어낸 예시) → 표 "담당 운영자" 칸
    ownerLoginId: "templeop14",
    // 이 사찰의 프로그램 개수 (programs 표에서 세는 값, 임시) → 표 "프로그램 수" 칸
    programCount: 6,
    // 운영 중 → "운영 중" 배지(테두리), 요약 카드 "운영 중"에 셈
    status: "ACTIVE",
    // 상태 전환 절차 없음 (보통)
    statusChanging: false,
    // 등록일 (화면 글자 그대로, 임시) → 표 "등록일" 칸
    createdAt: "2026.10.28",
  },
  // ⑧ 폐쇄 — 운영을 끝낸 사찰 (프로그램 기록은 남아 있음)
  {
    // 사찰 구분 값 (DDL temples.uuid 자리, 임시 글자) → 표의 key
    id: "temple-003",
    // 사찰명 (지어낸 예시) → 표 "사찰" 칸
    name: "예시사찰 노을",
    // 지역 (시·도 짧은 이름, 임시) → 표 "지역" 칸
    region: "충남",
    // 담당 운영자 로그인 아이디 (templeMembers OWNER → operatorAccounts.loginId 자리, 지어낸 예시) → 표 "담당 운영자" 칸
    ownerLoginId: "templeop15",
    // 이 사찰의 프로그램 개수 (programs 표에서 세는 값, 임시) → 표 "프로그램 수" 칸
    programCount: 2,
    // 폐쇄 → "폐쇄" 배지(진하게), 요약 카드 "비활성·폐쇄"에 셈
    status: "CLOSED",
    // 상태 전환 절차 없음 (보통)
    statusChanging: false,
    // 등록일 (화면 글자 그대로, 임시) → 표 "등록일" 칸
    createdAt: "2026.10.20",
  },
  // ⑨ 비활성
  {
    // 사찰 구분 값 (DDL temples.uuid 자리, 임시 글자) → 표의 key
    id: "temple-002",
    // 사찰명 (지어낸 예시) → 표 "사찰" 칸
    name: "예시사찰 새벽",
    // 지역 (시·도 짧은 이름, 임시) → 표 "지역" 칸
    region: "제주",
    // 담당 운영자 로그인 아이디 (templeMembers OWNER → operatorAccounts.loginId 자리, 지어낸 예시) → 표 "담당 운영자" 칸
    ownerLoginId: "templeop16",
    // 이 사찰의 프로그램 개수 (programs 표에서 세는 값, 임시) → 표 "프로그램 수" 칸
    programCount: 1,
    // 비활성 → "비활성" 배지(진하게), 요약 카드 "비활성·폐쇄"에 셈
    status: "INACTIVE",
    // 상태 전환 절차 없음 (보통)
    statusChanging: false,
    // 등록일 (화면 글자 그대로, 임시) → 표 "등록일" 칸
    createdAt: "2026.10.12",
  },
  // ⑩ 운영 중 — 가장 먼저 등록된 사찰
  {
    // 사찰 구분 값 (DDL temples.uuid 자리, 임시 글자) → 표의 key
    id: "temple-001",
    // 사찰명 (지어낸 예시) → 표 "사찰" 칸
    name: "예시사찰 고요",
    // 지역 (시·도 짧은 이름, 임시) → 표 "지역" 칸
    region: "전북",
    // 담당 운영자 로그인 아이디 (templeMembers OWNER → operatorAccounts.loginId 자리, 지어낸 예시) → 표 "담당 운영자" 칸
    ownerLoginId: "templeop17",
    // 이 사찰의 프로그램 개수 (programs 표에서 세는 값, 임시) → 표 "프로그램 수" 칸
    programCount: 5,
    // 운영 중 → "운영 중" 배지(테두리), 요약 카드 "운영 중"에 셈
    status: "ACTIVE",
    // 상태 전환 절차 없음 (보통)
    statusChanging: false,
    // 등록일 (화면 글자 그대로, 임시) → 표 "등록일" 칸
    createdAt: "2026.10.05",
  },
];
