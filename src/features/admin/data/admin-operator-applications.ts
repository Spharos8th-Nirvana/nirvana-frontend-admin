/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/data/admin-operator-applications.ts
 * 화면: 관리자 운영자 및 사찰 관리 (/operators) → [운영자 신청] 탭의 신청 표와 검토 칸에 보여 줄 "임시" 입점 신청 데이터
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - API(백엔드 서버)가 아직 없어서, 화면을 먼저 만들기 위해 쓰는 가짜 입점 신청 6건입니다. (붕어빵)
 * - 모양은 types/admin-operator-application.ts 의 AdminOperatorApplication 틀을 그대로 따릅니다.
 * - 아이디·사업자명·대표자명·등록번호는 모두 지어낸 예시입니다. 실제 사찰·사람·사업자 정보가 아닙니다.
 *   (등록번호는 Figma 예시처럼 0으로 채운 가짜 번호, 사업자명은 "예시사찰"로 시작해서 실제 이름과 헷갈리지 않게 함)
 *
 * [어떻게 섞었나] — 화면에서 모든 경우를 눈으로 확인하기 위해
 * - 승인 상태 3가지(대기 PENDING · 승인 APPROVED · 반려 REJECTED)가 모두 나오도록
 * - API 확인을 못 한 이유 2가지(조회 실패 API_ERROR · 고유번호 미지원 UNSUPPORTED)가 모두 나오도록
 * - 등록번호 종류 2가지(사업자등록번호 BUSINESS · 고유번호 UNIQUE_NUMBER)가 모두 나오도록
 *   (DDL 설명: 고유번호는 API가 확인을 지원하지 않음 → UNIQUE_NUMBER 신청은 UNSUPPORTED 로 맞춤)
 * - 증명서 파일이 없는 신청 1건 (DDL에서 증명서 칸은 비어 있을 수 있음 → 화면이 빈 값도 견디는지 확인)
 * - 대기 신청에는 검토자·검토일·반려 사유가 없고, 승인·반려 신청에만 있음 (DDL 설명대로)
 * - 순서: Figma 표처럼 "대기"가 위에 오도록 대기 → 승인 → 반려 순 (DDL 색인이 status, createdAt 기준이라 이 순서로 조회할 수 있음)
 *
 * [나중에 바뀌는 점]
 * - 관리자용 입점 신청 API가 생기면 이 파일 대신 서버에서 받은 데이터를 씁니다. (팀 규칙: API 확정 전까지 data/ 의 임시 데이터)
 * - DDL이 바뀌면 types 파일을 먼저 고치고, TypeScript가 알려 주는 대로 이 파일을 맞춥니다.
 *
 * [작동 순서]
 * 1) 페이지(src/app/(admin)/operators/page.tsx — 파일 8)가 이 adminOperatorApplications 배열을 가져옵니다.
 * 2) 페이지가 배열을 표 + 검토 칸 묶음 부품(AdminOperatorsTemplate — 파일 7)에 넘겨줍니다.
 * 3) 표 부품이 배열을 한 줄씩 꺼내(.map) 표의 줄로 그리고, [검토]로 고른 신청은 오른쪽 검토 칸에 보입니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminOperatorApplication 타입 (src/features/admin/types/admin-operator-application.ts — 파일 1)
 * - 이 데이터를 쓰는 곳: 운영자 및 사찰 관리 페이지 → 신청 표, 입점 신청 검토 칸
 * - 본보기로 삼은 코드: src/features/admin/data/admin-members.ts (임시 회원 데이터)
 * - 이름 규칙: 팀 admin README 규칙 2 → data/admin-화면이름.ts
 *
 * [Server/Client Component]
 * - 해당 없음. 화면을 그리는 부품이 아니라 값만 담긴 파일입니다.
 *   지금은 서버 부품인 page.tsx 에서 가져다 쓰고, 화면 부품에는 props(넘겨주는 값)로 전달됩니다.
 * ─────────────────────────────────────────────────────────────
 */

// AdminOperatorApplication 이라는 "모양(타입)"만 가져옵니다. (실제 코드는 아니라서 import type 을 씁니다)
import type { AdminOperatorApplication } from "@/features/admin/types/admin-operator-application";

// adminOperatorApplications: 입점 신청 여러 건을 담은 배열(목록)
// : AdminOperatorApplication[] → "AdminOperatorApplication 모양의 것들이 여러 개 들어 있는 목록"이라는 뜻입니다. ([] = 목록)
// 각 신청의 값이 틀(모양)과 다르면(예: status 에 "대기" 처럼 한글을 넣으면) TypeScript가 빨간 줄로 알려 줍니다.
export const adminOperatorApplications: AdminOperatorApplication[] = [
  // ① 대기 + 조회 실패 + 사업자등록번호 — 가장 흔한 "API 장애로 직접 심사해야 하는 신청"
  {
    // 신청 구분 값 (DDL uuid 자리, 임시 글자)
    id: "app-001",
    // 신청인 아이디 (DDL operatorAccounts.loginId 자리, 지어낸 예시)
    operatorLoginId: "templeop01",
    // 사업자등록번호로 신청
    registrationType: "BUSINESS",
    // 가짜 등록번호 (Figma 예시 "000-00-00000" 모양)
    registrationNumber: "000-00-00001",
    // 사업자명 (검토 칸 맨 위 큰 글자)
    businessName: "예시사찰 하나",
    // 대표자명 (지어낸 이름)
    representativeName: "강은결",
    // 개업일자 (화면 글자 그대로, 임시)
    openingDate: "2018.03.12",
    // 외부 API 장애로 자동 확인 실패 → 표 배지 "조회 실패"
    apiFailureType: "API_ERROR",
    // 증명서 파일 이름 (DDL media.originalFileName 자리, 지어낸 예시)
    certificateFileName: "사업자등록증_예시사찰하나.pdf",
    // 아직 처리 안 함 → "대기" 배지. 그래서 검토자·검토일·반려 사유 칸은 넣지 않음
    status: "PENDING",
    // 신청일
    createdAt: "2026.11.26",
  },
  // ② 대기 + 고유번호 미지원 + 고유번호 — 종교 단체라 API가 확인을 못 하는 신청
  {
    // 신청 구분 값 (DDL uuid 자리, 임시 글자)
    id: "app-002",
    // 신청인 아이디 (DDL operatorAccounts.loginId 자리, 지어낸 예시) → 표 "신청인" 칸
    operatorLoginId: "templeop02",
    // 고유번호(사업자가 아닌 단체)로 신청
    registrationType: "UNIQUE_NUMBER",
    // 가짜 등록번호 → 표 "등록번호" 칸
    registrationNumber: "000-80-00002",
    // 사업자명(단체명) → 검토 칸 맨 위 큰 글자
    businessName: "예시사찰 둘",
    // 대표자명 (지어낸 이름) → 검토 칸 신청 정보
    representativeName: "문하람",
    // 개업일자 (화면 글자 그대로, 임시) → 검토 칸 신청 정보
    openingDate: "2009.07.01",
    // 고유번호는 API가 지원하지 않음 → 배지 "고유번호 미지원" (DDL 설명과 맞춤)
    apiFailureType: "UNSUPPORTED",
    // 증명서 파일 이름 (DDL media.originalFileName 자리, 지어낸 예시) → 검토 칸 "증명서 파일명 [열기]"
    certificateFileName: "고유번호증_예시사찰둘.pdf",
    // 아직 처리 안 함 → "대기" 배지 (그래서 검토자·검토일·반려 사유 칸 없음)
    status: "PENDING",
    // 신청일 → 표 "신청일" 칸
    createdAt: "2026.11.25",
  },
  // ③ 대기 + 조회 실패 + 증명서 없음 — 증명서 칸이 비어 있을 때 화면이 깨지지 않는지 확인용
  {
    // 신청 구분 값 (DDL uuid 자리, 임시 글자)
    id: "app-003",
    // 신청인 아이디 (DDL operatorAccounts.loginId 자리, 지어낸 예시) → 표 "신청인" 칸
    operatorLoginId: "templeop03",
    // 사업자등록번호로 신청
    registrationType: "BUSINESS",
    // 가짜 등록번호 → 표 "등록번호" 칸
    registrationNumber: "000-00-00003",
    // 사업자명(단체명) → 검토 칸 맨 위 큰 글자
    businessName: "예시사찰 셋",
    // 대표자명 (지어낸 이름) → 검토 칸 신청 정보
    representativeName: "오세린",
    // 개업일자 (화면 글자 그대로, 임시) → 검토 칸 신청 정보
    openingDate: "2021.11.30",
    // 외부 API 장애로 자동 확인 실패 → 표 배지 "조회 실패"
    apiFailureType: "API_ERROR",
    // certificateFileName 을 일부러 넣지 않음 (DDL certificateMediaUuid 는 NULL 가능)
    status: "PENDING",
    // 신청일 → 표 "신청일" 칸
    createdAt: "2026.11.24",
  },
  // ④ 승인 + 조회 실패 — 처리가 끝난 신청이라 검토자·검토일이 있음
  {
    // 신청 구분 값 (DDL uuid 자리, 임시 글자)
    id: "app-004",
    // 신청인 아이디 (DDL operatorAccounts.loginId 자리, 지어낸 예시) → 표 "신청인" 칸
    operatorLoginId: "templeop04",
    // 사업자등록번호로 신청
    registrationType: "BUSINESS",
    // 가짜 등록번호 → 표 "등록번호" 칸
    registrationNumber: "000-00-00004",
    // 사업자명(단체명) → 검토 칸 맨 위 큰 글자
    businessName: "예시사찰 넷",
    // 대표자명 (지어낸 이름) → 검토 칸 신청 정보
    representativeName: "임도윤",
    // 개업일자 (화면 글자 그대로, 임시) → 검토 칸 신청 정보
    openingDate: "2015.05.20",
    // 외부 API 장애로 자동 확인 실패 → 표 배지 "조회 실패"
    apiFailureType: "API_ERROR",
    // 증명서 파일 이름 (DDL media.originalFileName 자리, 지어낸 예시) → 검토 칸 "증명서 파일명 [열기]"
    certificateFileName: "사업자등록증_예시사찰넷.pdf",
    // 관리자가 승인함 → "승인" 배지
    status: "APPROVED",
    // 검토한 관리자 이름 (DDL admins.name 자리, 지어낸 예시)
    reviewerName: "관리자 예시",
    // 승인한 날짜
    reviewedAt: "2026.11.22",
    // 신청일 → 표 "신청일" 칸
    createdAt: "2026.11.20",
  },
  // ⑤ 승인 + 고유번호 미지원 — 고유번호 신청이 승인된 경우
  {
    // 신청 구분 값 (DDL uuid 자리, 임시 글자)
    id: "app-005",
    // 신청인 아이디 (DDL operatorAccounts.loginId 자리, 지어낸 예시) → 표 "신청인" 칸
    operatorLoginId: "templeop05",
    // 고유번호(사업자가 아닌 단체)로 신청
    registrationType: "UNIQUE_NUMBER",
    // 가짜 등록번호 → 표 "등록번호" 칸
    registrationNumber: "000-80-00005",
    // 사업자명(단체명) → 검토 칸 맨 위 큰 글자
    businessName: "예시사찰 다섯",
    // 대표자명 (지어낸 이름) → 검토 칸 신청 정보
    representativeName: "백서진",
    // 개업일자 (화면 글자 그대로, 임시) → 검토 칸 신청 정보
    openingDate: "2003.02.14",
    // 고유번호는 API가 지원하지 않음 → 표 배지 "고유번호 미지원"
    apiFailureType: "UNSUPPORTED",
    // 증명서 파일 이름 (DDL media.originalFileName 자리, 지어낸 예시) → 검토 칸 "증명서 파일명 [열기]"
    certificateFileName: "고유번호증_예시사찰다섯.pdf",
    // 관리자가 승인함 → "승인" 배지
    status: "APPROVED",
    // 검토한 관리자 이름 (DDL admins.name 자리, 지어낸 예시) → 검토 칸 "검토자"
    reviewerName: "관리자 예시",
    // 승인·반려한 날짜 → 검토 칸 "검토일"
    reviewedAt: "2026.11.21",
    // 신청일 → 표 "신청일" 칸
    createdAt: "2026.11.19",
  },
  // ⑥ 반려 + 조회 실패 — 반려 사유가 함께 보여야 하는 경우 (DDL: 반려일 때 사유 필수)
  {
    // 신청 구분 값 (DDL uuid 자리, 임시 글자)
    id: "app-006",
    // 신청인 아이디 (DDL operatorAccounts.loginId 자리, 지어낸 예시) → 표 "신청인" 칸
    operatorLoginId: "templeop06",
    // 사업자등록번호로 신청
    registrationType: "BUSINESS",
    // 가짜 등록번호 → 표 "등록번호" 칸
    registrationNumber: "000-00-00006",
    // 사업자명(단체명) → 검토 칸 맨 위 큰 글자
    businessName: "예시사찰 여섯",
    // 대표자명 (지어낸 이름) → 검토 칸 신청 정보
    representativeName: "주예린",
    // 개업일자 (화면 글자 그대로, 임시) → 검토 칸 신청 정보
    openingDate: "2022.08.08",
    // 외부 API 장애로 자동 확인 실패 → 표 배지 "조회 실패"
    apiFailureType: "API_ERROR",
    // 증명서 파일 이름 (DDL media.originalFileName 자리, 지어낸 예시) → 검토 칸 "증명서 파일명 [열기]"
    certificateFileName: "사업자등록증_예시사찰여섯.jpg",
    // 관리자가 반려함 → "반려" 배지
    status: "REJECTED",
    // 검토한 관리자 이름 (DDL admins.name 자리, 지어낸 예시) → 검토 칸 "검토자"
    reviewerName: "관리자 예시",
    // 승인·반려한 날짜 → 검토 칸 "검토일"
    reviewedAt: "2026.11.20",
    // 반려 사유 (검토 칸의 "반려 사유"에 보임, 지어낸 예시 문장)
    rejectReason:
      "증명서의 사업자명이 신청 정보와 달라 확인이 어렵습니다. 최신 증명서로 다시 신청해 주세요.",
    // 신청일 → 표 "신청일" 칸
    createdAt: "2026.11.18",
  },
];
