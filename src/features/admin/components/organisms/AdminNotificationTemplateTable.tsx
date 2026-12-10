/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminNotificationTemplateTable.tsx
 * 화면: 알림 관리의 "알림 템플릿 목록" 표 (Figma 13)
 * ─────────────────────────────────────────────────────────────
 *
 * ★ 변경 (2026-12-01, Claude — #58 작은 수정): 설명 블록에 [작동 순서]·[연결점]·[Server/Client] 를 더하고 줄마다 주석을 채움. 코드는 그대로
 *
 * [이 파일은 무엇인가]
 * - 템플릿을 표로 보여 줍니다. 사용 여부를 직접 기억하지 않습니다.
 * - [사용 중지]/[사용] 은 위(묶음 부품)에 "이 줄의 active 를 뒤집어 주세요" 하고 알립니다.
 * - [+ 템플릿 추가]·[수정] 은 새 탭 링크입니다. (Figma 13-1 그림 이름에 "새 탭")
 *
 * ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지)
 * - 묶음 부품이 지금 검색 조건을 주소 글자(searchSuffix, 예: "?channel=EMAIL")로 넘겨줍니다.
 *   [+ 템플릿 추가] · [수정] 링크 뒤에 붙여, 편집 화면의 [취소] · 위치 줄이 같은 검색 결과의 목록으로 돌아가게 합니다.
 *
 * [작동 순서]
 * 1) 묶음 부품(AdminNotificationsTemplate)이 검색으로 걸러진 템플릿 목록과 "사용 여부를 바꾸면 부를 함수"를 넘겨줍니다.
 * 2) .map() 으로 줄을 그림. 채널 코드(EMAIL)는 이름표로 "이메일", 사용 여부는 "사용"/"미사용" 알약
 * 3) [사용 중지]/[사용] → onToggleActive(그 템플릿). [수정] → 새 탭에서 /notifications/<id>/edit
 *
 * [연결점]
 * - 가져다 쓰는 것: Link (Next.js), 채널 이름표·템플릿 모양 (types/admin-notification.ts), SelectField (팀 공용, 쓰기만)
 * - 이 부품을 부르는 곳: templates/AdminNotificationsTemplate.tsx
 * - 본보기: organisms/AdminFaqTable.tsx (#55 — 새 탭 링크 + 화면 안 토글)
 *
 * [Server / Client]
 * - 'use client' 는 없지만, onToggleActive(함수)를 받아서 Client Component(묶음 부품) 안에서만 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// 화면 이동 링크 (Next.js 공용) — [+ 템플릿 추가]·[수정]
import Link from "next/link";
// 채널 이름표(값)와 템플릿 한 줄의 모양(type)
import {
  adminNotificationChannelLabels,
  type AdminNotificationTemplate,
} from "@/features/admin/types/admin-notification";
// 팀 공용 선택칸 ("20개씩")
import SelectField from "@/shared/components/ui/SelectField";

// 받는 값: 템플릿 목록 / 사용 여부를 바꾸면 부를 함수
// ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): + searchSuffix — 링크 뒤에 붙일 검색 조건 ("?channel=EMAIL", 조건이 없으면 "")
type AdminNotificationTemplateTableProps = Readonly<{
  templates: AdminNotificationTemplate[];
  onToggleActive: (template: AdminNotificationTemplate) => void;
  searchSuffix: string;
}>;

// 표 칸 이름 (Figma 13 순서. 마지막 "관리"는 버튼 칸)
const columnTitles = ["알림 유형", "채널", "제목", "사용 여부", "관리"];

// 알약 공통 모양 / 진한 알약(미사용) / 테두리 알약(사용·채널)
const badgeBaseClassName =
  "inline-block rounded-full px-2.5 py-0.5 text-label-12 whitespace-nowrap";
const badgeStrongClassName = `${badgeBaseClassName} bg-primary text-white`;
const badgeNormalClassName = `${badgeBaseClassName} border border-border text-ink`;
// 표 안 작은 버튼 모양 (링크에도 같은 모양을 씀)
const smallButtonClassName =
  "rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink hover:bg-subtle";

const actionHeaderClassName =
  "sticky right-0 z-20 bg-subtle px-3 py-3 text-label-13 font-bold whitespace-nowrap shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";
const actionCellClassName =
  "sticky right-0 z-10 px-3 py-3 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.35)]";

// 이름 붙여 내보내기
export function AdminNotificationTemplateTable({
  templates,
  onToggleActive,
  searchSuffix,
}: AdminNotificationTemplateTableProps) {
  return (
    // 흰 카드 상자. aria-labelledby: 아래 h2 를 이 영역 이름으로 (화면 읽기 프로그램용)
    <section
      aria-labelledby="admin-notification-template-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 줄: 왼쪽 제목, 오른쪽 [+ 템플릿 추가] */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        {/* 제목 (Figma 글자 "알림 템플릿 목록") */}
        <h2 id="admin-notification-template-title" className="text-body-15 font-bold text-ink">
          알림 템플릿 목록
        </h2>
        {/* [+ 템플릿 추가]: 새 탭에서 등록 화면. 배경·글자색은 바깥 div 가 주고 링크는 물려받음 */}
        <div className="rounded-md bg-primary text-white hover:bg-primary-hover">
          {/* target="_blank": 새 탭, rel="noopener noreferrer": 새 탭이 이 탭을 조종하지 못하게 하는 안전 설정 */}
          <Link
            href={`/notifications/new${searchSuffix}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block px-4 py-2 text-label-13 font-bold"
          >
            + 템플릿 추가
          </Link>
        </div>
      </div>
      <p className="mb-2 text-label-12 text-muted md:hidden">
        오른쪽 관리 칸은 화면에 고정되어 있어요. 앞쪽 칸은 표를 옆으로 밀면 볼 수 있어요.
      </p>

      {/* 넘치면 표만 옆으로 스크롤 */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-label-14 text-ink">
          {/* 머리줄: 연한 배경 */}
          <thead className="bg-subtle">
            <tr>
              {/* 칸 이름마다 th 하나. scope="col": 세로줄 제목이라는 표시 */}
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
            {/* 검색 결과가 없으면 한 줄 안내, 있으면 템플릿마다 한 줄 */}
            {templates.length === 0 ? (
              <tr>
                {/* colSpan: 칸 다섯 개를 하나로 합침 */}
                <td
                  colSpan={columnTitles.length}
                  className="px-3 py-6 text-center text-label-13 text-muted"
                >
                  해당하는 템플릿이 없습니다.
                </td>
              </tr>
            ) : (
              templates.map((template) => (
                // key = 화면용 번호 (겹치지 않음)
                <tr key={template.id} className="border-b border-border">
                  {/* 알림 유형 (Figma 예시 글자, 임시) */}
                  <td className="px-3 py-3 whitespace-nowrap">{template.typeCode}</td>
                  {/* 채널: EMAIL → "이메일" 테두리 알약 */}
                  <td className="px-3 py-3">
                    <span className={badgeNormalClassName}>
                      {adminNotificationChannelLabels[template.channel]}
                    </span>
                  </td>
                  {/* 제목 */}
                  <td className="px-3 py-3">{template.title}</td>
                  {/* 사용 여부: 사용 = 테두리, 미사용 = 진하게 (눈에 띄게) */}
                  <td className="px-3 py-3">
                    <span className={template.active ? badgeNormalClassName : badgeStrongClassName}>
                      {template.active ? "사용" : "미사용"}
                    </span>
                  </td>
                  {/* 관리 버튼: [수정](새 탭 링크) + [사용 중지]/[사용] */}
                  <td className={`${actionCellClassName} bg-surface`}>
                    <div className="flex flex-wrap gap-2">
                      {/* 주소에 템플릿 id 가 들어감 → 수정 화면이 그 값으로 채워짐 */}
                      {/* ★ 변경 (2026-12-06 — 알림 목록 복귀 때 검색 조건 유지): 뒤에 검색 조건을 붙임 */}
                      <Link
                        href={`/notifications/${template.id}/edit${searchSuffix}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={smallButtonClassName}
                      >
                        수정
                      </Link>
                      {/* 누르면 위에 알림 → 묶음 부품이 active 를 뒤집음 (화면 안에서만) */}
                      <button
                        type="button"
                        onClick={() => onToggleActive(template)}
                        className={smallButtonClassName}
                      >
                        {template.active ? "사용 중지" : "사용"}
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
        {/* 총 건수 = 지금 보이는(걸러진) 템플릿 수 */}
        <p className="text-label-13 text-muted">총 {templates.length}건</p>
        {/* 페이지 번호 (임시 줄이 적어 1쪽뿐, 이전·다음은 흐리게 disabled) */}
        <nav aria-label="알림 템플릿 페이지" className="flex items-center gap-1">
          <button
            type="button"
            disabled
            aria-label="이전 페이지"
            className="size-8 rounded-md border border-border text-label-13 disabled:opacity-40"
          >
            &lt;
          </button>
          {/* 지금 보고 있는 1쪽 (aria-current="page") */}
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
        {/* 한 쪽에 몇 개씩 (모양만) */}
        <SelectField
          aria-label="한 쪽에 보여 줄 템플릿 수"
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
