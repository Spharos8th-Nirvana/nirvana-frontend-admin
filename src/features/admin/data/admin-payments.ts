/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/data/admin-payments.ts
 * 화면: 관리자 결제·환불 (/payments) 의 요약 카드, 결제·환불 내역 표, 거래 상세 칸에 보여 줄 "임시" 거래 데이터
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - API 가 아직 없어서 쓰는 가짜 거래 8건입니다. 모양은 types/admin-payment.ts 의 AdminPayment 를 따릅니다.
 * - 계좌번호는 처음부터 일부를 가린 가짜 번호입니다. 은행·예금주·PG사 이름도 지어낸 예시입니다.
 * - 예약 번호는 #41 임시 예약(R-0001 ~ R-0010)과 같은 번호를 써서 화면끼리 이어지게 했습니다.
 *
 * [어떻게 섞었나] — 거래 상세 칸의 모든 경우를 보기 위해
 * - 거래 상태 (★ 변경 2026-12-10 ④-1 — 서버 값으로): 결제 SUCCEEDED 3 · WAITING_DEPOSIT 1 · 환불 SUCCEEDED 3(그중 중복 1) · 결제 FAILED 1
 * - 결제 수단: 카드 · 가상계좌
 * - 환불 유형: 사용자 취소 · 자동 취소 · 중복 (가상계좌 환불은 환불 계좌 있음)
 * - 실패 거래에는 오류 코드, 입금 대기에는 가상계좌·입금 기한
 * → 요약 카드: 결제 완료 3건 / 환불 완료 3건 / 입금 대기 1건 / 실패·확인 필요 1건
 * - ★ 변경 (④-1): 서버 목록을 못 받았을 때만 쓰는 대체 목록이 됐습니다 (결제·환불 page.tsx)
 *
 * [작동 순서]
 * 1) 페이지가 adminPayments 를 가져와 요약 카드와 묶음 부품(표 + 거래 상세)에 넘겨줍니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminPayment 타입 (types/admin-payment.ts)
 * - 이 데이터를 쓰는 곳: 결제·환불 페이지 → 요약 카드, 표, 거래 상세
 *
 * [Server/Client Component]
 * - 해당 없음. 값만 담긴 파일입니다.
 * ─────────────────────────────────────────────────────────────
 */

// AdminPayment 모양만 가져옵니다
import type { AdminPayment } from "@/features/admin/types/admin-payment";

// adminPayments: 거래 여러 건. 값이 틀과 다르면 TypeScript가 알려 줍니다.
export const adminPayments: AdminPayment[] = [
  // ① 카드 결제 완료 — 가장 흔한 거래
  {
    // 거래 구분 값 (DDL uuid 자리, 임시)
    id: "pay-008",
    // 결제 번호 (임시, Figma "P-0000" 모양)
    paymentNumber: "P-0008",
    // 이 거래가 속한 예약 (#41 임시 예약 번호)
    bookingNumber: "R-0009",
    // 결제 거래
    transactionType: "PAYMENT",
    // 금액(원)
    amount: 45000,
    // 카드
    method: "CARD",
    // PG사 (지어낸 이름)
    pgProvider: "PG사 A",
    // 결제 완료 (★ 변경 ④-1: 옛 임시 코드 PAID → 서버 값 SUCCEEDED)
    status: "SUCCEEDED",
    // 승인 일시
    approvedAt: "2026.11.28 14:03",
  },
  // ② 가상계좌 입금 대기 — 가상계좌 정보·입금 기한이 보여야 함
  {
    id: "pay-007",
    paymentNumber: "P-0007",
    bookingNumber: "R-0010",
    transactionType: "PAYMENT",
    amount: 180000,
    // 가상계좌
    method: "VIRTUAL_ACCOUNT",
    pgProvider: "PG사 A",
    // 입금 대기 → 승인 일시 없음 (★ 변경 ④-1: AWAITING_DEPOSIT → WAITING_DEPOSIT)
    status: "WAITING_DEPOSIT",
    // 가상계좌 (일부 가린 가짜 번호)
    virtualAccount: {
      bankName: "예시은행",
      maskedAccountNumber: "123-****-**78",
      holderName: "니르바나(예시)",
    },
    // 입금 기한 (예약 결제 만료 시각과 같음 — 신청 후 3시간)
    depositDueAt: "2026.11.30 17:30",
  },
  // ③ 카드 환불 완료 — 사용자 취소
  {
    id: "pay-006",
    paymentNumber: "P-0006",
    bookingNumber: "R-0007",
    // 환불 거래
    transactionType: "REFUND",
    amount: 30000,
    method: "CARD",
    pgProvider: "PG사 B",
    status: "SUCCEEDED",
    approvedAt: "2026.11.27 10:12",
    // 환불 유형: 사용자 취소
    refundType: "USER_CANCEL",
  },
  // ④ 카드 결제 실패 — 오류 코드가 보여야 함
  {
    id: "pay-005",
    paymentNumber: "P-0005",
    bookingNumber: "R-0005",
    transactionType: "PAYMENT",
    amount: 40000,
    method: "CARD",
    pgProvider: "PG사 B",
    // 결제 실패 → 진한 배지, 승인 일시 없음 (서버 값도 FAILED)
    status: "FAILED",
    // 결제 API 오류 코드 (지어낸 예시)
    failureCode: "CARD_LIMIT_EXCEEDED",
  },
  // ⑤ 가상계좌 중복 환불 — 환불 계좌가 보여야 함
  {
    id: "pay-004",
    paymentNumber: "P-0004",
    bookingNumber: "R-0004",
    transactionType: "REFUND",
    amount: 160000,
    method: "VIRTUAL_ACCOUNT",
    pgProvider: "PG사 A",
    // 환불 완료 (★ 변경 ④-1: "중복 환불" 은 상태가 아니라 환불 종류 DUPLICATE — 아래 refundType)
    status: "SUCCEEDED",
    approvedAt: "2026.11.26 09:40",
    // 환불 유형: 중복
    refundType: "DUPLICATE",
    // 가상계좌 결제를 돌려줄 환불 계좌 (일부 가린 가짜 번호)
    refundAccount: {
      bankName: "예시은행",
      maskedAccountNumber: "987-****-**21",
      holderName: "윤**",
    },
  },
  // ⑥ 카드 결제 완료
  {
    id: "pay-003",
    paymentNumber: "P-0003",
    bookingNumber: "R-0004",
    transactionType: "PAYMENT",
    amount: 160000,
    method: "CARD",
    pgProvider: "PG사 A",
    status: "SUCCEEDED",
    approvedAt: "2026.11.26 09:12",
  },
  // ⑦ 가상계좌 환불 완료 — 자동 취소 (기한 만료)
  {
    id: "pay-002",
    paymentNumber: "P-0002",
    bookingNumber: "R-0001",
    transactionType: "REFUND",
    amount: 25000,
    method: "VIRTUAL_ACCOUNT",
    pgProvider: "PG사 B",
    status: "SUCCEEDED",
    approvedAt: "2026.11.25 18:00",
    // 환불 유형: 자동 취소
    refundType: "SYSTEM_CANCEL",
    refundAccount: {
      bankName: "예시은행",
      maskedAccountNumber: "555-****-**09",
      holderName: "문**",
    },
  },
  // ⑧ 카드 결제 완료
  {
    id: "pay-001",
    paymentNumber: "P-0001",
    bookingNumber: "R-0003",
    transactionType: "PAYMENT",
    amount: 70000,
    method: "CARD",
    pgProvider: "PG사 A",
    status: "SUCCEEDED",
    approvedAt: "2026.11.24 11:30",
  },
];
