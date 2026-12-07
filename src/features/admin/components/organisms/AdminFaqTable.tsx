/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminFaqTable.tsx
 * 화면: 관리자 FAQ 관리 (/faqs) 의 FAQ 표 (같은 부품을 "자주 묻는 질문 목록"과 "숨김 목록"에 두 번 씀)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - FAQ 를 표로 보여 주고, 줄마다 [숨김] 또는 [게시] 를 누르면 "이 FAQ 숨김을 바꿔 주세요!" 하고 위(묶음 부품)에 알립니다.
 *   숨김 여부를 직접 기억하지 않습니다. (기억은 templates/AdminFaqsTemplate.tsx 한 곳)
 *
 * [화면 배치 — Figma "11. QnA 관리 (자주 묻는 질문)"]
 * - 칸: 질문 / 상단 고정(고정 배지 또는 -) / 작성일 / 게시 상태(배지) / 관리([수정] + [숨김] 또는 [게시])
 * - 게시 상태 배지: 게시 = 테두리, 숨김 = 진하게 (Figma)
 * - 위쪽 목록에만 오른쪽 위 [+ FAQ 등록] (showCreate)
 * - ~~[+ FAQ 등록]·[수정] 은 작성·수정 화면(Figma 11-1, 새 탭)이 다음 Issue 라 지금은 눌리지 않음(disabled)~~
 *
 * [★ 변경 — FAQ 등록·수정 화면 추가 (2026-12-01)] 두 버튼이 이제 눌립니다 (공지 #51 과 같은 방식)
 * - [+ FAQ 등록]: 눌리지 않던(disabled) 버튼 → 새 탭에서 /faqs/new (자주 묻는 질문 작성) 를 여는 링크
 * - [수정]: 눌리지 않던(disabled) 버튼 → 새 탭에서 /faqs/<그 FAQ id>/edit (자주 묻는 질문 수정) 를 여는 링크
 * - 새 탭인 이유: Figma 그림 이름이 "11-1. 자주 묻는 질문 작성·수정 (새 탭)" 이기 때문입니다.
 * - 링크의 글자색·배경은 바깥 <div>/<span> 이 주고 링크는 물려받습니다. (#51 AdminNoticeTable 과 같은 모양)
 *
 * [작동 순서]
 * 1) 묶음 부품이 제목, FAQ 목록, "숨김을 바꾸면 부를 함수", [+ FAQ 등록] 보일지 여부를 넘겨줍니다.
 * 2) .map() 으로 줄을 그림. 숨긴 FAQ 면 버튼 글자가 [게시], 아니면 [숨김]
 * 3) 버튼 → onToggleHidden(그 FAQ)
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminFaq 타입·게시 상태 글자 (types/admin-faq.ts), SelectField (팀 공용), Link (★ 변경: 새로 씀)
 * - 이 부품을 부르는 곳: templates/AdminFaqsTemplate.tsx (두 번)
 * - 본보기: organisms/AdminNoticeTable.tsx (#48)
 *
 * [Server / Client]
 * - 'use client' 는 없지만, onToggleHidden(함수)을 받아서 Client Component(묶음 부품) 안에서만 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// ★ 변경: 화면 이동 링크 (Next.js 공용) — [+ FAQ 등록]·[수정]에 씀
import Link from "next/link";
// FAQ 모양, 게시 상태 글자
import { adminFaqVisibilityLabels, type AdminFaq } from "@/features/admin/types/admin-faq";
// 팀 공용 선택칸 ("20개씩")
import SelectField from "@/shared/components/ui/SelectField";

// 받는 값: 표 제목 / 영역 id / FAQ 목록 / 숨김을 바꾸면 부를 함수 / [+ FAQ 등록] 보일지
type AdminFaqTableProps = Readonly<{
  title: string;
  sectionId: string;
  faqs: AdminFaq[];
  onToggleHidden: (faq: AdminFaq) => void;
  showCreate?: boolean;
}>;

// 표 칸 이름 (Figma 순서. 마지막은 버튼 칸이라 이름 없음)
const columnTitles = ["질문", "상단 고정", "작성일", "게시 상태", "관리"];

// 배지 공통 모양 / 진한 배지 / 테두리 배지
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;

// 표 안 작은 버튼 모양 (disabled 면 흐리게)
const smallButtonClassName =
  "rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-40";

// ★ 변경 (2026-12-07 — 중간 폭 관리 칸 고정): 표가 넓어져도 오른쪽 "관리" 칸이 카드 안에 남도록 붙임
const actionHeaderClassName =
  "sticky right-0 z-20 bg-subtle px-3 py-3 text-label-13 font-bold whitespace-nowrap shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";
const actionCellClassName =
  "sticky right-0 z-10 bg-surface px-3 py-3 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";

// 이름 붙여 내보내기
export function AdminFaqTable({
  title,
  sectionId,
  faqs,
  onToggleHidden,
  showCreate = false,
}: AdminFaqTableProps) {
  return (
    // 흰 카드 상자 + 영역 이름 (제목과 연결)
    <section aria-labelledby={sectionId} className="rounded-xl border border-border bg-surface p-5">
      {/* 제목 줄: 왼쪽 제목, 오른쪽 [+ FAQ 등록] (위쪽 목록만) */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id={sectionId} className="text-body-15 font-bold text-ink">
          {title}
        </h2>
        {showCreate && (
          // ★ 변경: 눌리지 않던 버튼 → 새 탭에서 FAQ 등록 화면(/faqs/new)을 여는 링크
          // 바깥 div 가 배경·글자색(흰색)을 주고, Link 는 색을 물려받으며 누르는 면을 꽉 채움
          <div className="rounded-md bg-primary text-white hover:bg-primary-hover">
            {/* target="_blank": 새 탭, rel="noopener noreferrer": 새 탭이 이 탭을 조종하지 못하게 하는 안전 설정 */}
            <Link
              href="/faqs/new"
              target="_blank"
              rel="noopener noreferrer"
              className="block px-4 py-2 text-label-13 font-bold"
            >
              + FAQ 등록
            </Link>
          </div>
        )}
      </div>

      <p className="mb-2 text-label-12 text-muted md:hidden">
        오른쪽 관리 칸은 화면에 고정되어 있어요. 앞쪽 칸은 표를 옆으로 밀면 볼 수 있어요.
      </p>
      {/* 넘치면 표만 옆으로 스크롤. 관리 칸은 sticky 로 오른쪽에 남음 */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-label-14 text-ink">
          <thead className="bg-subtle">
            <tr>
              {columnTitles.map((columnTitle) => (
                <th
                  key={columnTitle}
                  scope="col"
                  className={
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
            {faqs.length === 0 ? (
              // 비었을 때 한 줄 안내 (모든 FAQ 를 옮기면 보일 수 있음)
              <tr>
                <td
                  colSpan={columnTitles.length}
                  className="px-3 py-6 text-center text-label-13 text-muted"
                >
                  해당하는 FAQ 가 없습니다.
                </td>
              </tr>
            ) : (
              faqs.map((faq) => (
                <tr key={faq.id} className="border-b border-border">
                  {/* 질문 (넓게) */}
                  <td className="min-w-48 px-3 py-3">{faq.question}</td>
                  {/* 상단 고정: 고정이면 진한 "고정" 배지, 아니면 "-" */}
                  <td className="px-3 py-3">
                    {faq.pinned ? <span className={badgeStrongClassName}>고정</span> : "-"}
                  </td>
                  {/* 작성일 */}
                  <td className="px-3 py-3 whitespace-nowrap tabular-nums">{faq.createdAt}</td>
                  {/* 게시 상태: 숨김이면 진하게, 게시면 테두리 (DDL hidden) */}
                  <td className="px-3 py-3">
                    <span className={faq.hidden ? badgeStrongClassName : badgeNormalClassName}>
                      {faq.hidden
                        ? adminFaqVisibilityLabels.hidden
                        : adminFaqVisibilityLabels.visible}
                    </span>
                  </td>
                  {/* 관리 버튼 두 개 */}
                  <td className={actionCellClassName}>
                    <div className="flex gap-2">
                      {/* ★ 변경: 눌리지 않던 [수정] 버튼 → 새 탭에서 이 FAQ 의 수정 화면을 여는 링크 (주소에 FAQ id 가 들어감) */}
                      {/* 바깥 span 이 테두리·글자색을 주고 Link 는 물려받음 */}
                      <span className="rounded-md border border-border text-ink hover:bg-subtle">
                        <Link
                          href={`/faqs/${faq.id}/edit`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block px-3 py-1.5 text-label-12 whitespace-nowrap"
                        >
                          수정
                        </Link>
                      </span>
                      {/* 숨긴 FAQ 면 [게시], 아니면 [숨김] — 누르면 위에 알림 */}
                      <button
                        type="button"
                        onClick={() => onToggleHidden(faq)}
                        className={smallButtonClassName}
                      >
                        {faq.hidden ? "게시" : "숨김"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── 표 아래: 총 건수 / 페이지 번호 / 20개씩 (모양만) ── */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-label-13 text-muted">총 {faqs.length}건</p>
        <nav aria-label={`${title} 페이지`} className="flex items-center gap-1">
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
        <SelectField
          aria-label={`${title} 한 쪽에 보여 줄 수`}
          defaultValue="20"
          wrapperClassName="w-28"
        >
          <option value="20">20개씩</option>
          <option value="50">50개씩</option>
          <option value="100">100개씩</option>
        </SelectField>
      </div>
    </section>
  );
}
