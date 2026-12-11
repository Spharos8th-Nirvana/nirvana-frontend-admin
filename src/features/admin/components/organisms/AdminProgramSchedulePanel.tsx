/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminProgramSchedulePanel.tsx
 * 화면: 관리자 프로그램 관리 (/programs) 오른쪽 아래의 "회차 현황 (조회)" 칸
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 고른 프로그램의 회차(날짜별 일정)마다 정원·확정·임시 확보·회차 상태를 보여 주는 조회 전용 칸입니다.
 * - 버튼이 없습니다. 보여 주기만 합니다. (회차 등록·수정·삭제는 사찰 운영자 화면에서 함 — Figma 메모)
 *
 * [왜 organisms 인가]
 * - 제목 + 작은 표가 모여 "회차 현황"이라는 한 영역을 이루므로 organisms 에 둡니다.
 *
 * [화면 배치 — Figma "5. 프로그램 관리"]
 * - 제목 "회차 현황 (조회)", 표 칸: 회차(날짜·시간) / 정원 / 확정 / 임시 확보 / 회차 상태
 *
 * [회차 상태 배지 — DDL + Figma]
 * - 활성(ACTIVE) = 테두리, 정지(SUSPENDED)·비활성(INACTIVE) = 진하게 (Figma 와 같음)
 * - 정원 마감: DDL 값이 아니라 화면에서 계산 → 활성 회차인데 확정 + 임시 확보 ≥ 정원이면 "정원 마감"(진하게)
 *   (Figma 메모: "확정 = 결제 완료 인원, 임시 확보 = 결제 대기 중 확보 인원")
 *
 * [작동 순서]
 * 1) 묶음 부품이 지금 고른 프로그램(없으면 null)을 넘겨줍니다.
 * 2) null 이면 안내 글, 회차가 없으면 "등록된 회차가 없습니다", 있으면 회차마다 줄을 그립니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminProgram, AdminProgramSchedule 타입, adminScheduleStatusLabels, adminScheduleFullLabel (types/admin-program.ts)
 * - 이 부품을 부르는 곳: templates/AdminProgramsTemplate.tsx
 * - 함께 동작하는 파일: organisms/AdminProgramTable.tsx, organisms/AdminProgramActionPanel.tsx
 *
 * [Server / Client]
 * - 'use client' 없음. 클릭 동작도 함수도 받지 않습니다. (묶음 부품 안에서 불려 함께 그려짐)
 * ─────────────────────────────────────────────────────────────
 */

// 프로그램·회차 모양
import type { AdminProgram, AdminProgramSchedule } from "@/features/admin/types/admin-program";
// 회차 상태 한글 이름표 + 정원 마감 글자
import {
  adminScheduleFullLabel,
  adminScheduleStatusLabels,
} from "@/features/admin/types/admin-program";

// 이 부품이 받는 값: program = 지금 고른 프로그램(없으면 null)
type AdminProgramSchedulePanelProps = Readonly<{
  program: AdminProgram | null;
  schedules?: AdminProgramSchedule[] | null;
  loading?: boolean;
  // ★ 변경 (2026-12-10 — PR #77 검사): 서버에서 회차를 못 불러왔는지 (true 면 "불러오지 못했습니다")
  failed?: boolean;
}>;

// 표 칸 이름 (Figma 순서)
const columnTitles = ["회차", "정원", "확정", "임시 확보", "회차 상태"];

// 배지 공통 모양
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
// 진한 배지 (정지·비활성·정원 마감)
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
// 테두리 배지 (활성)
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;

// 회차 한 개의 배지 글자와 모양을 정하는 작은 함수
// 활성 회차인데 자리가 다 찼으면 "정원 마감", 아니면 DDL 상태 글자 (활성/정지/비활성)
function scheduleBadge(schedule: AdminProgramSchedule) {
  // 확정 + 임시 확보 가 정원 이상인지 (자리가 다 찼는지)
  const isFull = schedule.confirmedCount + schedule.pendingCount >= schedule.maxCapacity;
  if (schedule.status === "ACTIVE" && isFull) {
    // 정원 마감 → 진한 배지
    return { label: adminScheduleFullLabel, className: badgeStrongClassName };
  }
  // 그 밖: 활성이면 테두리, 정지·비활성이면 진하게
  return {
    label: adminScheduleStatusLabels[schedule.status],
    className: schedule.status === "ACTIVE" ? badgeNormalClassName : badgeStrongClassName,
  };
}

// 이름 붙여 내보내기
export function AdminProgramSchedulePanel({
  program,
  schedules = null,
  loading = false,
  failed = false,
}: AdminProgramSchedulePanelProps) {
  const rows = program === null ? [] : (schedules ?? program.schedules);
  return (
    // 흰 카드 상자
    <section
      aria-labelledby="admin-program-schedule-title"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자 "회차 현황 (조회)") */}
      <h2 id="admin-program-schedule-title" className="text-body-15 font-bold text-ink">
        회차 현황 (조회)
      </h2>

      {/* 고른 프로그램 없음 → 안내 / 회차 없음 → 안내 / 있음 → 표 */}
      {program === null ? (
        <p className="rounded-md bg-subtle p-4 text-label-13 text-muted">
          프로그램을 고르면 회차 현황이 표시됩니다.
        </p>
      ) : loading ? (
        <p className="rounded-md bg-subtle p-4 text-label-13 text-muted">
          회차를 불러오는 중입니다.
        </p>
      ) : failed ? (
        // ★ 변경 (2026-12-10 — PR #77 검사): 못 불러온 것을 "회차 없음" 으로 보이지 않게 따로 안내
        <p role="status" className="rounded-md bg-subtle p-4 text-label-13 text-error">
          회차를 불러오지 못했습니다. 잠시 뒤 프로그램을 다시 골라 주세요.
        </p>
      ) : rows.length === 0 ? (
        <p className="rounded-md bg-subtle p-4 text-label-13 text-muted">등록된 회차가 없습니다.</p>
      ) : (
        // 표가 칸보다 넓으면 표만 옆으로 스크롤
        <div className="overflow-x-auto">
          {/* 숫자 칸이 많아 작은 글자(text-label-13) */}
          <table className="w-full text-left text-label-13 text-ink">
            <thead className="bg-subtle">
              <tr>
                {columnTitles.map((title) => (
                  <th key={title} scope="col" className="px-2 py-2 font-bold whitespace-nowrap">
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* 회차 한 개마다 줄 하나 */}
              {rows.map((schedule) => {
                // 배지 글자·모양 정하기 (정원 마감 계산 포함)
                const badge = scheduleBadge(schedule);
                return (
                  <tr key={schedule.id} className="border-b border-border">
                    {/* 회차: 날짜 아래 시간 (Figma 처럼 두 줄) */}
                    <td className="px-2 py-2 whitespace-nowrap">
                      {schedule.startDate}
                      <br />
                      <span className="text-muted">{schedule.startTime}</span>
                    </td>
                    {/* 정원 / 확정 / 임시 확보. tabular-nums: 숫자 폭을 같게 해서 줄 맞춤 */}
                    <td className="px-2 py-2 tabular-nums">{schedule.maxCapacity}</td>
                    <td className="px-2 py-2 tabular-nums">{schedule.confirmedCount}</td>
                    {/* 임시 확보: Figma 처럼 굵게 (결제 대기라 눈여겨볼 숫자) */}
                    <td className="px-2 py-2 font-bold tabular-nums">{schedule.pendingCount}</td>
                    {/* 회차 상태 배지 */}
                    <td className="px-2 py-2">
                      <span className={badge.className}>{badge.label}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
