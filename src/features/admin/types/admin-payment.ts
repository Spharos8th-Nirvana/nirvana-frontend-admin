/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/types/admin-payment.ts
 * 화면: 관리자 결제·환불 (/payments) 에서 쓰는 "거래 한 건"의 데이터 모양
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 결제 또는 환불 "거래 한 건"이 관리자 목록·거래 상세에서 어떤 정보를 갖는지 "모양(타입)"만 정해 두는 파일입니다. (붕어빵 틀)
 * - 화면 코드는 없습니다. 실제 값은 data/admin-payments.ts(임시 데이터)에 넣습니다.
 * - 화면 글자를 정한 "이름표 목록"도 함께 둡니다. (DDL 영어 코드 → 한글)
 *
 * [값의 출처 — 기준: DDL로 데이터, Figma로 배치 (03_AI_RULES.md 8-7)]
 * - DDL 후보 nirvana_all.sql (2026-11-23)의 예약·결제 서비스 표:
 *     paymentTransactions (거래: 결제 또는 환불), virtualAccounts (가상계좌), refundDetails (환불 상세)
 * - 화면 글자: Figma "7. 결제·환불" 그림의 글자 (refs\7. 결제 환불.png)
 *
 * [거래 상태] ★ 변경 (2026-12-10 — 관리자 API 연결 ④-1, 사용자 결정 「④ A안」)
 * - 예전: DDL 에 값 목록이 없어 Figma 배지 글자(결제 완료 · 입금 대기 · 환불 완료 · 결제 실패 · 중복 환불)에 맞춘 임시 코드 5개
 * - 지금: Swagger(booking-payment-service) 관리자 거래 목록 GET /api/v1/admin/payments 의 status 값 **11개를 그대로** 씁니다.
 *   (팀 규칙 8-7 "DDL 로 데이터" — 서버 값을 화면 값으로 묶지 않음. 한글 이름표만 붙임)
 *   거래 유형(결제 / 환불)은 따로 오므로, "결제 완료" = 유형 결제 + 상태 SUCCEEDED 입니다.
 * - "중복 환불" 은 상태가 아니라 환불 종류(AdminRefundType DUPLICATE)입니다.
 *
 * [작동 순서]
 * 1) 이 파일이 값 종류(거래 유형·수단·상태·환불 유형), 거래 한 건의 모양, 이름표 목록을 내보냅니다.
 * 2) data/admin-payments.ts 가 이 모양대로 임시 거래를 만듭니다.
 * 3) 요약 카드·검색줄·표·거래 상세 칸이 코드 값을 이름표로 한글로 바꿔 그립니다.
 *
 * [연결점]
 * - 이 모양을 쓸 곳: data/admin-payments.ts, organisms/AdminPaymentSummaryCards.tsx, molecules/AdminPaymentSearchBar.tsx,
 *   organisms/AdminPaymentTable.tsx, organisms/AdminPaymentDetailPanel.tsx, templates/AdminPaymentsTemplate.tsx
 * - 본보기: types/admin-operator-application.ts (#20 — 표 + 오른쪽 상세 칸 구조가 같음)
 *
 * [Server/Client Component]
 * - 해당 없음. "모양"과 "글자 목록"만 있는 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

/** 거래 유형. DDL paymentTransactions.transactionType 2가지 — PAYMENT: 결제 / REFUND: 환불 */
// | 는 "또는". 이 값들 말고 다른 글자를 넣으면 TypeScript가 오류로 알려 줍니다.
export type AdminTransactionType = "PAYMENT" | "REFUND";

/** 결제 수단. DDL paymentTransactions.method 2가지 — CARD: 카드 / VIRTUAL_ACCOUNT: 가상계좌 */
export type AdminPaymentMethod = "CARD" | "VIRTUAL_ACCOUNT";

/**
 * 거래 상태. ★ 변경 (④-1, A안): Swagger 관리자 거래 목록 status 11개 그대로 (예전 임시 코드 5개는 뺌)
 * - 결제 쪽: READY 준비 · APPROVING 승인 중 · WAITING_DEPOSIT 입금 대기(가상계좌) · SUCCEEDED 완료 · FAILED 실패 · CANCELED 취소됨 · EXPIRED 기한 만료
 * - 환불 쪽: REQUESTED 요청됨 · WAITING_ACCOUNT 계좌 입력 대기 · PROCESSING 처리 중 · SUCCEEDED 완료 · FAILED 실패
 * - UNKNOWN 확인 필요 (PG 결과를 아직 확정하지 못한 거래)
 */
export type AdminPaymentStatus =
  | "READY"
  | "APPROVING"
  | "WAITING_DEPOSIT"
  | "UNKNOWN"
  | "SUCCEEDED"
  | "FAILED"
  | "CANCELED"
  | "EXPIRED"
  | "REQUESTED"
  | "WAITING_ACCOUNT"
  | "PROCESSING";

/**
 * 환불 유형. DDL refundDetails.type 4가지
 * - USER_CANCEL: 사용자 취소 / OPERATOR_CANCEL: 운영자 취소 / SYSTEM_CANCEL: 자동 취소(기한 만료 등) / DUPLICATE: 중복 결제 환불
 * Figma 글자는 "취소 / 거절 / 중복" 3가지라 DDL(4가지)과 다릅니다 → DDL 을 따르고 팀 확인 필요
 */
export type AdminRefundType = "USER_CANCEL" | "OPERATOR_CANCEL" | "SYSTEM_CANCEL" | "DUPLICATE";

/** 계좌 정보 (환불 계좌 또는 가상계좌). 계좌번호는 민감 정보라 **일부를 가린 글자**로만 둡니다 (Figma 메모) */
export type AdminBankAccount = {
  /** 은행 이름. DDL 은 bankCode(은행 코드) → 화면용 이름은 임시 */
  bankName: string;
  /** 일부 가린 계좌번호. 예: "123-****-**56" (DDL accountNumber 를 그대로 보여 주지 않음) */
  maskedAccountNumber: string;
  /** 예금주. DDL: virtualAccounts.depositorName / refundDetails.holderName */
  holderName: string;
};

/** 거래 한 건 (결제·환불 내역 표의 한 줄 + 오른쪽 거래 상세) */
export type AdminPayment = {
  /** 거래를 서로 구분하는 값. 표 key 와 "지금 고른 거래" 기억에 씀. DDL: paymentTransactions.uuid (임시 글자) */
  id: string;
  /**
   * 결제 번호. 표 1번째 칸. Figma 예시 "P-0000" 모양
   * ⚠️ DDL 에는 화면용 결제 번호 칸이 없습니다 (uuid, portonePaymentId 만 있음) → 임시 값, 팀 확인 필요
   * ★ 변경 (④-1): 서버 목록이면 orderId(주문 번호)를 넣습니다. 표 칸 이름도 "주문 번호"
   */
  paymentNumber: string;
  /** 예약 번호. 표 2번째 칸. DDL: bookingUuid → bookings.bookingNumber (다른 표 값, 확인 필요) */
  bookingNumber: string;
  /** 거래 유형 (결제 / 환불). 표 3번째 칸 배지. DDL: transactionType */
  transactionType: AdminTransactionType;
  /** 금액(원). 표 4번째 칸. DDL: amount (양수로 저장) */
  amount: number;
  /** 결제 수단 (카드 / 가상계좌). 표 5번째 칸. DDL: method */
  method: AdminPaymentMethod;
  /** PG사 이름. 표 6번째 칸. DDL: pgProvider (VARCHAR 30, 임시 값) */
  pgProvider: string;
  /** 거래 상태. 표 7번째 칸 배지. DDL: status — ★ 변경 (④-1): Swagger 값 11개 */
  status: AdminPaymentStatus;
  /** ★ 변경 (④-1): 거래 시각 "2026.12.10 14:40" (한국 시간). 서버 목록 createdAt. 임시 데이터에는 없음 */
  createdAt?: string;
  /** 승인 일시. "2026.11.28 14:03" 처럼 화면 글자 그대로 (임시). 실패·입금 대기면 없음. DDL: approvedAt (서버 목록에는 없음) */
  approvedAt?: string;
  /** 실패·취소 사유 (결제 API 오류 코드). 결제 실패일 때만. DDL: failureCode (포트원 오류 코드) */
  failureCode?: string;
  /** 환불 유형. 환불 거래일 때만. DDL: refundDetails.type */
  refundType?: AdminRefundType;
  /** 환불 계좌 (가상계좌 결제를 환불할 때만). DDL: refundDetails.bankCode·accountNumber·holderName */
  refundAccount?: AdminBankAccount;
  /** 가상계좌 정보 (입금 대기일 때). DDL: virtualAccounts.bankCode·accountNumber·depositorName */
  virtualAccount?: AdminBankAccount;
  /** 입금 기한. 입금 대기일 때만. DDL: virtualAccounts.dueDate (= 예약 결제 만료 시각) */
  depositDueAt?: string;
};

/** 거래 유형 → 화면 글자 (Figma 배지 "결제", "환불") */
export const adminTransactionTypeLabels: Record<AdminTransactionType, string> = {
  // 결제 → 테두리 배지
  PAYMENT: "결제",
  // 환불 → 진한 배지 (Figma)
  REFUND: "환불",
};

/** 결제 수단 → 화면 글자 (Figma "카드", "가상계좌") */
export const adminPaymentMethodLabels: Record<AdminPaymentMethod, string> = {
  // 카드 결제
  CARD: "카드",
  // 가상계좌 입금
  VIRTUAL_ACCOUNT: "가상계좌",
};

/**
 * 거래 상태 → 화면 글자. ★ 변경 (④-1, A안): 서버 값 11개마다 한글 이름표
 * 거래 유형(결제 / 환불) 배지가 옆에 따로 있어서 "완료" · "실패" 처럼 짧게 씁니다.
 * 검색줄 "거래 상태" 선택지도 이 목록 순서대로 나옵니다.
 */
export const adminPaymentStatusLabels: Record<AdminPaymentStatus, string> = {
  // 결제 · 환불이 끝남
  SUCCEEDED: "완료",
  // 가상계좌 입금을 기다림
  WAITING_DEPOSIT: "입금 대기",
  // 실패함 → 진하게 (눈여겨볼 거래)
  FAILED: "실패",
  // PG 결과를 아직 확정하지 못함 → 진하게 (눈여겨볼 거래)
  UNKNOWN: "확인 필요",
  // 결제 준비 (아직 승인 요청 전)
  READY: "준비",
  // 카드 승인 요청 중
  APPROVING: "승인 중",
  // 취소된 거래
  CANCELED: "취소됨",
  // 입금 · 결제 기한이 지남
  EXPIRED: "기한 만료",
  // 환불 요청이 접수됨
  REQUESTED: "요청됨",
  // 가상계좌 환불: 사용자가 환불 계좌를 넣기를 기다림
  WAITING_ACCOUNT: "계좌 입력 대기",
  // 환불 처리 중
  PROCESSING: "처리 중",
};

/** ★ 변경 (④-1): 눈여겨볼 거래 상태 (표에서 진한 배지 · 요약 카드 "실패 · 확인 필요") */
export const adminPaymentAlertStatuses: readonly AdminPaymentStatus[] = ["FAILED", "UNKNOWN"];

/**
 * ★ 변경 (2026-12-10 — 4-2, #86): 확인이 필요한 환불 한 건 (결제·환불 화면 아래 "확인이 필요한 환불" 표의 한 줄)
 * 서버 GET /api/v1/admin/payment-refunds 의 SummaryResponse — 상태를 안 보내면 FAILED · UNKNOWN 환불만 옴
 * (예약번호 · 주문 번호는 이 응답에 없어 UUID 앞 8자리로 보여 줌)
 */
export type AdminRefundIssue = {
  /** 환불 번호 (refundUuid). 재확인 · 재시도 주소에 씀 */
  id: string;
  /** 원래 결제 번호 (paymentUuid) */
  paymentUuid: string;
  /** 예약 번호 (bookingUuid) */
  bookingUuid: string;
  /** 환불 금액(원) */
  amount: number;
  /** 거래 상태 (보통 FAILED · UNKNOWN, 재확인 뒤 다른 값이 될 수 있음) */
  status: AdminPaymentStatus;
  /** 실패 코드 (PG 오류 코드). 없으면 없음 */
  failureCode?: string;
};

// ★ 변경 (2026-12-11, #106): 환불 한 건 상세 = 목록 줄 + 환불 유형 + 수정 시각(한국 시간 글자, 없으면 undefined)
export type AdminRefundDetail = AdminRefundIssue & {
  type: AdminRefundType;
  updatedAt?: string;
};

/** 환불 유형 → 화면 글자 (DDL 4가지. Figma 는 "취소 / 거절 / 중복" — 팀 확인 필요) */
export const adminRefundTypeLabels: Record<AdminRefundType, string> = {
  // 사용자가 예약을 취소해서 환불
  USER_CANCEL: "사용자 취소",
  // 사찰 운영자가 취소해서 환불 (Figma 의 "거절"에 가까운 경우로 봄, 확인 필요)
  OPERATOR_CANCEL: "운영자 취소",
  // 기한 만료 등으로 시스템이 자동 취소
  SYSTEM_CANCEL: "자동 취소",
  // 같은 예약에 결제가 두 번 되어 하나를 환불
  DUPLICATE: "중복",
};
