/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/system/page.tsx
 * 화면: 관리자 시스템 관리 (브라우저 주소 /system)
 * ─────────────────────────────────────────────────────────────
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
 * 2) 임시 처리 이력 10줄(adminProcessHistories)을 묶음 부품에 넘김
 * 3) 탭 제목 "시스템 관리 | NIRVANA"
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminSystemTemplate (templates), adminProcessHistories (data — 임시, API 생기면 교체)
 * - 이 파일을 부르는 것: Next.js (주소 /system)
 * - 본보기: src/app/(admin)/community/page.tsx (#63)
 *
 * [Server Component]
 * - 'use client' 없음. 검색 반응은 AdminSystemTemplate 안에서만.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// 검색줄 + 처리 이력 표 묶음 (유일한 Client Component)
import { AdminSystemTemplate } from "@/features/admin/components/templates/AdminSystemTemplate";
// 임시 처리 이력 10줄
import { adminProcessHistories } from "@/features/admin/data/admin-system-histories";

// 탭 제목: "시스템 관리 | NIRVANA"
export const metadata: Metadata = {
  title: "시스템 관리",
};

// 아래 규칙 안내 (Figma 아래 메모를 화면용으로 + DDL 과 다른 점)
const ruleNotes = [
  "주요 처리 이력은 조회만 합니다. 오류·장애 현황은 관리자 화면에서 빼고 서버 모니터링 도구로 확인합니다 (Figma 메모)",
  "예약 = bookingStatusHistories, 결제·환불 = paymentTransactions, 신고 숨김 = reportTargets 에서 가져옵니다. 결과는 변경 후 상태입니다",
  "Figma 구분 '권한 변경'은 DB 에 기록할 표가 없어 넣지 않았습니다. 결제·환불은 DB 에 처리자 칸이 없어 '-' 입니다 — 팀 확인 필요",
  "여러 서비스의 기록을 한꺼번에 주는 API 가 아직 없습니다. 지금은 임시 데이터이고, 검색은 화면 안에서만 거릅니다 — 팀 확인 필요",
];

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page
export default function AdminSystemPage() {
  return (
    // 본문: 여백 32px, 위에서 아래로(사이 24px) — 다른 관리자 화면과 같음
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (Figma 글자 "시스템 관리") */}
      <h1 className="text-display-30 font-bold text-ink">시스템 관리</h1>

      {/* 검색줄 + 처리 이력 표 */}
      <AdminSystemTemplate histories={adminProcessHistories} />

      {/* 규칙 안내 (Figma 회색 메모) */}
      <ul className="flex flex-col gap-1 text-label-12 text-muted">
        {ruleNotes.map((note) => (
          <li key={note}>· {note}</li>
        ))}
      </ul>
    </main>
  );
}
