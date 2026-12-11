/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/utils/admin-payment-date-time.ts  (★ 새 파일 2026-12-11, #106)
 * 하는 일: 결제 서비스가 준 시각(거래 시각 · 환불 수정 시각)을 한국 시간 "2026.12.10 14:40" 으로 바꿈
 * ─────────────────────────────────────────────────────────────
 *
 * [왜 따로 뺐나]
 * - 예전에는 api/admin-payment-api.ts 안에만 있었습니다(거래 시각용).
 * - 환불 상세(api/admin-refund-api.ts)의 수정 시각도 같은 규칙으로 바꿔야 해서, 두 파일이 함께 쓰도록 이 파일로 옮겼습니다.
 *   (코드 내용은 옮기기 전과 같음)
 *
 * [바꾸는 규칙]
 * 1) "2026-12-10" 처럼 날짜만 → "2026.12.10"
 * 2) 시간대 표시(Z · +09:00)가 없는 날짜 시각 → UTC 로 봄
 *    (결제 서비스는 UTC 로 실행되고 시각을 LocalDateTime 으로 보내 시간대가 빠질 수 있음)
 * 3) 시간대가 있는 값 → 그대로 읽어 한국 시간으로
 * 4) 그 밖(글자가 아님 · 빈 글자 · 읽을 수 없음) → undefined (화면에서는 "—")
 * ─────────────────────────────────────────────────────────────
 */

// 한국 시간 · 24시간제로 연 · 월 · 일 · 시 · 분을 꺼내는 도구
const SEOUL_DATE_TIME = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
// 끝에 시간대(Z 또는 +09:00)가 붙은 날짜 시각
const HAS_OFFSET = /T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$/;
// 시간대가 없는 날짜 시각 (UTC 로 봄)
const UTC_DATE_TIME_WITHOUT_OFFSET = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/;
// 날짜만
const PLAIN_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

// 서버 시각 → "2026.12.10 14:40" (못 바꾸면 undefined)
export function formatPaymentSeoulDateTime(value: unknown): string | undefined {
  if (typeof value !== "string" || !value) return undefined;
  // 1) 날짜만
  const dateOnly = PLAIN_DATE.exec(value);
  if (dateOnly) {
    return `${dateOnly[1]}.${dateOnly[2]}.${dateOnly[3]}`;
  }
  // 2) 시간대가 없으면 끝에 Z(UTC)를 붙임
  const timestamp = UTC_DATE_TIME_WITHOUT_OFFSET.test(value)
    ? `${value.replace(" ", "T")}Z`
    : value;
  // 3) 그래도 시간대가 없으면 읽지 않음
  if (!HAS_OFFSET.test(timestamp)) return undefined;
  const parsed = new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) return undefined;
  // 한국 시간 조각을 꺼내 "연.월.일 시:분" 으로 붙임
  const parts = SEOUL_DATE_TIME.formatToParts(parsed);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")}.${part("month")}.${part("day")} ${part("hour")}:${part("minute")}`;
}
