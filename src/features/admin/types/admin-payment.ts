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
 * [⚠️ 거래 상태는 임시 값입니다] — 발표 때 꼭 짚을 점
 * - DDL paymentTransactions.status 는 VARCHAR(20) "nirvana 내부 거래 상태" 로, **값 목록이 정해져 있지 않습니다.**
 * - Figma 메모도 "거래 상태 값 목록은 DB에 정의가 없어 팀 확정 필요 (현재 임시값)" 입니다.
 * - 그래서 Figma 배지 글자(결제 완료·입금 대기·환불 완료·결제 실패·중복 환불)에 맞춰 **임시 영어 코드**를 지었습니다.
 *   팀이 값을 정하면 아래 AdminPaymentStatus 와 이름표만 고치면 됩니다.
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
 * 거래 상태. ⚠️ 임시 값 (DDL 에 값 목록 없음, 팀 확정 필요 — 위 설명 참고)
 * - PAID: 결제 완료 / AWAITING_DEPOSIT: 입금 대기(가상계좌) / REFUNDED: 환불 완료
 * - FAILED: 결제 실패 / DUPLICATE_REFUNDED: 중복 환불 (같은 예약에 결제가 두 번 되어 하나를 자동 환불)
 */
export type AdminPaymentStatus =
  "PAID" | "AWAITING_DEPOSIT" | "REFUNDED" | "FAILED" | "DUPLICATE_REFUNDED";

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
  /** 거래 상태. 표 7번째 칸 배지. DDL: status (⚠️ 값 목록 없음 → 임시) */
  status: AdminPaymentStatus;
  /** 승인 일시. "2026.11.28 14:03" 처럼 화면 글자 그대로 (임시). 실패·입금 대기면 없음. DDL: approvedAt */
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

/** 거래 상태 → 화면 글자 (Figma 배지 글자 그대로, 코드는 임시) */
export const adminPaymentStatusLabels: Record<AdminPaymentStatus, string> = {
  // 결제가 끝남 → 테두리
  PAID: "결제 완료",
  // 가상계좌 입금을 기다림 → 테두리
  AWAITING_DEPOSIT: "입금 대기",
  // 환불이 끝남 → 테두리
  REFUNDED: "환불 완료",
  // 결제가 실패함 → 진하게 (눈여겨볼 거래)
  FAILED: "결제 실패",
  // 중복 결제를 자동 환불함 → 진하게
  DUPLICATE_REFUNDED: "중복 환불",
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
