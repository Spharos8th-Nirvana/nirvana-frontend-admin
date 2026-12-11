/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminRefundDetailPanel.tsx  (★ 새 파일 2026-12-11, #106)
 * 화면: 관리자 결제·환불 (/payments) → "확인이 필요한 환불" 표 아래의 "환불 상세" 칸
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 표에서 [상세]를 누르면 주소가 ?refund=<환불 번호> 로 바뀌고, page.tsx 가 환불 상세 API 를 부릅니다.
 *   (GET /api/v1/admin/payment-refunds/{refundUuid})
 * - 이 칸은 그 결과(약속 = Promise)를 받아, 다 오면 환불 정보를 보여 주고 실패하면 이유를 안내합니다.
 *
 * [작동 순서]
 * 1) page.tsx 가 getAdminRefundDetail(번호) 를 "기다리지 않고" 약속(Promise)째 넘겨줍니다.
 * 2) 이 칸이 await 로 기다리는 동안, page.tsx 의 Suspense 가 "환불 상세를 불러오는 중입니다." 를 대신 보여 줍니다.
 *    (거래 목록 · 환불 목록은 먼저 보이고 상세만 나중에 채워짐)
 * 3) 성공 → 환불 번호 · 원결제 번호 · 예약 번호 · 금액 · 환불 유형 · 상태 · 실패 코드 · 수정 시각. 값이 없으면 "—"
 * 4) 실패 → #89 공용 안내 adminApiDetailNotice ("환불 상세 항목을 찾을 수 없습니다." · 로그인 · 권한 안내 등)
 * 5) [상세 닫기] → 주소에서 ?refund= 만 빼고 "확인이 필요한 환불" 제목 위치로 돌아감 (검색 조건은 유지)
 *
 * [연결점]
 * - 가져다 쓰는 것: adminApiDetailNotice (api/admin-api-notice.ts, #89) · AdminRefundDetail · 상태 · 유형 이름표 (types/admin-payment.ts)
 * - 이 부품을 부르는 곳: src/app/(admin)/payments/page.tsx
 * - 본보기: organisms/AdminTempleDetailPanel.tsx (#98 — 같은 모양의 상세 칸)
 *
 * [Server Component]
 * - 'use client' 가 없습니다. async 함수라서 서버에서 결과를 기다렸다가 그립니다. 링크는 Next.js Link 가 맡습니다.
 * ─────────────────────────────────────────────────────────────
 */

// Next.js 링크 ([상세 닫기])
import Link from "next/link";

// 서버 응답 결과 모양 (ok / unauthorized / forbidden / unavailable) — 모양만 쓰므로 import type
import type { AdminApiResult } from "../../api/admin-api";
// #89 공용: 상세 조회 실패 안내 (404 → "…항목을 찾을 수 없습니다.", 401 · 403 은 로그인 · 권한 안내)
//   Codex 원본은 실패 문장을 이 파일에서 따로 만들었으나, 사찰 상세(#98)와 같은 공용 함수로 맞춤
import { adminApiDetailNotice } from "../../api/admin-api-notice";
// 상태 이름표 · 환불 유형 이름표(값) + 환불 상세 모양(type)
import {
  adminPaymentStatusLabels,
  adminRefundTypeLabels,
  type AdminRefundDetail,
} from "../../types/admin-payment";

// 받는 값: detail = 환불 상세 API 의 약속(Promise), closeHref = [상세 닫기] 가 갈 주소
type Props = Readonly<{
  detail: Promise<AdminApiResult<AdminRefundDetail>>;
  closeHref: string;
}>;

// async: 약속(detail)이 끝날 때까지 기다렸다가 그림
export async function AdminRefundDetailPanel({ detail, closeHref }: Props) {
  const result = await detail;
  // 실패 안내 (성공이면 null)
  const failureMessage = adminApiDetailNotice(result, "환불 상세");

  // [이름표, 값] 목록 — 화면에 위에서부터 이 순서로 보임. 값이 undefined 면 아래에서 "—"
  const fields =
    result.kind === "ok"
      ? [
          ["환불 번호", result.data.id],
          ["원결제 번호", result.data.paymentUuid],
          ["예약 번호", result.data.bookingUuid],
          // 30,000원 처럼 쉼표를 넣어 "원" 을 붙임
          ["금액", `${result.data.amount.toLocaleString("ko-KR")}원`],
          ["환불 유형", adminRefundTypeLabels[result.data.type]],
          ["상태", adminPaymentStatusLabels[result.data.status]],
          ["실패 코드", result.data.failureCode],
          // api 파일에서 한국 시간으로 바꾼 값 (시간대를 알 수 없는 값이면 undefined → "—")
          ["수정 시각 (한국 시간)", result.data.updatedAt],
        ]
      : [];

  return (
    // id="refund-detail": [상세] 링크 주소 끝 #refund-detail 로 이 칸까지 내려옴
    // scroll-mt-24: 내려왔을 때 위쪽에 96px 여유 (머리줄에 가리지 않게)
    <section
      id="refund-detail"
      aria-labelledby="admin-refund-detail-title"
      className="scroll-mt-24 rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목(왼쪽) + [상세 닫기](오른쪽) */}
      <div className="flex items-center justify-between gap-3">
        <h2 id="admin-refund-detail-title" className="text-body-15 font-bold text-ink">
          환불 상세
        </h2>
        <Link
          href={closeHref}
          className="shrink-0 rounded-md border border-border px-3 py-1.5 text-label-12 text-ink hover:bg-subtle"
        >
          상세 닫기
        </Link>
      </div>
      {/* 성공이면 이름표/값 목록, 실패면 안내 */}
      {result.kind === "ok" ? (
        // dl/dt/dd = 이름표와 값 짝 목록. 작은 화면 1열, sm(640px) 이상 2열
        <dl className="mt-4 grid gap-3 text-label-13 sm:grid-cols-2">
          {fields.map(([label, value]) => (
            // min-w-0: 긴 번호(UUID 36자)가 칸을 밀어 넓히지 않게
            <div key={label} className="min-w-0">
              <dt className="text-muted">{label}</dt>
              {/* wrap-anywhere: 긴 번호도 칸 안에서 줄바꿈 */}
              <dd className="mt-1 wrap-anywhere text-ink">{value ?? "—"}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p role="alert" className="mt-3 text-label-13 text-error">
          {failureMessage}
        </p>
      )}
    </section>
  );
}
