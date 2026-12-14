/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-operator-application.ts
 * 화면: 관리자 운영자 및 사찰 관리 (/operators) → [운영자 신청] 탭에서 쓰는 "입점 신청 한 건"의 데이터 모양
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 사찰 운영자가 낸 "입점(사찰 등록) 신청" 한 건이 어떤 정보를 갖는지 "모양(타입)"만 정해 두는 파일입니다. (붕어빵 틀)
 * - 화면 코드는 없습니다. 실제 값은 data/admin-operator-applications.ts(임시 데이터)에 넣습니다.
 * - 화면에 보일 한글 글자(예: PENDING → "대기")를 정한 "이름표 목록"도 함께 둡니다.
 *   (값은 영어 코드로 저장하고, 화면에 보일 때만 한글로 바꿔 주는 방식 → 나중에 API가 생겨도 그대로 연결하기 쉬움)
 * - TypeScript가 이 모양을 보고, 칸 이름을 틀리거나 빠뜨리면 미리 빨간 줄로 알려 줍니다.
 *
 * [이 화면에 나오는 신청은 어떤 신청인가] (DDL 설명 기준)
 * - 운영자가 가입할 때 사업자 정보를 외부 API로 자동 확인합니다.
 * - 자동 확인에 "성공"하면 바로 가입되고, 이 목록에는 오지 않습니다. (DDL businessVerifications 표)
 * - 자동 확인을 "할 수 없었던" 신청만 이 목록에 들어와서, 관리자가 증명서를 보고 직접 승인·반려합니다.
 *   (DDL businessApprovalRequests 표 = "API 검증에 실패한 건만 들어오는 수동 승인 신청")
 *
 * [값의 출처 — 기준: DDL로 데이터, Figma로 배치]
 * - 칸 이름과 값: DDL 후보 파일 nirvana_all.sql (2026-11-23 기준)의 businessApprovalRequests 표
 *   (위치: C:\Users\G14\Downloads\NirVaNa 너바나 프로젝트\nirvana_all.sql)
 * - 화면 글자(한글 이름표): Figma "4. 운영자 및 사찰 관리" 그림의 글자 (refs\4. 운영자 및 사찰 관리.png)
 * - ⚠️ 이 DDL 파일이 팀 공식 최신본인지는 아직 확인 필요입니다. (팀 GitHub 저장소에 DDL 파일이 없음)
 * - ⚠️ Figma와 DDL이 다른 점 (Issue #20 에 팀 확인 요청 예정):
 *     1) Figma "API 확인 결과"는 4가지(확인 중·확인 완료·정보 불일치·조회 실패),
 *        DDL은 2가지(API_ERROR·UNSUPPORTED) + "정보 불일치는 수동 심사 대상 아님 (AUTH-61)" → DDL을 따름
 *     2) Figma 신청 정보의 "주소·연락처"는 DDL에 없음 → 만들지 않음
 *     3) Figma 메모 "처리한 관리자·처리일·반려 사유를 저장할 DB 칸 없음"
 *        → DDL에는 reviewerUuid·reviewedAt·rejectReason 칸이 있음 → DDL을 따름
 * - 날짜는 DDL에서 DATE/DATETIME 이지만, 지금은 화면에 보일 글자 그대로("2026.11.20") 둡니다. (임시, 회원 관리와 같은 방식)
 *
 * [작동 순서]
 * 1) 이 파일이 "신청 한 건의 모양"과 "한글 이름표 목록"을 내보냅니다. (export)
 * 2) data/admin-operator-applications.ts 가 이 모양대로 임시 신청 여러 건을 만듭니다.
 * 3) 표·검토 칸 부품이 신청을 받아서, 영어 코드 값을 이름표 목록으로 한글로 바꿔 화면에 그립니다.
 *
 * [연결점]
 * - 이 모양을 쓸 곳 (Issue #20 에서 차례로 만들 파일):
 *     src/features/admin/data/admin-operator-applications.ts (임시 데이터) — 파일 2
 *     src/features/admin/components/molecules/AdminOperatorApplicationSearchBar.tsx (검색줄의 ▼ 선택지) — 파일 4
 *     src/features/admin/components/organisms/AdminOperatorApplicationTable.tsx (신청 표) — 파일 5
 *     src/features/admin/components/organisms/AdminOperatorApplicationReviewPanel.tsx (입점 신청 검토 칸) — 파일 6
 *     src/features/admin/components/templates/AdminOperatorsTemplate.tsx (표 + 검토 칸 묶음) — 파일 7
 * - 본보기로 삼은 코드: src/features/admin/types/admin-member.ts (type + 줄마다 설명 방식)
 * - 이름 규칙: 팀 admin README 규칙 2 → types/admin-화면이름.ts
 *
 * [Server/Client Component]
 * - 해당 없음. 화면을 그리는 부품이 아니라 "모양"과 "글자 목록"만 있는 파일이라
 *   서버 부품, 브라우저 부품 어느 쪽에서든 가져다 쓸 수 있습니다.
 * ─────────────────────────────────────────────────────────────
 */

/**
 * 관리자 승인 상태. DDL businessApprovalRequests.status 의 값 3가지
 * - PENDING: 대기 (아직 관리자가 처리하지 않음, DDL 기본값)
 * - APPROVED: 승인
 * - REJECTED: 반려 (DDL 설명: 반려일 때는 반려 사유가 꼭 있어야 함)
 */
// | 는 "또는"이라는 뜻입니다. 이 3가지 말고 다른 글자를 넣으면 TypeScript가 오류로 알려 줍니다.
export type AdminApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

/**
 * 자동 확인(API)을 할 수 없었던 이유. DDL businessApprovalRequests.apiFailureType 의 값 2가지
 * - API_ERROR: 외부 사업자 확인 API 장애 (Figma 배지 "조회 실패"와 같은 뜻으로 봄)
 * - UNSUPPORTED: 고유번호(종교 단체 등)라서 API가 확인을 지원하지 않음
 * Figma 의 "확인 중·확인 완료·정보 불일치"는 이 목록에 들어오지 않는 경우라서 넣지 않았습니다. (위 설명 참고, 팀 확인 필요)
 */
export type AdminApiFailureType = "API_ERROR" | "UNSUPPORTED";

/**
 * 등록번호 종류. DDL businessApprovalRequests.registrationType 의 값 2가지
 * - BUSINESS: 사업자등록번호
 * - UNIQUE_NUMBER: 고유번호 (사업자가 아닌 단체에 주는 번호)
 */
export type AdminRegistrationType = "BUSINESS" | "UNIQUE_NUMBER";

/** 입점 신청 한 건 (표의 한 줄 + 오른쪽 검토 칸에 보일 정보) */
// export: 다른 파일에서 import 해서 쓸 수 있게 내보냅니다.
// type 이름 = { 칸이름: 값의 종류; ... } 모양으로 정합니다.
// 칸 이름은 DDL 칸 이름을 그대로 따랐고, DDL에 다른 표를 거쳐야 하는 값은 이름 옆에 적었습니다.
// ★ 변경 (#115): 검토 칸 증빙 서류 한 장. 파일 정보 조회에 실패하면 이름 · 형식 · 크기가 null
export type AdminApplicationDocument = {
  mediaUuid: string;
  fileName: string | null;
  mimeType: string | null;
  fileSize: number | null;
};

export type AdminOperatorApplication = {
  /**
   * 신청을 서로 구분하는 값. 표의 key 와 "지금 고른 신청" 기억에 씁니다.
   * DDL: businessApprovalRequests.uuid (원래 BINARY(16) 이지만, 화면에서는 글자로 다룸. 임시)
   */
  id: string;
  /**
   * 신청인 아이디. 표 1번째 칸 "신청인", 검토 칸 "신청인 ID"
   * DDL: 이 표에는 operatorUuid(운영자 번호)만 있고, 아이디 글자는 다른 표 operatorAccounts.loginId 에 있습니다.
   * → 나중에 API가 두 표를 이어서 보내 줘야 하는 값입니다. (확인 필요)
   */
  operatorLoginId: string;
  /** 등록번호 종류 (사업자등록번호 / 고유번호). DDL: registrationType */
  registrationType: AdminRegistrationType;
  /** 등록번호. 표 2번째 칸 "등록번호". 예: "123-45-67890". DDL: registrationNumber (VARCHAR 20) */
  registrationNumber: string;
  /** 사업자명 또는 단체명. 검토 칸 맨 위 큰 글자 (Figma "신청 사찰명" 자리). DDL: businessName */
  businessName: string;
  /** 대표자명. 검토 칸 신청 정보. DDL: representativeName */
  representativeName: string;
  /** 개업일자. 검토 칸 신청 정보. "2020.03.15" 처럼 화면에 보일 글자 그대로 (임시). DDL: openingDate (DATE) */
  openingDate: string;
  /** 자동 확인을 할 수 없었던 이유. 표 4번째 칸 "API 확인 결과" 배지. DDL: apiFailureType */
  // ★ 변경 (2026-12-11, #96): 서버 응답에 이 칸이 없으면 "NOT_PROVIDED"(확인 결과 미제공)
  apiFailureType: AdminApiFailureType | "NOT_PROVIDED";
  /** ★ 변경 (#96): 심사 접수 시 저장된 증명서의 Media UUID (Swagger certificateMediaUuid). 제출되지 않았으면 생략됩니다. */
  certificateMediaUuid?: string;
  /** ★ 변경 (#115): 증빙 서류 Media UUID 목록 (Swagger fileUuids, 1~5장). 옛 신청은 certificateMediaUuid 하나만 들어 있음 */
  fileUuids?: string[];
  /** ★ 변경 (#115): 검토 칸 서류 목록. 고른 신청만 page.tsx 가 파일 정보 API 로 채움 (임시 데이터는 없음) */
  documents?: AdminApplicationDocument[];
  /**
   * 증명서 파일 이름. 검토 칸 "증명서 파일명 [열기]"
   * DDL: 이 표에는 certificateMediaUuid(파일 번호)만 있고, 파일 이름은 다른 표 media.originalFileName 에 있습니다.
   * DDL에서 NULL 가능(없을 수도 있음) → 이름 뒤에 ? 를 붙여 "있을 수도, 없을 수도 있는 칸"으로 정했습니다.
   */
  certificateFileName?: string;
  /** 관리자 승인 상태. 표 5번째 칸 "관리자 승인" 배지. DDL: status */
  status: AdminApprovalStatus;
  /**
   * 검토한 관리자 이름. 검토 칸 "검토자 · 검토일 (처리 후 표시)"
   * DDL: 이 표에는 reviewerUuid(관리자 번호)만 있고, 이름은 다른 표 admins.name 에 있습니다.
   * 승인·반려 전(대기)에는 없으므로 ? (있을 수도, 없을 수도)
   */
  reviewerName?: string;
  /** 승인·반려한 날짜. "2026.11.25" 처럼 화면 글자 그대로 (임시). 대기일 때는 없음. DDL: reviewedAt (DATETIME) */
  reviewedAt?: string;
  /** 반려 사유. 반려(REJECTED)일 때만 있음 (DDL 설명: 반려일 때 필수). DDL: rejectReason (VARCHAR 500) */
  rejectReason?: string;
  /** 신청일. 표 3번째 칸 "신청일". 화면 글자 그대로 (임시). DDL: createdAt ("신청 일시") */
  createdAt: string;
};

/**
 * 승인 상태 → 화면 글자 (Figma 배지 글자: 대기 / 승인 / 반려)
 * Record<A, B> = "A의 값 하나하나마다 B 하나씩 짝지은 목록" 이라는 뜻입니다.
 * 3가지 상태 중 하나라도 글자를 빠뜨리면 TypeScript가 오류로 알려 줘서, 화면에 빈 배지가 생기는 실수를 막아 줍니다.
 */
// ★ 변경: 아래 짝마다 "무엇을·왜" 주석을 달았습니다. (규칙 8-2 줄마다 주석)
export const adminApprovalStatusLabels: Record<AdminApprovalStatus, string> = {
  // 아직 아무 관리자도 처리하지 않은 신청 → 표·검토 칸에 "대기" 배지
  PENDING: "대기",
  // 관리자가 승인한 신청 → "승인" 배지 (운영자 계정이 사용 가능해짐, 실제 처리는 백엔드)
  APPROVED: "승인",
  // 관리자가 반려한 신청 → "반려" 배지 (반려 사유가 함께 보여야 함)
  REJECTED: "반려",
};

/**
 * API 확인을 못 한 이유 → 화면 글자 (표의 "API 확인 결과" 배지)
 * - "조회 실패": Figma 배지 글자 그대로
 * - "고유번호 미지원": Figma에 없는 값이라 DDL 설명("고유번호 미지원")을 그대로 씀 (팀 확인 필요)
 */
// ★ 변경: 아래 짝마다 "무엇을·왜" 주석을 달았습니다. (규칙 8-2 줄마다 주석)
export const adminApiFailureTypeLabels: Record<AdminOperatorApplication["apiFailureType"], string> =
  {
    // ★ 변경 (2026-12-11, #96): 서버가 확인 결과를 주지 않음 (Swagger 에 apiFailureType 칸 없음) → 검색 선택지에도 자동으로 들어감
    NOT_PROVIDED: "확인 결과 미제공",
    // 외부 확인 API가 고장·응답 없음 → Figma 배지 글자 "조회 실패" 를 그대로 씀
    API_ERROR: "조회 실패",
    // 고유번호(단체)는 API가 확인을 지원하지 않음 → Figma에 없는 값이라 DDL 설명 글자를 씀 (팀 확인 필요)
    UNSUPPORTED: "고유번호 미지원",
  };

/** 등록번호 종류 → 화면 글자 (DDL 설명 "사업자등록번호 / 고유번호 구분" 그대로) */
// ★ 변경: 아래 짝마다 "무엇을·왜" 주석을 달았습니다. (규칙 8-2 줄마다 주석)
export const adminRegistrationTypeLabels: Record<AdminRegistrationType, string> = {
  // 일반 사업자 → 검토 칸에서 등록번호 앞에 "사업자등록번호" 라고 종류를 보여 줌
  BUSINESS: "사업자등록번호",
  // 사업자가 아닌 단체(예: 종교 단체) → "고유번호" 라고 보여 줌
  UNIQUE_NUMBER: "고유번호",
};
