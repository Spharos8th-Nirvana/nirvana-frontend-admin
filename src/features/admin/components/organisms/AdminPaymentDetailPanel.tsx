/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminPaymentDetailPanel.tsx
 * 화면: 관리자 결제·환불 (/payments) 오른쪽의 "거래 상세" 칸
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 표에서 [상세]로 고른 거래 한 건의 자세한 정보를 보여 주는 조회 전용 칸입니다. 버튼이 없습니다.
 * - 거래 종류에 따라 보이는 부분이 달라집니다 (Figma 의 "(…일 때)" 표시 그대로):
 *     실패·취소 사유 → 결제 실패일 때 / 환불 정보 → 환불 거래일 때 / 가상계좌 정보 → 입금 대기일 때
 * - 계좌번호는 민감 정보라 **일부를 가린 글자**로만 보여 줍니다. (Figma 메모)
 *
 * [화면 배치 — Figma "7. 결제·환불"]
 * - 제목 "거래 상세" → 회색 상자("P-0000 · 결제/환불", 금액 · 수단 · PG사 · 승인 일시)
 *   → 실패·취소 사유 → 환불 정보(환불 유형, 환불 계좌) → 가상계좌 정보(은행·계좌번호·예금주, 입금 기한)
 * - Figma 의 "환불 사유(사용자 입력 내용)"는 DDL 에 저장 칸이 없어 만들지 않았습니다. (팀 확인 필요)
 *
 * [작동 순서]
 * 1) 묶음 부품이 지금 고른 거래(없으면 null)를 넘겨줍니다.
 * 2) null 이면 안내 글, 있으면 위 순서대로 그리되, 값이 있는 부분만 그립니다 (A && B).
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminPayment, AdminBankAccount 타입과 이름표 목록 4개 (types/admin-payment.ts)
 * - 이 부품을 부르는 곳: templates/AdminPaymentsTemplate.tsx
 * - 본보기: organisms/AdminOperatorApplicationReviewPanel.tsx (#20)
 *
 * [Server / Client]
 * - 'use client' 없음. 함수도 받지 않고 보여 주기만 합니다. (묶음 부품 안에서 불려 함께 그려짐)
 * ─────────────────────────────────────────────────────────────
 */

// 거래·계좌 모양
import type { AdminBankAccount, AdminPayment } from "@/features/admin/types/admin-payment";
// 이름표 목록 4개
import {
  adminPaymentMethodLabels,
  adminPaymentStatusLabels,
  adminRefundTypeLabels,
  adminTransactionTypeLabels,
} from "@/features/admin/types/admin-payment";

// 이 부품이 받는 값: payment = 지금 고른 거래 (없으면 null)
type AdminPaymentDetailPanelProps = Readonly<{
  payment: AdminPayment | null;
}>;

// 계좌 한 줄 글자: "은행 · 계좌번호(일부 가림) · 예금주" (Figma 모양)
const accountText = (account: AdminBankAccount) =>
  `${account.bankName} · ${account.maskedAccountNumber} · ${account.holderName}`;

// 이름표 + 값 한 줄 (왼쪽 이름, 오른쪽 값, 아래 경계선) — 상세 칸 안에서 여러 번 씀
function DetailRow({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    // flex justify-between: 이름은 왼쪽, 값은 오른쪽. border-b: 아래 경계선 (Figma 의 구분선)
    <div className="flex items-start justify-between gap-3 border-b border-border py-2.5">
      {/* 이름 (진한 글자) */}
      <span className="text-label-13 whitespace-nowrap text-ink">{label}</span>
      {/* 값 (흐린 글자, 길면 줄바꿈) */}
      <span className="text-right text-label-13 break-all text-muted">{value}</span>
    </div>
  );
}

// 작은 소제목 (예: "환불 정보") — Figma 의 굵은 소제목
function SubTitle({ children }: Readonly<{ children: string }>) {
  return <h3 className="mt-2 text-label-13 font-bold text-ink">{children}</h3>;
}

// 이름 붙여 내보내기
export function AdminPaymentDetailPanel({ payment }: AdminPaymentDetailPanelProps) {
  return (
    // 흰 카드 상자
    <section
      aria-labelledby="admin-payment-detail-title"
      className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자 "거래 상세") */}
      <h2 id="admin-payment-detail-title" className="text-body-15 font-bold text-ink">
        거래 상세
      </h2>

      {payment === null ? (
        // 고르기 전 안내
        <p className="rounded-md bg-subtle p-4 text-label-13 text-muted">
          목록에서 [상세]를 누르면 여기에 거래가 표시됩니다.
        </p>
      ) : (
        <>
          {/* ── 거래 요약 (회색 상자) ── */}
          <div className="rounded-md bg-subtle p-4">
            {/* 큰 글자: "P-0008 · 결제" */}
            <p className="text-label-14 font-bold text-ink">
              {payment.paymentNumber} · {adminTransactionTypeLabels[payment.transactionType]}
            </p>
            {/* 작은 글자: 금액 · 수단 · PG사 · 승인 일시(있을 때) */}
            {/* ★ 변경 (2026-12-10 ④-1): 서버 목록은 승인 일시 대신 거래 시각(createdAt, 한국 시간)을 줌 → 있는 것을 보여 줌 */}
            <p className="mt-1 text-label-12 text-muted">
              {payment.amount.toLocaleString("ko-KR")}원 ·{" "}
              {adminPaymentMethodLabels[payment.method]} · {payment.pgProvider}
              {payment.approvedAt
                ? ` · ${payment.approvedAt}`
                : payment.createdAt
                  ? ` · 거래 ${payment.createdAt}`
                  : ""}
            </p>
            {/* 작은 글자: 예약 번호 · 거래 상태 */}
            <p className="mt-1 text-label-12 text-muted">
              예약 {payment.bookingNumber} · {adminPaymentStatusLabels[payment.status]}
            </p>
          </div>

          {/* ── 실패·취소 사유 (결제 실패일 때) ── DDL failureCode */}
          {payment.failureCode && (
            <div>
              <SubTitle>실패·취소 사유</SubTitle>
              <DetailRow label="결제 API 오류 코드" value={payment.failureCode} />
            </div>
          )}

          {/* ── 환불 정보 (환불 거래일 때) ── DDL refundDetails */}
          {payment.refundType && (
            <div>
              <SubTitle>환불 정보</SubTitle>
              {/* 환불 유형 (DDL 4가지) */}
              <DetailRow label="환불 유형" value={adminRefundTypeLabels[payment.refundType]} />
              {/* 환불 계좌 (가상계좌 환불일 때만, 일부 가림) */}
              {payment.refundAccount && (
                <DetailRow label="환불 계좌" value={accountText(payment.refundAccount)} />
              )}
            </div>
          )}

          {/* ── 가상계좌 정보 (입금 대기일 때) ── DDL virtualAccounts */}
          {payment.virtualAccount && (
            <div>
              <SubTitle>가상계좌 정보</SubTitle>
              <DetailRow label="입금 계좌" value={accountText(payment.virtualAccount)} />
              {/* 입금 기한 (= 예약 결제 만료 시각) */}
              {payment.depositDueAt && <DetailRow label="입금 기한" value={payment.depositDueAt} />}
            </div>
          )}

          {/* 카드 결제 완료처럼 위 세 가지가 모두 없으면 한 줄 안내 */}
          {!payment.failureCode && !payment.refundType && !payment.virtualAccount && (
            <p className="text-label-12 text-muted">추가 정보가 없는 거래입니다.</p>
          )}
        </>
      )}
    </section>
  );
}
