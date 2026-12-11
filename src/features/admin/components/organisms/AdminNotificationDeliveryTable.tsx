/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminNotificationDeliveryTable.tsx
 * 화면: 알림 관리의 "알림 발송 내역" 표 (Figma 14)
 * ─────────────────────────────────────────────────────────────
 *
 * ★ 변경 (2026-12-01, Claude — #58 작은 수정): 설명 블록에 [작동 순서]·[연결점]·[Server/Client] 를 더하고 줄마다 주석을 채움.
 * ★ 변경 (2026-12-11, #102): [상세] · 상세 칸 · [재발송] · "관리" 칸 오른쪽 고정을 더함
 * ★ 변경 (2026-12-11, PR #103 리뷰): [재발송] → [발송 상태 재확인]. 이 API(/resend)는 다시 보내지 않고,
 *   기존 앱 알림이 있는지 확인해 발송 이력을 성공(SUCCESS)으로 갱신하므로 버튼 · 확인 창 · 안내 글자를 동작에 맞춤
 *   (Codex 로컬 작업이 이 설명 블록을 지웠던 것을 되살리고 지금 동작에 맞게 고침)
 *
 * [이 파일은 무엇인가]
 * - 발송 한 줄을 표로 보여 주고, 줄마다 [상세]로 그 발송 건의 자세한 정보를 표 아래 칸에 엽니다.
 * - 예전: "재발송 버튼 없음 (Figma 메모: 재발송 기능은 이번 범위에서 제외)" → Swagger 에 관리자 /resend 주소가 생겨,
 *   백엔드가 허용하는 건(실패한 앱 알림)에만 상세 칸 안에 [발송 상태 재확인]을 둡니다.
 * - 실패·건너뜀 이 아니면 실패 원인은 "-" 입니다. 성공 시각이 없으면 "-" 입니다.
 *
 * [작동 순서]
 * 1) 묶음 부품이 검색으로 걸러진 발송 목록과 "서버 목록인지(apiConnected)"를 넘겨줍니다.
 * 2) .map() 으로 줄을 그림. 채널·상태 코드는 이름표로 한글, 실패·건너뜀은 진한 알약
 * 3) [상세] → Server Action(loadNotificationDeliveryAction)으로 상세를 받아 표 아래 칸에 보여 줌
 *    - 빠르게 다른 줄을 누르면 마지막에 누른 줄의 결과만 보여 줌 (requestId 로 늦게 온 옛 결과를 버림)
 *    - 임시 목록(서버 연결 실패)이면 [상세] 잠금 (임시 번호로 서버 상세를 부를 수 없어서)
 * 4) 상세 칸의 [발송 상태 재확인] → 확인 창 → Server Action(resendNotificationDeliveryAction)
 *    - 성공 → "기존 알림을 확인해 발송 이력을 성공으로 갱신했습니다."
 *    - 처리 중에는 [상세] · [닫기] · [발송 상태 재확인] 이 잠기고, 두 번 눌러도 한 번만 보냄 (resendInFlight)
 *    - 결과(성공/실패 안내)와 서버가 돌려준 최신 상세로 칸을 다시 그림
 *
 * [연결점]
 * - 가져다 쓰는 것: 채널·상태 이름표와 발송 한 줄 · 상세의 모양 (types/admin-notification.ts),
 *   상세 · 발송 상태 재확인 Server Action (actions/admin-notification-actions.ts)
 * - 이 부품을 부르는 곳: templates/AdminNotificationsTemplate.tsx ("발송 내역" 탭)
 * - 본보기: organisms/AdminPaymentTable.tsx (#45 · #53 — 관리 칸 오른쪽 고정)
 *
 * [Client Component]
 * - ★ 변경 (#102): 고른 줄 · 상세 · 처리 중 상태를 기억(useState, useRef)해서 브라우저 코드입니다. (맨 위 "use client")
 * ─────────────────────────────────────────────────────────────
 */

"use client";

// useRef: 늦게 온 결과 · 두 번 누르기를 막는 표시, useState: 고른 줄 · 처리 중
import { useRef, useState } from "react";
import {
  loadNotificationDeliveryAction,
  resendNotificationDeliveryAction,
} from "@/features/admin/actions/admin-notification-actions";

// 채널·발송 상태 이름표(값)와 발송 한 줄의 모양(type)
import {
  adminNotificationChannelLabels,
  adminNotificationStatusLabels,
  type AdminNotificationDelivery,
  type AdminNotificationDeliveryDetail,
} from "@/features/admin/types/admin-notification";

// 받는 값: deliveries = 발송 목록, apiConnected = 서버 목록인지 (★ 변경 #102)
type AdminNotificationDeliveryTableProps = Readonly<{
  deliveries: AdminNotificationDelivery[];
  apiConnected: boolean;
}>;

// 표 칸 이름 (Figma 14 순서)
const columnTitles = [
  "생성 일시",
  "수신자",
  "채널",
  "발송 상태",
  "실패 원인",
  "최종 성공 시각",
  "관리",
];

// 알약 공통 모양 / 진한 알약(실패·건너뜀) / 테두리 알약
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;

// ★ 변경 (2026-12-11 — 9너비 측정): "관리"([상세]) 칸을 오른쪽에 고정 (결제·환불 · 공지 표와 같은 방식, #45)
//   예전: 고정이 없어 1152px 이하에서 [상세] 가 가로 스크롤 칸 밖으로 밀려 표를 옆으로 밀어야 보였음
//   몸통 칸 배경은 줄마다 하나만 고름 (상세가 열린 줄 bg-subtle, 아니면 bg-surface) — 뒤로 밀린 글자가 비치지 않게
const actionHeaderClassName =
  "sticky right-0 z-20 bg-subtle px-3 py-3 text-label-13 font-bold whitespace-nowrap shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";
const actionCellClassName =
  "sticky right-0 z-10 px-3 py-3 whitespace-nowrap shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";

// 이름 붙여 내보내기
export function AdminNotificationDeliveryTable({
  deliveries,
  apiConnected,
}: AdminNotificationDeliveryTableProps) {
  const [selection, setSelection] = useState<{
    id: string;
    detail?: AdminNotificationDeliveryDetail;
    message?: string;
    resendFeedback?: { ok: boolean; message: string };
  } | null>(null);
  // ★ 변경 (#102): 마지막으로 누른 [상세] 번호 (늦게 온 옛 결과를 버리려고)
  const requestId = useRef(0);
  // 발송 상태 재확인이 진행 중인지 (화면이 다시 그려지기 전에 또 눌러도 막으려고 ref 로)
  const resendInFlight = useRef(false);
  const [resending, setResending] = useState(false);
  // 임시 목록이면 상세 칸을 보여 주지 않음
  const visibleSelection = apiConnected ? selection : null;

  // ★ 변경 (2026-12-11, #102 · PR #103 리뷰): [발송 상태 재확인] — 가능한 건만 · 처리 중이면 무시
  //   확인 창: 발송 이력을 성공으로 바꾸는 관리자 조치라 한 번 더 확인
  async function resendDetail(detail: AdminNotificationDeliveryDetail) {
    if (!detail.canResend || resendInFlight.current) return;
    if (
      !window.confirm(
        "이 앱 알림의 발송 상태를 다시 확인하시겠습니까? 기존 알림이 있으면 발송 이력을 성공으로 바꿉니다.",
      )
    )
      return;

    resendInFlight.current = true;
    setResending(true);
    setSelection({ id: detail.id, detail });
    try {
      const result = await resendNotificationDeliveryAction(detail.id);
      setSelection({
        id: detail.id,
        detail: result.data ?? detail,
        resendFeedback: {
          ok: result.ok,
          message: result.ok
            ? "기존 알림을 확인해 발송 이력을 성공으로 갱신했습니다."
            : result.message,
        },
      });
    } catch {
      setSelection({
        id: detail.id,
        detail,
        resendFeedback: { ok: false, message: "발송 상태를 재확인하지 못했습니다." },
      });
    } finally {
      resendInFlight.current = false;
      setResending(false);
    }
  }

  // ★ 변경 (2026-12-11, #102): [상세] — 발송 상태 재확인 중이면 무시, 마지막에 누른 줄의 결과만 보여 줌
  async function showDetail(id: string) {
    if (resendInFlight.current) return;
    const request = ++requestId.current;
    setSelection({ id });
    try {
      const result = await loadNotificationDeliveryAction(id);
      if (request !== requestId.current) return;
      setSelection(
        result.ok
          ? { id, detail: result.data }
          : { id, message: result.message ?? "알림 발송 상세 정보를 불러오지 못했습니다." },
      );
    } catch {
      if (request === requestId.current) {
        setSelection({ id, message: "알림 발송 상세 정보를 불러오지 못했습니다." });
      }
    }
  }

  return (
    // 흰 카드 상자 + 영역 이름(아래 h2)
    <section
      aria-labelledby="admin-notification-delivery-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      <h2 id="admin-notification-delivery-title" className="mb-4 text-body-15 font-bold text-ink">
        알림 발송 내역
      </h2>
      {/* ★ 변경 (2026-12-11): 768px 미만에서만 안내 (결제·환불 표와 같은 문장). 넓은 화면은 관리 칸이 고정이라 숨김 */}
      <p className="mb-2 text-label-12 text-muted md:hidden">
        오른쪽 관리 칸은 화면에 고정되어 있어요. 앞쪽 칸은 표를 옆으로 밀면 볼 수 있어요.
      </p>
      {/* 넘치면 표만 옆으로 스크롤. ★ 변경 (2026-12-11): 관리 칸은 sticky 로 오른쪽에 남음 */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-label-14 text-ink">
          {/* 머리줄: 연한 배경 */}
          <thead className="bg-subtle">
            <tr>
              {/* 칸 이름마다 th 하나 */}
              {columnTitles.map((columnTitle) => (
                <th
                  key={columnTitle}
                  scope="col"
                  className={
                    // ★ 변경 (2026-12-11): "관리" 칸만 오른쪽 고정
                    columnTitle === "관리"
                      ? actionHeaderClassName
                      : "px-3 py-3 text-label-13 font-bold whitespace-nowrap"
                  }
                >
                  {columnTitle}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* 검색 결과가 없으면 한 줄 안내, 있으면 발송마다 한 줄 */}
            {deliveries.length === 0 ? (
              <tr>
                <td
                  colSpan={columnTitles.length}
                  className="px-3 py-6 text-center text-label-13 text-muted"
                >
                  해당하는 발송 내역이 없습니다.
                </td>
              </tr>
            ) : (
              deliveries.map((delivery) => {
                // 실패나 건너뜀이면 진한 알약 (관리자가 눈여겨볼 줄)
                const failed = delivery.status === "FAILED" || delivery.status === "SKIPPED";
                return (
                  <tr key={delivery.id} className="border-b border-border">
                    {/* 생성 일시 */}
                    <td className="px-3 py-3 whitespace-nowrap">{delivery.createdAt}</td>
                    {/* 수신자 (가짜 표시 글자) */}
                    <td className="px-3 py-3 whitespace-nowrap">{delivery.receiverLabel}</td>
                    {/* 채널 알약 (테두리) */}
                    <td className="px-3 py-3">
                      <span className={badgeNormalClassName}>
                        {adminNotificationChannelLabels[delivery.channel]}
                      </span>
                    </td>
                    {/* 발송 상태 알약: 실패·건너뜀은 진하게 */}
                    <td className="px-3 py-3">
                      <span className={failed ? badgeStrongClassName : badgeNormalClassName}>
                        {adminNotificationStatusLabels[delivery.status]}
                      </span>
                    </td>
                    {/* 실패 원인: 없으면(null) "-" (?? = 왼쪽이 없으면 오른쪽) */}
                    <td className="px-3 py-3">{delivery.failureReason ?? "-"}</td>
                    {/* 최종 성공 시각: 없으면 "-" */}
                    <td className="px-3 py-3 whitespace-nowrap">{delivery.sentAt ?? "-"}</td>
                    {/* ★ 변경 (2026-12-11): 관리 칸 오른쪽 고정 + 배경 (상세가 열린 줄은 연한 회색) */}
                    <td
                      className={`${actionCellClassName} ${visibleSelection?.id === delivery.id ? "bg-subtle" : "bg-surface"}`}
                    >
                      <button
                        type="button"
                        aria-label={`${delivery.receiverLabel} 발송 상세`}
                        aria-expanded={visibleSelection?.id === delivery.id}
                        disabled={!apiConnected || resending}
                        title={
                          apiConnected ? undefined : "임시 내역의 상세 정보는 조회할 수 없습니다."
                        }
                        className="rounded-md border border-border px-3 py-1.5 text-label-12 hover:bg-subtle disabled:opacity-40"
                        onClick={() => void showDetail(delivery.id)}
                      >
                        상세
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {/* ★ 변경 (#102): 고른 발송 건의 상세 칸 (불러오는 중 · 실패 안내 · 상세 + [발송 상태 재확인]) */}
      {visibleSelection && (
        <section
          aria-labelledby="admin-notification-delivery-detail-title"
          className="mt-4 rounded-md bg-subtle p-4"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 id="admin-notification-delivery-detail-title" className="text-label-14 font-bold">
              알림 발송 상세
            </h3>
            <button
              type="button"
              disabled={resending}
              className="text-label-13 underline"
              onClick={() => {
                requestId.current++;
                setSelection(null);
              }}
            >
              닫기
            </button>
          </div>
          {visibleSelection.detail ? (
            <>
              <DeliveryDetail delivery={visibleSelection.detail} />
              {visibleSelection.detail.canResend && (
                <button
                  type="button"
                  disabled={resending}
                  className="mt-4 rounded-md border border-border px-3 py-1.5 text-label-13 hover:bg-white disabled:opacity-40"
                  onClick={() => {
                    if (visibleSelection.detail) void resendDetail(visibleSelection.detail);
                  }}
                >
                  {resending ? "처리 중…" : "발송 상태 재확인"}
                </button>
              )}
              {visibleSelection.resendFeedback && (
                <p
                  role={visibleSelection.resendFeedback.ok ? "status" : "alert"}
                  className="mt-3 text-label-13"
                >
                  {visibleSelection.resendFeedback.message}
                </p>
              )}
            </>
          ) : (
            <p role="status" className="mt-3 text-label-13 text-muted">
              {visibleSelection.message ?? "알림 발송 상세 정보를 불러오는 중입니다."}
            </p>
          )}
        </section>
      )}

      {/* 총 건수 = 지금 보이는 발송 수 */}
      <p className="mt-4 text-label-13 text-muted">총 {deliveries.length}건</p>
    </section>
  );
}

// ★ 변경 (2026-12-11, #102): 상세 칸 안의 이름표/값 목록 (값이 없으면 "—")
function DeliveryDetail({ delivery }: { delivery: AdminNotificationDeliveryDetail }) {
  const fields = [
    ["수신자", delivery.receiverLabel],
    ["채널", adminNotificationChannelLabels[delivery.channel]],
    ["알림 유형", delivery.typeCode],
    ["발송 상태", adminNotificationStatusLabels[delivery.status]],
    ["실패 원인", delivery.failureReason],
    ["생성 일시", delivery.createdAt],
    ["최종 성공 시각", delivery.sentAt],
    ["수정 일시", delivery.updatedAt],
  ];
  return (
    <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-label-13">
      {fields.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="font-bold">{label}</dt>
          <dd className="wrap-anywhere">{value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
