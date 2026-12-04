/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminNotificationDeliveryTable.tsx
 * 화면: 알림 관리의 "알림 발송 내역" 표 (Figma 14)
 * ─────────────────────────────────────────────────────────────
 *
 * ★ 변경 (2026-12-01, Claude — #58 작은 수정): 설명 블록에 [작동 순서]·[연결점]·[Server/Client] 를 더하고 줄마다 주석을 채움. 코드는 그대로
 *
 * [이 파일은 무엇인가]
 * - 발송 한 줄을 표로 보여 주기만 합니다. 재발송 버튼은 없습니다.
 *   (Figma 메모: 재발송 기능은 이번 범위에서 제외)
 * - 실패·건너뜀 이 아니면 실패 원인은 "-" 입니다. 성공 시각이 없으면 "-" 입니다.
 *
 * [작동 순서]
 * 1) 묶음 부품이 검색으로 걸러진 발송 목록을 넘겨줍니다.
 * 2) .map() 으로 줄을 그림. 채널·상태 코드는 이름표로 한글, 실패·건너뜀은 진한 알약
 *
 * [연결점]
 * - 가져다 쓰는 것: 채널·상태 이름표와 발송 한 줄의 모양 (types/admin-notification.ts)
 * - 이 부품을 부르는 곳: templates/AdminNotificationsTemplate.tsx ("발송 내역" 탭)
 * - 본보기: organisms/AdminBookingTable.tsx (#41 — 조회 전용 표)
 *
 * [Server / Client]
 * - 'use client' 없음. 함수도 받지 않고 그리기만 합니다. (묶음 부품 안에서 불려 함께 그려짐)
 * ─────────────────────────────────────────────────────────────
 */

// 채널·발송 상태 이름표(값)와 발송 한 줄의 모양(type)
import {
  adminNotificationChannelLabels,
  adminNotificationStatusLabels,
  type AdminNotificationDelivery,
} from "@/features/admin/types/admin-notification";

// 받는 값: deliveries = 발송 목록
type AdminNotificationDeliveryTableProps = Readonly<{
  deliveries: AdminNotificationDelivery[];
}>;

// 표 칸 이름 (Figma 14 순서)
const columnTitles = ["생성 일시", "수신자", "채널", "발송 상태", "실패 원인", "최종 성공 시각"];

// 알약 공통 모양 / 진한 알약(실패·건너뜀) / 테두리 알약
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;

// 이름 붙여 내보내기
export function AdminNotificationDeliveryTable({
  deliveries,
}: AdminNotificationDeliveryTableProps) {
  return (
    // 흰 카드 상자 + 영역 이름(아래 h2)
    <section
      aria-labelledby="admin-notification-delivery-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자 + "조회 전용") */}
      <h2 id="admin-notification-delivery-title" className="mb-4 text-body-15 font-bold text-ink">
        알림 발송 내역 (조회 전용)
      </h2>
      {/* 넘치면 표만 옆으로 스크롤 */}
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
                  className="px-3 py-3 text-label-13 font-bold whitespace-nowrap"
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
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {/* 총 건수 = 지금 보이는 발송 수 */}
      <p className="mt-4 text-label-13 text-muted">총 {deliveries.length}건</p>
    </section>
  );
}
