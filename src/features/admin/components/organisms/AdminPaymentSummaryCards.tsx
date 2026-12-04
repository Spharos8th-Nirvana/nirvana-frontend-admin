/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminPaymentSummaryCards.tsx
 * 화면: 관리자 결제·환불 (/payments) 맨 위의 "요약 카드 4장"
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 거래를 상태별로 묶어 "몇 건인지"(큰 숫자)와 "금액 합계"(작은 글자)를 보여 주는 카드 4장입니다.
 *     결제 완료 / 환불 / 입금 대기 / 실패·중복
 * - 숫자는 받은 거래 목록에서 직접 셉니다. 데이터가 바뀌면 숫자도 저절로 맞습니다.
 *
 * [화면 배치 — Figma "7. 결제·환불"]
 * - 흰 카드 4장 가로. 위에 작은 이름, 가운데 큰 숫자(건수), 아래 "기간 합계 0" (금액 합계)
 * - Figma 는 "기간 합계"라고 쓰지만 기간을 고르는 칸이 없어, 지금은 **전체 합계**를 원 단위로 보여 줍니다. (판단, 팀 확인 필요)
 *
 * [묶는 기준] (거래 상태는 임시 값 — types/admin-payment.ts 참고)
 * - 결제 완료 = PAID / 환불 = REFUNDED / 입금 대기 = AWAITING_DEPOSIT / 실패·중복 = FAILED + DUPLICATE_REFUNDED
 *
 * [작동 순서]
 * 1) 페이지가 거래 목록을 payments 로 넘겨줍니다.
 * 2) summarize 로 상태별 건수와 금액 합계를 계산합니다.
 * 3) 카드 4장을 .map() 으로 그립니다. 금액은 toLocaleString("ko-KR") 로 "1,000" 처럼 쉼표를 넣습니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminPayment, AdminPaymentStatus 타입 (types/admin-payment.ts)
 * - 이 부품을 부르는 곳: src/app/(admin)/payments/page.tsx
 * - 본보기: organisms/AdminTempleSummaryCards.tsx (#37)
 *
 * [Server Component]
 * - 'use client' 없음. 세고 그리기만 합니다.
 * ─────────────────────────────────────────────────────────────
 */

// 거래 모양과 상태 종류
import type { AdminPayment, AdminPaymentStatus } from "@/features/admin/types/admin-payment";

// 이 부품이 받는 값: payments = 거래 목록
type AdminPaymentSummaryCardsProps = Readonly<{
  payments: AdminPayment[];
}>;

// 숫자를 "1,000" 처럼 쉼표 넣은 글자로 바꾸는 작은 함수 (한국어 표기)
const formatNumber = (value: number) => value.toLocaleString("ko-KR");

// 이름 붙여 내보내기
export function AdminPaymentSummaryCards({ payments }: AdminPaymentSummaryCardsProps) {
  // 상태 여러 개 중 하나에 해당하는 거래의 "건수"와 "금액 합계"를 함께 계산
  const summarize = (...statuses: AdminPaymentStatus[]) => {
    // 조건에 맞는 거래만 골라내기
    const matched = payments.filter((payment) => statuses.includes(payment.status));
    // 건수 = 고른 개수, 합계 = 금액을 모두 더함 (reduce: 하나씩 더해 가기)
    return {
      count: matched.length,
      total: matched.reduce((sum, payment) => sum + payment.amount, 0),
    };
  };

  // 카드 4장의 내용 (이름은 Figma 글자)
  const cards = [
    { label: "결제 완료", ...summarize("PAID") },
    { label: "환불", ...summarize("REFUNDED") },
    { label: "입금 대기", ...summarize("AWAITING_DEPOSIT") },
    { label: "실패·중복", ...summarize("FAILED", "DUPLICATE_REFUNDED") },
  ];

  return (
    // 좁으면 2장씩, 넓으면(1024px 이상) 4장 한 줄, 사이 16px
    <section aria-label="결제·환불 요약" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        // 흰 카드 한 장
        <div key={card.label} className="rounded-xl border border-border bg-surface p-5">
          {/* 카드 이름 (작은 흐린 글자) */}
          <p className="text-label-13 text-muted">{card.label}</p>
          {/* 건수 (큰 굵은 숫자). 뒤에 작은 "건" */}
          <p className="mt-2 text-display-30 font-bold text-ink">
            {formatNumber(card.count)}
            <span className="ml-1 text-label-14 font-normal text-muted">건</span>
          </p>
          {/* 금액 합계 (Figma "기간 합계" 자리, 지금은 전체 합계) */}
          <p className="mt-1 text-label-12 text-muted">합계 {formatNumber(card.total)}원</p>
        </div>
      ))}
    </section>
  );
}
