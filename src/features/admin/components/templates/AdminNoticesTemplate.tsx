/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminNoticesTemplate.tsx
 * 화면: 관리자 공지 관리 (/notices) 의 "공지 목록" 묶음 (고정 상태를 기억하는 곳)
 * ─────────────────────────────────────────────────────────────
 *
 * ★ 변경 (#117): 상단 고정을 1차에서 빼면서 기억 상자(useState)와 고정 정렬을 없앴습니다.
 *   이제 서버에서 받은 공지 목록(최근 순)을 표에 그대로 넘기는 Server Component 입니다.
 *   아래 설명 중 고정·기억 상자 내용은 1차 이전 기준입니다.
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

// 공지 한 개 모양 (모양만 쓰므로 import type)
import type { AdminNotice } from "@/features/admin/types/admin-notice";
// 공지 목록 표
import { AdminNoticeTable } from "@/features/admin/components/organisms/AdminNoticeTable";

// 이 부품이 받는 값: notices = 걸러진 공지 목록(최근 순), searchSuffix = 지금 검색 조건 글자
type AdminNoticesTemplateProps = Readonly<{
  notices: AdminNotice[];
  searchSuffix: string;
}>;

export function AdminNoticesTemplate({ notices, searchSuffix }: AdminNoticesTemplateProps) {
  return <AdminNoticeTable notices={notices} searchSuffix={searchSuffix} />;
}
