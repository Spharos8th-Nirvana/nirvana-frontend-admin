/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminPaymentTable.tsx
 * 화면: 관리자 결제·환불 (/payments) 왼쪽의 "결제·환불 내역" 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 결제·환불 거래를 표로 보여 주고, 줄마다 [상세]를 누르면 "이 거래요!" 하고 위(묶음 부품)에 알립니다.
 *   고른 것을 직접 기억하지 않습니다. (기억은 templates/AdminPaymentsTemplate.tsx 한 곳)
 * - 고른 줄은 연한 배경으로 칠합니다.
 *
 * [화면 배치 — Figma "7. 결제·환불"]
 * - 제목 "결제·환불 내역", 칸: 결제 번호 / 예약 번호 / 거래 유형 / 금액 / 수단 / PG사(굵게) / 거래 상태 / 관리([상세])
 * - 표 아래: 총 N건, 페이지 번호, 20개씩
 *
 * [배지 — Figma 기준]
 * - 거래 유형: 결제 = 테두리, 환불 = 진하게
 * - 거래 상태: 결제 완료·입금 대기·환불 완료 = 테두리, 결제 실패·중복 환불 = 진하게 (관리자가 눈여겨볼 거래)
 *
 * [작동 순서]
 * 1) 묶음 부품이 거래 목록, 지금 고른 번호, "고르면 부를 함수"를 넘겨줍니다.
 * 2) .map() 으로 줄을 그리고, 코드 값은 이름표로 한글로, 금액은 "45,000원" 으로 바꿉니다.
 * 3) [상세]를 누르면 onSelectPayment(그 거래) 를 불러 알립니다.
 *
 * [★ 변경 — 2026-12-07 좁은·1366px 화면의 관리 칸]
 * - 표가 카드보다 넓어지면 오른쪽 [상세]가 잘렸습니다 (1366px 에서도 +20px 넘침).
 * - 관리 칸만 오른쪽에 붙여 두고, 앞 칸은 표를 옆으로 밀어 봅니다. 넓은 화면에서는 안내 글을 숨깁니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminPayment 타입과 이름표 목록 3개 (types/admin-payment.ts), SelectField (팀 공용)
 * - 이 부품을 부르는 곳: templates/AdminPaymentsTemplate.tsx
 * - 함께 동작하는 파일: organisms/AdminPaymentDetailPanel.tsx (고른 거래 상세)
 * - 본보기: organisms/AdminNoticeTable.tsx (#45 — 관리 칸 sticky)
 *
 * [Server / Client]
 * - 'use client' 는 없지만, onSelectPayment(함수)를 받아서 Client Component(묶음 부품) 안에서만 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// 거래 모양
import type { AdminPayment } from "@/features/admin/types/admin-payment";
// 이름표 목록 3개
// ★ 변경 (2026-12-10 ④-1): + 눈여겨볼 상태 목록 (FAILED · UNKNOWN)
import {
  adminPaymentAlertStatuses,
  adminPaymentMethodLabels,
  adminPaymentStatusLabels,
  adminTransactionTypeLabels,
} from "@/features/admin/types/admin-payment";
// 팀 공용 선택칸 ("20개씩")
import SelectField from "@/shared/components/ui/SelectField";

// 이 부품이 받는 값: 거래 목록 / 지금 고른 번호(없으면 null) / [상세]를 누르면 부를 함수
type AdminPaymentTableProps = Readonly<{
  payments: AdminPayment[];
  selectedPaymentId: string | null;
  onSelectPayment: (payment: AdminPayment) => void;
}>;

// 표 칸 이름 (Figma 순서). 마지막 "관리"는 [상세] 칸
// ★ 변경 (2026-12-10 ④-1): "결제 번호" → "주문 번호" (서버 목록의 orderId. 화면용 결제 번호 칸은 DDL · API 에 없음)
const columnTitles = [
  "주문 번호",
  "예약 번호",
  "거래 유형",
  "금액",
  "수단",
  "PG사",
  "거래 상태",
  "관리",
];

// 배지 공통 모양 / 진한 배지 / 테두리 배지
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;

// 표 안 작은 버튼 모양
const smallButtonClassName =
  "rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink hover:bg-subtle";

// 표가 넓어도 오른쪽 관리 칸이 카드 안에 남도록 붙임
// ★ 변경 (2026-12-07 — 고른 줄 관리 칸 색): 몸통 칸 배경은 여기 넣지 않고 줄마다 하나만 고름 (고른 줄 bg-subtle, 아니면 bg-surface)
//   → bg-surface 와 bg-subtle 을 함께 붙이면 CSS 순서 때문에 흰색이 이겨, 고른 줄인데 관리 칸만 하얗게 보였음 (Orca 700px 확인)
const actionHeaderClassName =
  "sticky right-0 z-20 bg-subtle px-3 py-3 text-label-13 font-bold whitespace-nowrap shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";
const actionCellClassName =
  "sticky right-0 z-10 px-3 py-3 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";

// 이름 붙여 내보내기
export function AdminPaymentTable({
  payments,
  selectedPaymentId,
  onSelectPayment,
}: AdminPaymentTableProps) {
  return (
    // 흰 카드 상자 + 영역 이름
    <section
      aria-labelledby="admin-payment-table-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자 "결제·환불 내역") */}
      <h2 id="admin-payment-table-title" className="mb-4 text-body-15 font-bold text-ink">
        결제·환불 내역
      </h2>

      {/* 768px 미만에서만. 넓은 화면은 관리 칸이 sticky 로 남으므로 안내를 숨김 */}
      <p className="mb-2 text-label-12 text-muted md:hidden">
        오른쪽 관리 칸은 화면에 고정되어 있어요. 앞쪽 칸은 표를 옆으로 밀면 볼 수 있어요.
      </p>
      {/* 넘치면 표만 옆으로 스크롤. 관리 칸은 sticky 로 오른쪽에 남음 */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-label-14 text-ink">
          <thead className="bg-subtle">
            <tr>
              {columnTitles.map((title) => (
                <th
                  key={title}
                  scope="col"
                  className={
                    title === "관리"
                      ? actionHeaderClassName
                      : "px-3 py-3 text-label-13 font-bold whitespace-nowrap"
                  }
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* ★ 변경 (2026-12-03, 검색·필터): 검색 결과가 없으면 한 줄 안내 (표 칸 전체를 합침) */}
            {payments.length === 0 && (
              <tr>
                <td
                  colSpan={columnTitles.length}
                  className="px-3 py-6 text-center text-label-13 text-muted"
                >
                  조건에 맞는 거래가 없습니다.
                </td>
              </tr>
            )}
            {/* 거래 한 건마다 줄 하나 */}
            {payments.map((payment) => {
              // 지금 고른 거래인지 → 줄 칠하기
              const isSelected = payment.id === selectedPaymentId;
              // 진하게 보일 거래 상태인지
              // ★ 변경 (2026-12-10 ④-1): 실패·중복 → 실패(FAILED) · 확인 필요(UNKNOWN) — 요약 카드와 같은 기준
              const isAlertStatus = adminPaymentAlertStatuses.includes(payment.status);

              return (
                <tr
                  key={payment.id}
                  className={`border-b border-border ${isSelected ? "bg-subtle" : ""}`}
                >
                  {/* 주문 번호(★ 변경 ④-1: 예전 결제 번호) / 예약 번호 (숫자 폭 맞춤) */}
                  <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                    {payment.paymentNumber}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                    {payment.bookingNumber}
                  </td>
                  <td className="px-3 py-3">
                    {/* 거래 유형 배지: 환불이면 진하게 */}
                    <span
                      className={
                        payment.transactionType === "REFUND"
                          ? badgeStrongClassName
                          : badgeNormalClassName
                      }
                    >
                      {adminTransactionTypeLabels[payment.transactionType]}
                    </span>
                  </td>
                  {/* 금액: "45,000원" (쉼표 + 원) */}
                  <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                    {payment.amount.toLocaleString("ko-KR")}원
                  </td>
                  {/* 수단: 카드 / 가상계좌 */}
                  <td className="px-3 py-3 whitespace-nowrap">
                    {adminPaymentMethodLabels[payment.method]}
                  </td>
                  {/* PG사: 굵게 (Figma) */}
                  <td className="px-3 py-3 font-bold whitespace-nowrap">{payment.pgProvider}</td>
                  <td className="px-3 py-3">
                    {/* 거래 상태 배지: 실패·중복 환불은 진하게 */}
                    <span className={isAlertStatus ? badgeStrongClassName : badgeNormalClassName}>
                      {adminPaymentStatusLabels[payment.status]}
                    </span>
                  </td>
                  {/* ★ 변경 (2026-12-07): 배경은 하나만 — 고른 줄이면 줄과 같은 연한 색, 아니면 흰색 */}
                  <td
                    className={`${actionCellClassName} ${isSelected ? "bg-subtle" : "bg-surface"}`}
                  >
                    {/* [상세]: 누르면 이 거래를 위에 알림 → 오른쪽 거래 상세에 표시 */}
                    <button
                      type="button"
                      onClick={() => onSelectPayment(payment)}
                      aria-pressed={isSelected}
                      aria-label={`거래 ${payment.paymentNumber} 상세`}
                      className={smallButtonClassName}
                    >
                      상세
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ── 표 아래: 총 건수 / 페이지 번호 / 20개씩 (모양만) ── */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-label-13 text-muted">총 {payments.length}건</p>
        <nav aria-label="결제·환불 내역 페이지" className="flex items-center gap-1">
          <button
            type="button"
            disabled
            aria-label="이전 페이지"
            className="size-8 rounded-md border border-border text-label-13 disabled:opacity-40"
          >
            &lt;
          </button>
          <button
            type="button"
            aria-current="page"
            className="size-8 rounded-md bg-primary text-label-13 font-bold text-white"
          >
            1
          </button>
          <button
            type="button"
            disabled
            aria-label="다음 페이지"
            className="size-8 rounded-md border border-border text-label-13 disabled:opacity-40"
          >
            &gt;
          </button>
        </nav>
        <SelectField aria-label="한 쪽에 보여 줄 거래 수" defaultValue="20" wrapperClassName="w-28">
          <option value="20">20개씩</option>
          <option value="50">50개씩</option>
          <option value="100">100개씩</option>
        </SelectField>
      </div>
    </section>
  );
}
