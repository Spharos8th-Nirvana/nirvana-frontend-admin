/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminPaymentsTemplate.tsx
 * 화면: 관리자 결제·환불 (/payments) 의 "결제·환불 내역 표 + 거래 상세 칸" 묶음
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 왼쪽 표와 오른쪽 거래 상세 칸을 나란히 놓고, "지금 고른 거래"를 이 파일 한 곳에서만 기억합니다. (학교 비유: 선생님)
 *   표는 [상세]가 눌리면 알리기만 하고, 거래 상세 칸은 알려 준 거래를 보여 주기만 합니다.
 * - 고른 것은 화면 안에서만 기억합니다 (새로고침하면 처음으로). 저장 없음.
 *
 * [화면 배치 — Figma "7. 결제·환불"]
 * - 큰 화면(1280px 이상): 왼쪽 표 + 오른쪽 360px 거래 상세 / 작은 화면: 위아래로
 *
 * [작동 순서]
 * 1) 페이지가 거래 목록을 payments 로 넘겨줍니다.
 * 2) useState 로 "지금 고른 거래 번호"를 기억 (처음 null)
 * 3) 표의 [상세] → handleSelectPayment 가 번호를 기억 → 다시 그려져 줄이 칠해지고 오른쪽에 그 거래
 *
 * [연결점]
 * - 가져다 쓰는 것: useState, AdminPayment 타입, AdminPaymentTable, AdminPaymentDetailPanel
 * - 이 부품을 부르는 것: src/app/(admin)/payments/page.tsx
 * - 본보기: templates/AdminOperatorsTemplate.tsx (#20), AdminProgramsTemplate.tsx (#40)
 *
 * [Client Component]
 * - "use client": 기억 상자(useState)와 클릭 반응은 브라우저에서만 되므로. 이 화면에서 이 파일 하나뿐입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 Client Component 라는 표시 (맨 위 코드 줄)
"use client";

// 기억 상자
import { useState } from "react";
// 거래 모양
import type { AdminPayment } from "@/features/admin/types/admin-payment";
// 왼쪽 표, 오른쪽 거래 상세
import { AdminPaymentTable } from "@/features/admin/components/organisms/AdminPaymentTable";
import { AdminPaymentDetailPanel } from "@/features/admin/components/organisms/AdminPaymentDetailPanel";

// 받는 값: payments = 거래 목록
type AdminPaymentsTemplateProps = Readonly<{
  payments: AdminPayment[];
}>;

// 이름 붙여 내보내기
export function AdminPaymentsTemplate({ payments }: AdminPaymentsTemplateProps) {
  // 지금 고른 거래 번호 (처음 null)
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null);

  // 기억한 번호로 거래 찾기 (없으면 null)
  const selectedPayment = payments.find((payment) => payment.id === selectedPaymentId) ?? null;

  // [상세]가 눌리면 그 거래 번호를 기억
  function handleSelectPayment(payment: AdminPayment) {
    setSelectedPaymentId(payment.id);
  }

  return (
    // 바둑판 배치: 작은 화면 한 칸(minmax(0,1fr) — #38 교훈), 큰 화면 왼쪽 표 + 오른쪽 360px
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      {/* 왼쪽: 결제·환불 내역 표 */}
      <AdminPaymentTable
        payments={payments}
        selectedPaymentId={selectedPaymentId}
        onSelectPayment={handleSelectPayment}
      />
      {/* 오른쪽: 거래 상세 (고른 거래, 없으면 null) */}
      <AdminPaymentDetailPanel payment={selectedPayment} />
    </div>
  );
}
