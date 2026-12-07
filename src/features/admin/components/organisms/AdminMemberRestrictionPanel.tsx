/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminMemberRestrictionPanel.tsx
 * 화면: 관리자 회원 관리 (/members) 오른쪽의 "이용 제한 / 해제" 칸
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 목록에서 고른 회원 한 명의 정보를 보여 주고, 이용 제한 사유·메모를 입력하는 칸입니다.
 * - 회원을 아직 고르지 않았으면 "목록에서 회원을 선택하세요" 안내만 보여 줍니다.
 * - ★ 변경 (새 Admin #34): [제한 해제] [이용 제한 적용]은 저장 API 연결 전까지 비활성화하고 이유를 안내합니다.
 *
 * [왜 organisms 인가]
 * - 대상 회원 정보 + 사유 고르기 + 메모 + 버튼이 모인 "이용 제한"이라는 독립된 큰 덩어리이기 때문입니다.
 *
 * [화면 배치 — Figma "3. 회원 관리" 오른쪽]
 * - 제목 "이용 제한 / 해제"
 * - 회색 상자: 대상 회원 (이메일 · 이름 / 현재 상태 · 마지막 로그인 / 탈퇴 대기면 탈퇴 요청일)
 * - 제한 사유 목록 (하나 고르기) → 메모 입력칸 → 버튼 2개
 *
 * [작동 순서]
 * 1) 묶음 부품(templates/AdminMembersTemplate.tsx)이 "지금 고른 회원"을 member 로 넘겨줍니다. — 5번 단계
 *      아무도 안 골랐으면 member = null (null = "아무것도 없음")
 * 2) member 가 null 이면 안내 글만 보여 줍니다.
 * 3) member 가 있으면 그 회원의 정보와 입력칸을 보여 줍니다.
 * 4) 다른 회원을 고르면 key={member.id} 덕분에 입력칸(사유·메모)이 새로 비워집니다.
 *    (key 가 바뀌면 React가 "다른 것"으로 보고 처음부터 다시 그리기 때문)
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminMember 타입 (src/features/admin/types/admin-member.ts)
 * - 이 부품을 부르는 것: src/features/admin/components/templates/AdminMembersTemplate.tsx — 5번 단계
 * - 제한 사유 문구: Figma 목록의 앞 3개를 그대로 옮긴 임시 값. 실제 사유 목록은 팀 확인 필요
 *   (Figma 4번 이후 줄은 "스팸, 광고 게시"가 반복된 자리 채움이라 넣지 않았습니다)
 * - 쓰는 디자인 이름: bg-surface, bg-subtle, border-border, text-ink, text-muted, bg-primary, text-white,
 *   text-body-15, text-label-12, text-label-13, text-label-14, rounded-xl, rounded-md (globals.css)
 *
 * [Server / Client]
 * - 이 파일에는 'use client' 가 없습니다. 받은 회원을 그리기만 하기 때문입니다.
 * - 다만 'use client' 가 있는 묶음 부품(5번)이 불러 쓰므로, 실제로는 브라우저에서도 함께 그려집니다.
 * ─────────────────────────────────────────────────────────────
 */

// 회원 한 명의 "모양(타입)" + ★ 변경 (2026-11-30): 계정 상태가 DDL 영어 코드라 한글 이름표(adminMemberStatusLabels)도 가져옴
import type { Ref } from "react";
import { adminMemberStatusLabels, type AdminMember } from "@/features/admin/types/admin-member";

// 이 부품이 받는 값(props)의 모양
// member: 지금 고른 회원. 아무도 안 골랐으면 null
// AdminMember | null → "AdminMember 이거나, 또는 null(없음)" 이라는 뜻
type AdminMemberRestrictionPanelProps = Readonly<{
  member: AdminMember | null;
  headingRef: Ref<HTMLHeadingElement>;
}>;

// 제한 사유 목록 (Figma 앞 3개, 임시 문구)
const restrictionReasons = [
  "1. 신고 누적 (숨김 처리된 게시글이 많은 경우)",
  "2. 욕설, 비방, 혐오 표현",
  "3. 스팸, 광고 게시",
];

// 작은 버튼 공통 모양 (회원 표의 버튼과 같은 느낌)
const buttonBaseClassName =
  "rounded-md px-4 py-2.5 text-label-14 font-bold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40";

// ★ 변경 (새 Admin #34): 마우스 안내와 보조 기술에서 쓸 저장 제한 이유입니다.
// ★ 변경 (2026-12-07 — 버튼 안내 글 정리): "관리자 API가 연결된 뒤" 는 개발 말이라 관리자용으로 바꿈 (원래: 이용 제한 저장은 관리자 API가 연결된 뒤 사용할 수 있어요.)
const restrictionUnavailable = "이용 제한 저장은 준비 중이에요.";

// 이름 붙여 내보내기: 묶음 부품에서 import { AdminMemberRestrictionPanel } 로 가져다 씁니다.
export function AdminMemberRestrictionPanel({
  member,
  headingRef,
}: AdminMemberRestrictionPanelProps) {
  return (
    // 흰 카드 상자 (검색줄·회원 표와 같은 모양)
    // section + aria-labelledby: 아래 h2 제목을 이 영역의 이름으로 (화면 읽기 프로그램용)
    // flex flex-col gap-4: 안의 내용을 위에서 아래로, 사이 간격 16px
    <section
      aria-labelledby="admin-member-restriction-title"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 */}
      <h2
        id="admin-member-restriction-title"
        ref={headingRef}
        tabIndex={-1}
        className="text-body-15 font-bold text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        이용 제한 / 해제
        {member && <span className="sr-only"> · {member.name}</span>}
      </h2>

      {/* 조건 ? A : B → member 가 null(안 고름)이면 A(안내), 있으면 B(회원 정보와 입력칸) */}
      {member === null ? (
        // 안내 글: 회색 상자 안에 흐린 글씨
        <p className="rounded-md bg-subtle p-4 text-label-13 text-muted">
          목록에서 [이용 제한] 또는 [상태 변경]을 누르면 여기에 회원이 표시됩니다.
        </p>
      ) : (
        // key={member.id}: 다른 회원을 고르면 이 안의 입력칸(사유·메모)을 새로 비움 (위 [작동 순서] 4번)
        // <> </> 대신 div 를 쓰는 이유: key 를 붙이고, 안의 내용을 세로로 쌓기 위해
        <div key={member.id} className="flex flex-col gap-4">
          {/* ── 대상 회원 정보 (회색 상자) ── */}
          <div className="rounded-md bg-subtle p-4">
            <p className="text-label-12 text-muted">대상 회원</p>
            {/* 이메일 · 이름 (굵게). break-all: 긴 이메일이 칸을 넘으면 줄을 바꿈 */}
            <p className="mt-1 text-label-14 font-bold break-all text-ink">
              {member.email} · {member.name}
            </p>
            {/* 현재 상태 · 마지막 로그인 */}
            <p className="mt-1 text-label-12 text-muted">
              {/* ★ 변경 (2026-11-30): status 는 DDL 코드(SUSPENDED 등) → 이름표로 한글("이용 제한")로 바꿔 보여 줌 */}
              현재 상태: {adminMemberStatusLabels[member.status]} · 마지막 로그인{" "}
              {member.lastLoginAt}
            </p>
            {/* 탈퇴 요청일: 값이 있을 때만(탈퇴 대기 회원) 보여 줌 */}
            {/* A && B → "A가 참일 때만 B를 그린다"는 뜻 */}
            {member.withdrawalRequestedAt && (
              <p className="mt-1 text-label-12 text-muted">
                탈퇴 요청일 {member.withdrawalRequestedAt}
              </p>
            )}
          </div>

          {/* ── 제한 사유 (하나 고르기) ── */}
          {/* fieldset: 관련 있는 입력칸들을 한 묶음으로, legend: 그 묶음의 이름표 */}
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-label-13 font-bold text-ink">제한 사유</legend>
            {/* 사유 목록을 하나씩 꺼내 고르기 칸(radio)으로 만듦 */}
            {restrictionReasons.map((reason) => (
              // label 로 감싸면 글자를 눌러도 동그라미가 골라짐
              // has-checked:...: 안의 동그라미가 골라지면 테두리를 진하게 (고른 줄이 눈에 띄게)
              <label
                key={reason}
                className="flex cursor-pointer items-center gap-2 rounded-md border border-border px-3 py-2.5 text-label-13 text-ink has-checked:border-primary"
              >
                {/* type="radio": 여러 개 중 하나만 고르는 동그라미 */}
                {/* name 이 같은 radio 끼리 "하나만 고르기" 묶음이 됨 */}
                {/* accent-primary: 동그라미 색을 팀 딥그린으로 */}
                <input
                  type="radio"
                  name="admin-member-restriction-reason"
                  value={reason}
                  className="accent-primary"
                />
                {reason}
              </label>
            ))}
          </fieldset>

          {/* ── 메모 ── */}
          <div className="flex flex-col gap-2">
            {/* htmlFor 와 textarea 의 id 가 같아야 이름표와 칸이 연결됨 */}
            <label
              htmlFor="admin-member-restriction-memo"
              className="text-label-13 font-bold text-ink"
            >
              메모
            </label>
            {/* textarea: 여러 줄 글자 입력칸. rows={3}: 처음 높이 3줄 */}
            {/* resize-none: 칸 크기를 마우스로 늘리지 못하게 (모양 유지) */}
            <textarea
              id="admin-member-restriction-memo"
              rows={3}
              className="resize-none rounded-md border border-border bg-white p-3 text-label-13 text-ink outline-none focus:border-primary"
            />
          </div>

          {/* ★ 변경 (새 Admin #34): 이용 제한과 해제에 동일한 저장 제한 설명을 연결합니다. */}
          <span id="admin-member-restriction-unavailable" className="sr-only">
            {restrictionUnavailable}
          </span>
          {/* ── 버튼 2개 ── */}
          {/* justify-end: 오른쪽 끝으로 붙임, gap-2: 버튼 사이 8px */}
          <div className="flex justify-end gap-2">
            {/* 보조 버튼: 테두리만 */}
            <button
              type="button"
              disabled
              title={restrictionUnavailable}
              aria-describedby="admin-member-restriction-unavailable"
              className={`${buttonBaseClassName} border border-border text-ink`}
            >
              제한 해제
            </button>
            {/* 주요 버튼: 딥그린 배경 + 흰 글자 (Figma 의 검은 버튼 자리) */}
            <button
              type="button"
              disabled
              title={restrictionUnavailable}
              aria-describedby="admin-member-restriction-unavailable"
              className={`${buttonBaseClassName} bg-primary text-white`}
            >
              이용 제한 적용
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
