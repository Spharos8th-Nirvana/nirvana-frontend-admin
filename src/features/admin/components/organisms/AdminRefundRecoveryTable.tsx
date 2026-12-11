/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminRefundRecoveryTable.tsx
 * 화면: 관리자 결제·환불 (/payments) 맨 아래 "확인이 필요한 환불" 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가] (2026-12-10 — 관리자 API 연결 4-2, Issue #86)
 * - 실패(FAILED)하거나 결과를 모르는(UNKNOWN) 환불을 보여 주고, 관리자가 처리하는 표입니다.
 * - Figma 에는 없는 칸입니다. 다른 관리자 표(결제·환불 내역)와 같은 모양을 씁니다.
 * - [재확인]: UNKNOWN 줄에만. PG 에 실제 결과를 물어 상태를 바로잡음 — 돈이 움직이지 않아 확인 창 없음
 * - [재시도]: FAILED 줄에만. 같은 금액으로 환불을 새로 요청 — **실제 환불**이라
 *   "정말 「금액」원 환불을 다시 요청하시겠습니까?" 확인 창 (규칙 8-18 ③ 되돌리기 어려운 동작)
 * - 누르는 동안 그 줄 버튼을 "처리 중…" 으로 끄고(두 번 눌림 막기), 결과를 표 위에 한 줄로 안내합니다.
 * - 성공 · 실패 모두 서버 목록을 새로 불러옵니다 (router.refresh — Server Action 의 revalidatePath 와 함께).
 * - ★ 변경 (2026-12-11, #106): 줄마다 [상세] 링크 → 주소 ?refund=<번호>#refund-detail (검색 조건 유지) → 표 아래 "환불 상세" 칸.
 *   지금 상세를 보고 있는 줄의 [상세] 에는 aria-current 를 붙여 화면 읽기 프로그램이 알 수 있게 함
 * - ★ 변경 (#106, PR #87 리뷰 후속): 재시도는 새 환불을 만들고 원래 줄은 FAILED 로 남습니다(백엔드 동작).
 *   그래서 성공 안내 끝에 "이 줄은 목록에 남지만 같은 환불이 두 번 나가지 않습니다." 를 덧붙임
 *   (같은 줄을 또 눌러도 백엔드가 "RETRY:환불번호" 로 중복을 막음 — 미현 님이 백엔드 코드로 확인)
 * - ★ 변경 (2026-12-11, PR #107 리뷰): 이미 접수된 재시도를 또 누르면 백엔드는 새 환불을 만들지 않고 같은 요청을 돌려줌.
 *   그런데 "다시 요청했습니다 (새 요청 …)" 라고 쓰면 새 환불이 접수된 것처럼 보여서,
 *   두 경우(처음 접수 · 이미 접수된 요청) 모두에 맞게 "환불 재시도 요청을 확인했습니다 (요청 번호 …: 상태)" 로 바꿈
 *
 * [연결점]
 * - 가져다 쓰는 것: reconcileRefundAction · retryRefundAction (actions/admin-refund-actions.ts),
 *   AdminRefundIssue · 상태 이름표 (types/admin-payment.ts)
 * - 이 부품을 부르는 곳: src/app/(admin)/payments/page.tsx
 * - 본보기: organisms/AdminPaymentTable.tsx (표 모양 · 오른쪽 고정 관리 칸)
 *
 * [Client Component]
 * - "use client": 버튼 클릭 · 확인 창 · 누르는 중 상태는 브라우저에서만 됩니다. (목록은 서버 페이지가 넘겨줌)
 * ─────────────────────────────────────────────────────────────
 */

"use client";

// ★ 변경 (#106): [상세] 링크
import Link from "next/link";

// 화면 다시 불러오기 (서버 목록 새로)
import { useRouter } from "next/navigation";
// 기억 상자 · 서버 동작 기다리기
import { useState, useTransition } from "react";
// 재확인 · 재시도 Server Action
import {
  reconcileRefundAction,
  retryRefundAction,
} from "@/features/admin/actions/admin-refund-actions";
// 환불 한 건 모양 + 상태 이름표
import {
  adminPaymentStatusLabels,
  type AdminRefundIssue,
} from "@/features/admin/types/admin-payment";

// 받는 값: refunds = 확인이 필요한 환불 목록
type AdminRefundRecoveryTableProps = Readonly<{
  refunds: AdminRefundIssue[];
  // ★ 변경 (#106): 지금 상세를 보고 있는 환불 번호 (소문자, 없으면 빈 글자)
  selectedRefundId: string;
  // ★ 변경 (#106): 지금 검색 조건 — [상세] 주소에 그대로 붙임
  searchQuery: Record<string, string>;
}>;

// 결과 안내 한 줄 (error = 빨강, info = 보통)
type RecoveryMessage = Readonly<{ kind: "error" | "info"; text: string }>;

// 표 칸 이름. 마지막 "관리" 는 버튼 칸
const columnTitles = ["환불 번호", "예약", "금액", "상태", "실패 코드", "관리"];

// 결제·환불 내역 표와 같은 모양 (배지 · 작은 버튼 · 오른쪽 고정 관리 칸)
const badgeClassName =
  "inline-block rounded-full bg-primary px-2.5 py-0.5 text-label-12 whitespace-nowrap text-white";
const smallButtonClassName =
  "rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-40";
const actionHeaderClassName =
  "sticky right-0 z-20 bg-subtle px-3 py-3 text-label-13 font-bold whitespace-nowrap shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";
const actionCellClassName =
  "sticky right-0 z-10 bg-surface px-3 py-3 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";

// 긴 UUID 는 앞 8자리만 (전체 값은 마우스를 올리면 보임)
const shortId = (value: string) => value.slice(0, 8);
// 금액 "30,000"
const formatAmount = (value: number) => value.toLocaleString("ko-KR");

// 이름 붙여 내보내기
export function AdminRefundRecoveryTable({
  refunds,
  selectedRefundId,
  searchQuery,
}: AdminRefundRecoveryTableProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  // 지금 처리 중인 환불 번호 (없으면 null) — 한 번에 한 건만
  const [pendingId, setPendingId] = useState<string | null>(null);
  // 결과 안내
  const [message, setMessage] = useState<RecoveryMessage | null>(null);

  // [재확인] — 확인 창 없음 (돈이 움직이지 않음)
  function handleReconcile(refund: AdminRefundIssue) {
    if (pendingId) return;
    setPendingId(refund.id);
    setMessage(null);
    startTransition(async () => {
      const result = await reconcileRefundAction(refund.id);
      setPendingId(null);
      if (!result.ok) setMessage({ kind: "error", text: result.message });
      else if (result.data) {
        setMessage({
          kind: "info",
          text: `환불 ${shortId(refund.id)} 결과를 다시 확인했습니다: ${adminPaymentStatusLabels[result.data.status]}`,
        });
      }
      router.refresh();
    });
  }

  // [재시도] — 실제 환불이라 확인 창 [확인] 뒤에만
  function handleRetry(refund: AdminRefundIssue) {
    if (pendingId) return;
    if (!window.confirm(`정말 ${formatAmount(refund.amount)}원 환불을 다시 요청하시겠습니까?`)) {
      return;
    }
    setPendingId(refund.id);
    setMessage(null);
    startTransition(async () => {
      const result = await retryRefundAction(refund.id);
      setPendingId(null);
      if (!result.ok) setMessage({ kind: "error", text: result.message });
      else if (result.data) {
        setMessage({
          kind: "info",
          // ★ 변경 (PR #107 리뷰): 처음 접수든 이미 접수된 요청이든 맞는 문장 ("새 요청" 이라고 쓰지 않음)
          text: `환불 재시도 요청을 확인했습니다 (요청 번호 ${shortId(result.data.refundUuid)}: ${adminPaymentStatusLabels[result.data.status]}). 이 줄은 목록에 남지만 같은 환불이 두 번 나가지 않습니다.`,
        });
      }
      router.refresh();
    });
  }

  return (
    // 흰 카드 (결제·환불 내역 표와 같은 모양)
    <section
      aria-labelledby="admin-refund-recovery-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      <h2 id="admin-refund-recovery-title" className="mb-1 text-body-15 font-bold text-ink">
        확인이 필요한 환불
      </h2>
      {/* 무엇을 하는 표인지 한 줄 (버튼마다 하는 일이 달라 늘 보이게) */}
      <p className="mb-3 text-label-12 text-muted">
        [재확인]은 결제 회사에 실제 결과를 물어 상태만 바로잡고, [재시도]는 같은 금액으로 환불을
        다시 요청합니다.
      </p>

      {/* 결과 안내 (성공 = 보통 글자, 실패 = 빨간 글자) */}
      {message ? (
        <p
          role="status"
          className={`mb-3 ${message.kind === "error" ? "text-label-13 text-error" : "text-label-13 text-muted"}`}
        >
          {message.text}
        </p>
      ) : null}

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
            {/* 없으면 한 줄 안내 */}
            {refunds.length === 0 ? (
              <tr>
                <td colSpan={columnTitles.length} className="px-3 py-6 text-center text-muted">
                  확인이 필요한 환불이 없습니다.
                </td>
              </tr>
            ) : null}
            {refunds.map((refund) => {
              const busy = pendingId === refund.id;
              return (
                <tr key={refund.id} className="border-b border-border">
                  <td className="px-3 py-3 whitespace-nowrap tabular-nums" title={refund.id}>
                    {shortId(refund.id)}
                  </td>
                  <td
                    className="px-3 py-3 whitespace-nowrap tabular-nums"
                    title={refund.bookingUuid}
                  >
                    {shortId(refund.bookingUuid)}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                    {formatAmount(refund.amount)}원
                  </td>
                  <td className="px-3 py-3">
                    <span className={badgeClassName}>
                      {adminPaymentStatusLabels[refund.status]}
                    </span>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">{refund.failureCode ?? "—"}</td>
                  <td className={actionCellClassName}>
                    {/* ★ 변경 (#106): [상세] + 상태 버튼을 한 줄로 (좁으면 다음 줄로) */}
                    <div className="flex flex-wrap gap-1.5">
                      <Link
                        href={{
                          pathname: "/payments",
                          query: { ...searchQuery, refund: refund.id },
                          hash: "refund-detail",
                        }}
                        prefetch={false}
                        aria-current={
                          selectedRefundId === refund.id.toLowerCase() ? "true" : undefined
                        }
                        aria-label={`환불 ${shortId(refund.id)} 상세`}
                        className={smallButtonClassName}
                      >
                        상세
                      </Link>
                      {/* 상태에 맞는 버튼 하나만: UNKNOWN → [재확인], FAILED → [재시도], 그 밖 → 없음 */}
                      {refund.status === "UNKNOWN" ? (
                        <button
                          type="button"
                          onClick={() => handleReconcile(refund)}
                          disabled={pendingId !== null}
                          aria-label={`환불 ${shortId(refund.id)} 재확인`}
                          className={smallButtonClassName}
                        >
                          {busy ? "처리 중…" : "재확인"}
                        </button>
                      ) : refund.status === "FAILED" ? (
                        <button
                          type="button"
                          onClick={() => handleRetry(refund)}
                          disabled={pendingId !== null}
                          aria-label={`환불 ${shortId(refund.id)} 재시도`}
                          className={smallButtonClassName}
                        >
                          {busy ? "처리 중…" : "재시도"}
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
