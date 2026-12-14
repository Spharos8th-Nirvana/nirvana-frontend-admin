/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminNoticeTable.tsx
 * 화면: 관리자 공지 관리 (/notices) 의 "공지 목록" 표
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 공지를 표로 보여 주고, 줄마다 [상단 고정] / [고정 해제] 를 누르면 "이 공지 고정 바꿔 주세요!" 하고 위(묶음 부품)에 알립니다.
 *   고정 여부를 직접 기억하지 않습니다. (기억은 templates/AdminNoticesTemplate.tsx 한 곳)
 *
 * [화면 배치 — Figma "9. 공지 관리"]
 * - 제목 "공지 목록", 오른쪽 위 [+ 공지 작성]
 * - 칸: 고정(배지 또는 -) / 제목 / 게시 상태(배지) / 고정 종료일 / 작성일 / 관리([고정 해제]·[상단 고정] + [수정])
 * - 게시 상태 배지: 게시·예약·임시저장 = 테두리, 숨김 = 진하게 (Figma)
 * - 표 아래: 총 N건, 페이지 번호, 20개씩 (모양만)
 *
 * [★ 변경 — 2026-12-04 좁은 화면의 관리 칸]
 * - 폭이 768px 보다 좁으면 표가 카드보다 넓어 오른쪽 [상단 고정]·[수정]이 잘렸습니다.
 * - 관리 칸만 오른쪽에 붙여 두고, 앞 칸은 표를 옆으로 밀어 봅니다. 넓은 화면에서는 안내 글을 숨깁니다.
 *
 * [★ 변경 — 2026-12-04 접근성 2번]
 * - [수정] 링크에 aria-label 로 공지 제목을 넣어, 화면 읽기 프로그램에서 "수정"만이 아니라 어떤 공지인지 알 수 있게 했습니다.
 *
 * [★ 변경 — 공지 작성·수정 화면 추가] 두 버튼이 이제 눌립니다
 * - [+ 공지 작성]: 눌리지 않던(disabled) 버튼 → 새 탭에서 /notices/new (공지 작성) 를 여는 링크
 * - [수정]: 눌리지 않던(disabled) 버튼 → 새 탭에서 /notices/<그 공지 id>/edit (공지 수정) 를 여는 링크
 * - 새 탭인 이유: Figma 그림 이름이 "9-1. 공지 작성·수정 (새 탭)" 이기 때문입니다. (판단 — 같은 탭에서 열지는 팀 확인 필요)
 * - 링크는 글자색을 직접 받지 못해서(팀 globals.css 의 `a { color: inherit }`), 색은 바깥 <div>/<span> 이 주고 링크는 물려받습니다.
 *
 * ★ 변경 (2026-12-04, Admin #10 — 목록 복귀 때 검색 조건 유지): 두 링크 주소 끝에 지금 검색 조건(searchSuffix, 예 "?keyword=환불")을 붙입니다.
 *   작성·수정 화면이 그 조건을 받아, [취소]·위치 링크로 같은 검색 결과의 목록에 돌아오게 하려는 것입니다. 조건이 없으면 "" 라서 주소는 그대로.
 *
 * [작동 순서]
 * 1) 묶음 부품이 공지 목록(고정이 앞)과 "고정을 바꾸면 부를 함수"를 넘겨줍니다.
 * 2) .map() 으로 줄을 그림. 고정 종료일: 고정 아니면 "-", 고정인데 날짜 없으면 "계속"
 * 3) [상단 고정]/[고정 해제] → onTogglePin(그 공지)
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminNotice 타입, 이름표·숨김 글자 (types/admin-notice.ts), SelectField (팀 공용), Link (★ 변경: 새로 씀)
 * - 이 부품을 부르는 곳: templates/AdminNoticesTemplate.tsx
 * - 본보기: organisms/AdminProgramTable.tsx (#40 — 표 안 버튼으로 값 바꾸기)
 *
 * [Server / Client]
 * - 'use client' 는 없지만, onTogglePin(함수)을 받아서 Client Component(묶음 부품) 안에서만 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// ★ 변경: 화면 이동 링크 (Next.js 공용) — [+ 공지 작성]·[수정]에 씀
import Link from "next/link";
// ★ 추가 (#120): 줄마다 [삭제] 버튼 (확인 창 → 삭제 → 목록 새로 그림)
import { AdminNoticeDeleteButton } from "@/features/admin/components/molecules/AdminNoticeDeleteButton";
// 공지 모양
import type { AdminNotice } from "@/features/admin/types/admin-notice";
// 게시 상태 이름표, 숨김 글자
import {
  ADMIN_NOTICE_HIDDEN_LABEL,
  adminNoticeStatusLabels,
} from "@/features/admin/types/admin-notice";
// 팀 공용 선택칸 ("20개씩")
import SelectField from "@/shared/components/ui/SelectField";

// 받는 값: 공지 목록 / 고정을 바꾸면 부를 함수
type AdminNoticeTableProps = Readonly<{
  notices: AdminNotice[];
  // ★ 변경 (2026-12-04, Admin #10): 지금 검색 조건을 주소 뒤 글자로 ("?keyword=…" 또는 "") — 작성·수정 링크에 붙임
  searchSuffix: string;
}>;

// 표 칸 이름 (Figma 순서)
// ★ 변경 (#117): "고정"·"고정 종료일" 칸을 뺌 (고정 여부를 읽을 API 없음), "작성일" → "게시일" (API는 게시 시각만 줌)
const columnTitles = ["제목", "게시 상태", "게시일", "관리"];

// 배지 공통 모양 / 진한 배지 / 테두리 배지
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;

// 좁은 화면에서도 오른쪽 관리 칸이 카드 안에 남도록 붙임
const actionHeaderClassName =
  "sticky right-0 z-20 bg-subtle px-3 py-3 text-label-13 font-bold whitespace-nowrap shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";
const actionCellClassName =
  "sticky right-0 z-10 bg-surface px-3 py-3 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";

// 이름 붙여 내보내기
export function AdminNoticeTable({ notices, searchSuffix }: AdminNoticeTableProps) {
  return (
    // 흰 카드 상자 + 영역 이름
    <section
      aria-labelledby="admin-notice-table-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 줄: 왼쪽 "공지 목록", 오른쪽 [+ 공지 작성] */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="admin-notice-table-title" className="text-body-15 font-bold text-ink">
          공지 목록
        </h2>
        {/* ★ 변경: 눌리지 않던 버튼 → 새 탭에서 공지 작성 화면을 여는 링크 */}
        {/* 바깥 div 가 배경·글자색(흰색)을 주고, Link 는 색을 물려받으며 누르는 면을 꽉 채움 */}
        {/* target="_blank": 새 탭, rel="noopener noreferrer": 새 탭이 이 탭을 조종하지 못하게 하는 안전 설정 */}
        <div className="rounded-md bg-primary text-white hover:bg-primary-hover">
          {/* ★ 변경 (2026-12-04, Admin #10): "/notices/new" 뒤에 검색 조건을 붙임 → 작성 화면의 [취소]가 같은 목록으로 돌아옴 */}
          <Link
            href={`/notices/new${searchSuffix}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block px-4 py-2 text-label-13 font-bold"
          >
            + 공지 작성
          </Link>
        </div>
      </div>

      {/* 768px 미만에서만. 넓은 화면은 관리 칸이 이미 보이므로 안내를 숨김 */}
      <p className="mb-2 text-label-12 text-muted md:hidden">
        오른쪽 관리 칸은 화면에 고정되어 있어요. 앞쪽 칸은 표를 옆으로 밀면 볼 수 있어요.
      </p>
      {/* 넘치면 표만 옆으로 스크롤. 관리 칸은 위에 sticky 로 오른쪽에 남음 */}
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
            {notices.length === 0 && (
              <tr>
                <td
                  colSpan={columnTitles.length}
                  className="px-3 py-6 text-center text-label-13 text-muted"
                >
                  조건에 맞는 공지가 없습니다.
                </td>
              </tr>
            )}
            {notices.map((notice) => (
              <tr key={notice.id} className="border-b border-border">
                {/* 제목 (넓게) */}
                <td className="min-w-48 px-3 py-3">{notice.title}</td>
                {/* 게시 상태: 숨김이면 진하게 "숨김", 아니면 상태 이름표 (테두리) */}
                <td className="px-3 py-3">
                  <span className={notice.hidden ? badgeStrongClassName : badgeNormalClassName}>
                    {notice.hidden
                      ? ADMIN_NOTICE_HIDDEN_LABEL
                      : adminNoticeStatusLabels[notice.status]}
                  </span>
                </td>
                {/* 게시일 (★ 변경 #117: 작성일 → 게시일, 임시저장 글은 "-") */}
                <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                  {notice.publishedAt ?? "-"}
                </td>
                {/* 관리 버튼. 좁은 화면에서는 오른쪽에 붙어 있음 (★ 변경 #117: 상단 고정 버튼을 뺌) */}
                <td className={actionCellClassName}>
                  <div className="flex gap-2">
                    {/* ★ 변경 (#117): community 수정 API는 작성자 본인만 허용 → 내 공지(숨김 아님)만 [수정] 링크 */}
                    {notice.mine && !notice.hidden ? (
                      <>
                        {/* ★ 변경: 눌리지 않던 [수정] 버튼 → 새 탭에서 이 공지의 수정 화면을 여는 링크 (주소에 공지 id 가 들어감) */}
                        {/* 바깥 span 이 테두리·글자색을 주고 Link 는 물려받음 */}
                        <span className="rounded-md border border-border text-ink hover:bg-subtle">
                          {/* ★ 변경 (2026-12-04, Admin #10): 수정 주소 뒤에 검색 조건을 붙임 → 수정 화면의 [취소]·위치 링크가 같은 목록으로 */}
                          <Link
                            href={`/notices/${notice.id}/edit${searchSuffix}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${notice.title} 수정`}
                            className="block px-3 py-1.5 text-label-12 whitespace-nowrap"
                          >
                            수정
                          </Link>
                        </span>
                      </>
                    ) : (
                      <span
                        title={
                          notice.hidden
                            ? "숨김 공지는 수정할 수 없습니다."
                            : "다른 관리자가 쓴 공지입니다."
                        }
                        className="px-3 py-1.5 text-label-12 whitespace-nowrap text-muted"
                      >
                        {notice.hidden ? "숨김" : "다른 관리자"}
                      </span>
                    )}
                    {/* ★ 추가 (#120): 삭제는 작성자 본인과 ADMIN 모두 가능 → 모든 줄(다른 관리자 · 숨김 포함)에 [삭제] */}
                    <AdminNoticeDeleteButton noticeId={notice.id} noticeTitle={notice.title} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── 표 아래: 총 건수 / 페이지 번호 / 20개씩 (모양만) ── */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-label-13 text-muted">총 {notices.length}건</p>
        <nav aria-label="공지 목록 페이지" className="flex items-center gap-1">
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
        <SelectField aria-label="한 쪽에 보여 줄 공지 수" defaultValue="20" wrapperClassName="w-28">
          <option value="20">20개씩</option>
          <option value="50">50개씩</option>
          <option value="100">100개씩</option>
        </SelectField>
      </div>
    </section>
  );
}
