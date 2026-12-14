/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminDashboardApplicationTable.tsx
 * 화면: 관리자 대시보드 (/) 왼쪽 "사찰 운영자 신청" 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 최근 사찰 운영자 신청 4건을 짧은 표로 보여 줍니다. 전체 목록·검토는 운영자 및 사찰 관리 화면에서 합니다.
 *
 * [화면 배치 — Figma 왼쪽 가운데]
 * - 칸: 신청인 / 신청일 / API 확인 결과 / 관리자 승인 / [검토]
 * - [검토] 와 아래 "사찰 운영자 신청 관리에서 전체 보기" 는 /operators 로 이동 (검토 칸이 거기 있음)
 *   ★ 변경 (2026-12-14, #111): 서버 목록이면 [검토] → /operators?application=<번호>#admin-operator-application-review
 *   (그 신청의 검토 칸이 바로 열림). 예전에는 [검토] 4개가 모두 같은 /operators 첫 화면으로 가서 어떤 신청인지 다시 찾아야 했음
 * - ★ 변경 (#111): 순서 = 처리할 일(대기) 먼저, 같은 상태끼리는 받은 순서(최근 신청이 위)
 * - Figma 손글씨: "등록번호 확인 후 관리자 승인으로 결정" → #20 과 같은 흐름 (API 확인 결과를 보고 관리자가 승인·반려)
 *
 * [값의 출처]
 * - ★ 변경 (#111): 관리자 API 입점 신청 목록 (page.tsx 가 받음). 못 받으면 예전처럼 임시 데이터 + 안내 한 줄
 * - API 확인 결과는 DDL 2가지(조회 실패 · 고유번호 미지원)만. Figma 의 "확인 중 · 정보 불일치"는 DDL 에 없음 (#20 과 같은 판단, 확인 필요)
 * - 배지 모양도 #20 과 같게: 조회 실패·대기 = 진하게, 나머지 = 테두리
 *
 * [작동 순서]
 * 1) page.tsx 가 신청 목록을 넘겨줍니다. (이미 최근 신청이 위)
 * 2) 앞 4개만 그림 (Figma 줄 수)
 *
 * [연결점]
 * - 가져다 쓰는 것: Link, 신청 타입·이름표 (types/admin-operator-application.ts)
 * - 이 부품을 부르는 곳: src/app/(admin)/page.tsx
 * - 본보기: organisms/AdminOperatorApplicationTable.tsx (#20)
 *
 * [Server Component]
 * - 'use client' 없음. [검토] 는 버튼이 아니라 이동 링크입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 페이지 이동 링크
import Link from "next/link";
// 신청 모양(type)과 이름표 2개
import {
  adminApiFailureTypeLabels,
  adminApprovalStatusLabels,
  type AdminOperatorApplication,
} from "@/features/admin/types/admin-operator-application";

// 받는 값: 운영자 신청 목록 · ★ 변경 (#111): 서버 목록인지 · 서버 실패 안내(없으면 null)
type AdminDashboardApplicationTableProps = Readonly<{
  applications: AdminOperatorApplication[];
  apiConnected: boolean;
  notice: string | null;
}>;

// 표 칸 이름 (Figma 순서, 마지막 빈 칸은 [검토])
const columnTitles = ["신청인", "신청일", "API 확인 결과", "관리자 승인", ""];

// 보여 줄 최대 줄 수 (Figma 4줄)
const MAX_ROWS = 4;

// 배지 모양 (운영자 신청 표 #20 과 같음)
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;

const actionHeaderClassName =
  "sticky right-0 z-20 bg-subtle px-3 py-3 text-label-13 font-bold whitespace-nowrap shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";
const actionCellClassName =
  "sticky right-0 z-10 bg-surface px-3 py-3 text-right shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";

// 이름 붙여 내보내기
export function AdminDashboardApplicationTable({
  applications,
  apiConnected,
  notice,
}: AdminDashboardApplicationTableProps) {
  // ★ 변경 (#111): 대기(PENDING) 먼저 — 대시보드에서 처리할 일을 바로 보이게. sort 는 같은 값끼리 원래 순서를 지킴
  const rows = [...applications]
    .sort((a, b) => Number(b.status === "PENDING") - Number(a.status === "PENDING"))
    .slice(0, MAX_ROWS);
  return (
    // 흰 카드 상자 + 영역 이름
    <section
      aria-labelledby="admin-dashboard-application-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자) */}
      <h2 id="admin-dashboard-application-title" className="mb-4 text-body-15 font-bold text-ink">
        사찰 운영자 신청
      </h2>

      {/* ★ 변경 (#111): 서버에서 못 받았을 때 안내 (다른 화면과 같은 공용 문장) */}
      {notice && (
        <p role="status" className="mb-3 text-label-13 text-muted">
          {notice}
        </p>
      )}
      <p className="mb-2 text-label-12 text-muted md:hidden">
        오른쪽 관리 칸은 화면에 고정되어 있어요. 앞쪽 칸은 표를 옆으로 밀면 볼 수 있어요.
      </p>
      <div className="relative overflow-x-auto">
        <table className="w-full text-left text-label-14 text-ink">
          <thead className="bg-subtle">
            <tr>
              {columnTitles.map((title) => (
                <th
                  key={title || "action"}
                  scope="col"
                  className={
                    title === ""
                      ? actionHeaderClassName
                      : "px-3 py-3 text-label-13 font-bold whitespace-nowrap"
                  }
                >
                  {title || <span className="sr-only">관리</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((application) => (
              <tr key={application.id} className="border-b border-border">
                {/* 신청인: 대표자명 (★ 변경 #122: 운영자 번호 대신) */}
                <td className="px-3 py-3 whitespace-nowrap">{application.representativeName}</td>
                {/* 신청일 (DDL createdAt) */}
                <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                  {application.createdAt}
                </td>
                {/* API 확인 결과: 조회 실패면 진하게 */}
                <td className="px-3 py-3">
                  <span
                    className={
                      application.apiFailureType === "API_ERROR"
                        ? badgeStrongClassName
                        : badgeNormalClassName
                    }
                  >
                    {adminApiFailureTypeLabels[application.apiFailureType]}
                  </span>
                </td>
                {/* 관리자 승인: 대기면 진하게 (처리할 일) */}
                <td className="px-3 py-3">
                  <span
                    className={
                      application.status === "PENDING" ? badgeStrongClassName : badgeNormalClassName
                    }
                  >
                    {adminApprovalStatusLabels[application.status]}
                  </span>
                </td>
                <td className={actionCellClassName}>
                  {/* ★ 변경 (#111): 서버 목록이면 그 신청의 검토 칸으로, 임시 목록이면 목록 첫 화면 (임시 번호는 서버에 없음) */}
                  <Link
                    href={
                      apiConnected
                        ? `/operators?application=${encodeURIComponent(application.id)}#admin-operator-application-review`
                        : "/operators"
                    }
                    aria-label={`${application.representativeName} 신청 검토하러 가기`}
                    className="inline-block rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink hover:bg-subtle"
                  >
                    검토
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 아래 링크 (Figma 글자) */}
      <Link
        href="/operators"
        className="mt-3 inline-block text-label-13 text-muted underline-offset-4 hover:underline"
      >
        사찰 운영자 신청 관리에서 전체 보기
      </Link>
    </section>
  );
}
