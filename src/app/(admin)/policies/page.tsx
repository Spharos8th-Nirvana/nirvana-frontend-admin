/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/policies/page.tsx
 * 화면: 관리자 정책 관리 (브라우저 주소 /policies)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 관리자가 /policies 에 들어왔을 때 보는 "정책 관리" 페이지입니다. (Figma "12. 정책 관리")
 * - "조립만" 합니다: 제목 + 묶음 부품(AdminPoliciesTemplate: 신고 숨김 기준 표 + 정책 수정 칸) + 아래 규칙 안내
 *
 * [Figma 에 있지만 만들지 않은 것] — DDL로 데이터, Figma로 배치 (03_AI_RULES.md 8-7)
 * - "결제·입금 기한" 카드 (가상계좌 입금 기한 [N]시간 / 결제 대기 만료 [N]분 + [수정])
 *   → DDL 에 이 값을 저장할 설정 표가 없습니다. bookings.expiresAt 은 "신청 시각 + 3시간, 연장하지 않음 (BK-07, BK-12)",
 *     virtualAccounts.dueDate 도 같은 값입니다. Figma 메모도 "별도 설정 화면 없이 코드·설정값으로 두면 되는 것 아닌지? 이 카드를 남길지 팀 논의 필요".
 *     그래서 카드는 만들지 않고 아래 안내 글에만 적었습니다. (팀 확인 필요)
 *
 * [주소가 정해지는 원리]
 *     src/app/(admin)/policies/page.tsx  →  /policies
 * - 사이드바 "정책 관리" 메뉴 주소와 같습니다. 이 파일이 생기기 전에는 404 였습니다.
 *
 * [작동 순서]
 * 1) 사이드바 "정책 관리" → 루트 틀 → 관리자 틀(사이드바 강조) → 이 파일
 * 2) 임시 기준 3줄(adminReportThresholdPolicies)을 묶음 부품에 넘김
 * 3) 탭 제목 "정책 관리 | NIRVANA"
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminPoliciesTemplate (templates), adminReportThresholdPolicies (data — 임시, API 생기면 교체)
 * - 이 파일을 부르는 것: Next.js (주소 /policies)
 * - 함께 보는 화면: 신고 관리 /reports (#46) — 같은 기준 숫자를 씀
 * - 본보기: src/app/(admin)/faqs/page.tsx (#54)
 *
 * [★ 변경 2026-12-15 — 현재 적용 중인 예약 약관 (읽기 전용)]
 * - 정책 수정 칸 아래에 "현재 적용 중인 예약 약관" 칸(AdminBookingTermsSection)을 붙임
 * - 주소 ?programUuid=<번호> 로 적용 범위(공통 / 프로그램)를 고름. 번호 모양이 틀리면 서버에 보내지 않고 안내 글
 * - 약관 · 프로그램 목록을 동시에(Promise.all) 받음. 프로그램 목록이 실패해도 공통 약관은 보임
 * - 등록 · 수정은 관리자 약관 목록 API 가 없어 연결하지 않음 (#71 질문 2)
 *
 * [Server Component]
 * - 'use client' 없음. 클릭 반응은 AdminPoliciesTemplate 안에서만. 약관 칸의 [조회]는 브라우저 기본 GET 폼.
 * ─────────────────────────────────────────────────────────────
 */

// 탭 제목 정보 타입
import type { Metadata } from "next";
// ★ 변경 2026-12-15: 실패 종류(401 · 403 · 404 · 모양 다름)를 관리자 안내 글로 바꾸는 공통 함수
import { adminApiDetailNotice } from "@/features/admin/api/admin-api-notice";
// ★ 변경 2026-12-15: 현재 적용 중인 예약 약관 읽기 + 번호 모양 검사
import {
  getAdminBookingTerms,
  isBookingTermsUuid,
} from "@/features/admin/api/admin-booking-terms-api";
// ★ 변경 2026-12-15: 적용 범위 선택지용 프로그램 목록 (프로그램 관리 화면과 같은 함수)
import { getAdminPrograms } from "@/features/admin/api/admin-program-temple-api";
// ★ 변경 2026-12-15: 예약 약관 칸 (읽기 전용)
import { AdminBookingTermsSection } from "@/features/admin/components/organisms/AdminBookingTermsSection";
// 신고 숨김 기준 표 + 정책 수정 칸 묶음 (유일한 Client Component)
import { AdminPoliciesTemplate } from "@/features/admin/components/templates/AdminPoliciesTemplate";
// 임시 기준 3줄
import { adminReportThresholdPolicies } from "@/features/admin/data/admin-policies";
// ★ 변경 2026-12-15: 주소 ?programUuid= 값 읽기 (다른 목록 화면과 같은 함수)
import { readParam, type AdminSearchParams } from "@/features/admin/utils/admin-search-params";

// 탭 제목: "정책 관리 | NIRVANA"
export const metadata: Metadata = {
  title: "정책 관리",
};

// ★ 변경 (2026-12-07 — 화면 메모 정리): 개발 · 검토용 메모(DB 표 이름 · Figma · 팀 확인 · 임시 상태)를 화면에서 빼고,
//   관리자에게 필요한 안내만 짧게 남김. 뺀 메모는 아래 주석에 그대로 보관 (화면에는 안 보임)
// 아래 규칙 안내 (관리자용)
const ruleNotes = [
  "신고 숨김 기준은 게시글·댓글·후기마다 하나입니다. 바꾸면 수정한 관리자와 시각이 기록되고, 이미 숨겨진 글은 그때 기준이 유지됩니다.",
  "취소·환불 정책은 사찰·체험별로 사찰 운영자가 정합니다.",
];
// [화면에서 뺀 개발 메모 — 보관]
// - 숨김 기준 = DB reportThresholds, 숨김 당시 기준 = reportTargets.hiddenThreshold
// - 결제 · 입금 기한은 DB 에 설정 표가 없어 이 화면에서 안 바꿈 — 지금은 신청 후 3시간 고정 (bookings.expiresAt, 가상계좌 dueDate). 카드를 둘지 팀 논의 필요
// - 공통 취소 · 환불 기준 없음, 사찰 · 체험별 = DB cancellationPolicies (요구사항 A-014 와 다름 — API 요청서 2판 3-7)

// 이 주소의 화면. 이름 = Admin + 화면 이름 + Page
export default async function AdminPoliciesPage({
  searchParams,
}: {
  searchParams: Promise<AdminSearchParams>;
}) {
  // ★ 변경 2026-12-15 — 예약 약관 칸 데이터
  // 1) 주소의 프로그램 번호 (소문자로 맞춤 — 선택지 값과 비교하기 위해). 빈 글자 = 공통 약관
  const requestedProgram = readParam(await searchParams, "programUuid").toLowerCase();
  // 2) 번호 모양이 틀리면 서버에 보내지 않고 공통 선택 상태 + 안내 글
  const invalidProgram = requestedProgram !== "" && !isBookingTermsUuid(requestedProgram);
  const programUuid = invalidProgram ? "" : requestedProgram;
  // 3) 약관 · 프로그램 목록을 동시에 받음 (번호가 틀리면 약관은 부르지 않음 → null)
  const [terms, programs] = await Promise.all([
    invalidProgram ? null : getAdminBookingTerms(programUuid),
    getAdminPrograms(),
  ]);
  // 4) 안내 글: 성공이면 null, 실패면 종류별 문구, 번호가 틀렸으면 다시 고르라는 문구
  const notice = terms
    ? adminApiDetailNotice(terms, "예약 약관")
    : "프로그램 식별자가 올바르지 않습니다. 적용 범위를 다시 선택해 주세요.";

  return (
    // 본문: 여백 32px, 위에서 아래로(사이 24px) — 다른 관리자 화면과 같음
    <main className="flex flex-col gap-6 p-8">
      {/* 페이지 큰 제목 (Figma 글자 "정책 관리") */}
      <h1 className="text-display-30 font-bold text-ink">정책 관리</h1>

      {/* 신고 숨김 기준 표 + 정책 수정 칸 ([수정]·[저장]·[취소]는 화면 안에서 동작) */}
      <AdminPoliciesTemplate thresholds={adminReportThresholdPolicies} />

      {/* ★ 변경 2026-12-15: 현재 적용 중인 예약 약관 (읽기 전용). 프로그램은 UUID 모양인 것만 선택지로 */}
      <AdminBookingTermsSection
        terms={terms?.kind === "ok" ? terms.data : []}
        programs={
          programs.kind === "ok" ? programs.data.filter(({ id }) => isBookingTermsUuid(id)) : []
        }
        programUuid={programUuid}
        programsUnavailable={programs.kind !== "ok"}
        notice={notice}
      />

      {/* 규칙 안내 (관리자용) */}
      <ul className="flex flex-col gap-1 text-label-12 text-muted">
        {ruleNotes.map((note) => (
          <li key={note}>· {note}</li>
        ))}
      </ul>
    </main>
  );
}
