/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminNoticesTemplate.tsx
 * 화면: 관리자 공지 관리 (/notices) 의 "공지 목록" 묶음 (고정 상태를 기억하는 곳)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 공지 목록 표를 감싸고, 각 공지의 "상단 고정" 여부를 이 파일 한 곳에서만 기억합니다. (학교 비유: 선생님)
 *   표는 [상단 고정]/[고정 해제]가 눌리면 알리기만 합니다.
 * - 고정된 공지가 표 맨 위에 오도록 정렬합니다. (Figma: 고정 공지가 위, 메모 "고정 공지는 목록 맨 위에도 노출")
 * - 바뀐 고정은 화면 안에서만 기억합니다 (새로고침하면 처음으로). 저장 없음 — API 확정 후
 * - ★ 변경 (2026-12-04, Admin #10): 페이지가 만든 검색 조건 글자(searchSuffix)를 표에 그대로 건네줍니다. (작성·수정 링크에 붙음 — 기억하지 않고 전달만)
 *
 * [정하지 않은 것 — 팀 결정 필요 (Figma 메모)]
 * - 고정 개수 제한: DDL boardTypes.maxPinCount(기본 5, 0~10)가 있지만 Figma 는 "제한 여부는 팀 결정 필요" → 지금은 제한하지 않음
 * - 새로 고정할 때 종료일: 작성·수정 화면에서 정함 → 여기서는 종료일 없이(= 계속) 고정
 *
 * [작동 순서]
 * 1) 페이지가 공지 목록을 notices 로 넘겨줍니다.
 * 2) useState 로 공지 목록을 기억 상자에 담습니다 (처음 값 = 받은 목록)
 * 3) [상단 고정]/[고정 해제] → handleTogglePin 이 그 공지의 pinned 를 뒤집고, 해제하면 종료일도 지움
 * 4) 고정이 앞, 같은 묶음 안에서는 작성일이 늦은 것이 앞으로 정렬해서 표에 넘김
 *
 * [연결점]
 * - 가져다 쓰는 것: useState, AdminNotice 타입, AdminNoticeTable
 * - 이 부품을 부르는 것: src/app/(admin)/notices/page.tsx
 * - 본보기: templates/AdminProgramsTemplate.tsx (#40)
 *
 * [Client Component]
 * - "use client": 기억 상자(useState)와 클릭 반응은 브라우저에서만 되므로. 이 화면에서 이 파일 하나뿐입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 Client Component 라는 표시 (맨 위 코드 줄)
"use client";

// 기억 상자
import { useState } from "react";
// 공지 모양
import type { AdminNotice } from "@/features/admin/types/admin-notice";
// 공지 목록 표
import { AdminNoticeTable } from "@/features/admin/components/organisms/AdminNoticeTable";

// 받는 값: notices = 공지 목록
type AdminNoticesTemplateProps = Readonly<{
  notices: AdminNotice[];
  // ★ 변경 (2026-12-04, Admin #10): 지금 검색 조건을 주소 뒤 글자로 ("?keyword=…" 또는 "") — 표에 그대로 넘김
  searchSuffix: string;
}>;

// 이름 붙여 내보내기
export function AdminNoticesTemplate({ notices, searchSuffix }: AdminNoticesTemplateProps) {
  // 공지 목록을 기억 (고정을 바꾸면 이 목록을 새로 만들어 넣음)
  const [noticeList, setNoticeList] = useState<AdminNotice[]>(notices);

  // [상단 고정]/[고정 해제]가 눌리면: 그 공지만 pinned 를 뒤집은 새 목록으로 바꿈
  function handleTogglePin(target: AdminNotice) {
    setNoticeList((current) =>
      current.map((notice) =>
        notice.id === target.id
          ? // 고정 → 해제면 종료일도 지움 / 해제 → 고정이면 종료일 없이(계속) 고정
            { ...notice, pinned: !notice.pinned, pinnedUntil: undefined }
          : notice,
      ),
    );
  }

  // 표에 넘길 순서: 고정이 앞, 그 안에서는 작성일이 늦은 것이 앞
  // [...noticeList]: 원래 목록을 건드리지 않게 복사한 뒤 정렬
  const sortedNotices = [...noticeList].sort((a, b) => {
    // 고정 여부가 다르면 고정인 것을 앞으로
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    // "2026.11.30" 모양은 글자 순서 = 날짜 순서 → 큰 것(최신)이 앞
    return b.createdAt.localeCompare(a.createdAt);
  });

  // 표 하나만 그림
  // ★ 변경 (2026-12-04, Admin #10): searchSuffix 를 표에 전달 (작성·수정 링크 주소 뒤에 붙음)
  return (
    <AdminNoticeTable
      notices={sortedNotices}
      searchSuffix={searchSuffix}
      onTogglePin={handleTogglePin}
    />
  );
}
