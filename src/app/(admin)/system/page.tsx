/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/system/page.tsx
 * 화면: 관리자 시스템 관리 (브라우저 주소 /system)
 * ─────────────────────────────────────────────────────────────
 *
 * ★ 옮김 (2026-12-04, 새 Admin #30): 원본 저장소 #78 (커밋 c7ffd3a) 의 변경을 그대로 옮김. 주소만 /admin/system → /system
 * ★ 변경 (2026-12-03, 시스템 화면 주소 검색): 주소 뒤 검색 조건(searchParams, 예 ?kind=…)을 await 로 꺼내
 *   utils/admin-list-search.ts 의 parseHistorySearch · filterHistories 로 걸러 묶음 부품에 넘깁니다. (다른 관리자 화면 7곳과 같은 방식)
 *   Next.js 16 에서 searchParams 는 Promise (page.md "Handling filtering with searchParams"). 새로고침해도 조건이 남습니다.
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /system 에 들어왔을 때 보는 "시스템 관리" 페이지입니다. (Figma "17. 시스템 관리 (처리 이력)")
 * - "조립만" 합니다: 제목 + 묶음 부품(AdminSystemTemplate: 검색줄 · 처리 이력 표) + 아래 규칙 안내
 * - 예약·결제·환불·신고 숨김 기록을 한 표에서 **읽기만** 합니다. 바꾸는 버튼은 없습니다.
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/system/page.tsx  →  /system
 * - 사이드바 "시스템 관리" 메뉴 주소와 같습니다. 이 파일이 생기기 전에는 404 였습니다.
 *
 * [작동 순서]
 * 1) 사이드바 "시스템 관리" → 루트 틀 → 관리자 틀(사이드바 강조) → 이 파일
 * 2) 임시 처리 이력 10줄(adminProcessHistories)을 주소 조건으로 걸러 묶음 부품에 넘김  ★ 변경
 * 3) 탭 제목 "시스템 관리 | NIRVANA"
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminSystemTemplate (templates), adminProcessHistories (data — 임시, API 생기면 교체)
 * - 이 파일을 부르는 것: Next.js (주소 /system)
 * - 본보기: src/app/(admin)/community/page.tsx (#63)
 *
 * [Server Component]
 * - 'use client' 없음. ★ 변경: 묶음 부품(AdminSystemTemplate)도 이제 Server Component — 이 화면에 'use client' 가 하나도 없습니다.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 검색줄 + 처리 이력 표 묶음 (★ 변경: 이제 Server Component)
import { AdminSystemTemplate } from "@/features/admin/components/templates/AdminSystemTemplate";
// 임시 처리 이력 10줄
import { adminProcessHistories } from "@/features/admin/data/admin-system-histories";
// ★ 변경 (2026-12-03, 시스템 화면 주소 검색): 주소 조건 정리 · 거르기
import { filterHistories, parseHistorySearch } from "@/features/admin/utils/admin-list-search";

// ★ 변경: Next.js 가 넘겨주는 값 — 주소 뒤 검색 조건 (Promise)
type PageProps = Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

// 탭 제목: "시스템 관리 | NIRVANA"
export const metadata: Metadata = {
  title: "시스템 관리",
};

// ★ 변경 (2026-12-08 — 화면 메모 정리 #60): 관리자에게 필요한 규칙 1줄만 화면에 남김
const ruleNotes = ["주요 처리 이력은 조회만 합니다. 결과 칸은 처리한 뒤의 상태입니다."];
// [화면에서 뺀 개발 메모 — 보관]
// - 오류 · 장애 현황은 관리자 화면에서 빼고 서버 모니터링 도구로 확인 (Figma 메모) — 요구사항 A-017 과 함께 팀 확인 질문에 있음
// - 예약 = bookingStatusHistories, 결제 · 환불 = paymentTransactions, 신고 숨김 = reportTargets 에서 가져옴. 결과는 변경 후 상태
// - Figma 구분 '권한 변경' 은 DB 에 기록할 표가 없어 넣지 않음. 결제 · 환불은 DB 에 처리자 칸이 없어 '-' — 팀 확인 필요
// - 여러 서비스의 기록을 한꺼번에 주는 API 가 아직 없음. 지금은 임시 데이터를 주소의 검색 조건으로 거름 — 팀 확인 필요

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page
// ★ 변경: async — searchParams(Promise)를 await 로 꺼내기 위해
export default async function AdminSystemPage({ searchParams }: PageProps) {
  // ★ 변경: 주소의 검색 조건 → 정리된 조건 (모르는 값은 "전체")
  const search = parseHistorySearch(await searchParams);
  // ★ 변경: 조건에 맞는 이력만 (조건이 없으면 전체 그대로)
  const histories = filterHistories(adminProcessHistories, search);

  return (
    // 본문: 여백 32px, 위에서 아래로(사이 24px) — 다른 관리자 화면과 같음
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (Figma 글자 "시스템 관리") */}
      <h1 className="text-display-30 font-bold text-ink">시스템 관리</h1>

      {/* 검색줄 + 처리 이력 표 */}
      {/* ★ 변경: 걸러진 이력 + 지금 조건 (칸에 다시 채움) */}
      <AdminSystemTemplate histories={histories} values={search} />

      {/* 규칙 안내 (Figma 회색 메모) */}
      <ul className="flex flex-col gap-1 text-label-12 text-muted">
        {ruleNotes.map((note) => (
          <li key={note}>· {note}</li>
        ))}
      </ul>
    </main>
  );
}
