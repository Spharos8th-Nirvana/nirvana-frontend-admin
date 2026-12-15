/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminBookingTermsSection.tsx  (★ 새 파일 2026-12-15)
 * 화면: 정책 관리 (/policies) 아래쪽 "현재 적용 중인 예약 약관" 칸
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 사용자가 예약할 때 동의하는 약관을 관리자가 확인하는 칸입니다. (읽기 전용 — 등록 · 수정은 목록 API 가 생긴 뒤)
 * - 적용 범위: "공통 약관" 또는 프로그램 하나를 고르고 [조회]
 *
 * [작동 순서]
 * 1) [조회] → 주소가 /policies?programUuid=<번호>#booking-terms-title 로 바뀜 (method="get" 폼 — 자바스크립트 없이도 동작)
 * 2) page.tsx 가 그 번호로 약관을 다시 받아 이 칸에 넘김
 * 3) 약관마다 제목 · 필수/선택 · 본문(줄바꿈 유지). 실패면 안내 글, 0건이면 "적용 중인 약관이 없습니다"
 * - 주소의 번호가 프로그램 목록에 없으면 "선택한 프로그램" 선택지를 하나 더 만들어 고른 상태를 유지합니다.
 *
 * [연결점]
 * - 이 부품을 부르는 곳: src/app/(admin)/policies/page.tsx
 * - 가져다 쓰는 것: SelectField (shared — 다른 검색줄과 같은 선택 상자)
 *
 * [Server Component]
 * - 'use client' 없음. 폼은 브라우저 기본 GET 이동이라 상태를 기억할 필요가 없습니다.
 * ─────────────────────────────────────────────────────────────
 */

// 다른 관리자 검색줄과 같은 선택 상자
import SelectField from "@/shared/components/ui/SelectField";
// 약관 한 건 · 프로그램 모양
import type { AdminBookingTerm } from "../../types/admin-booking-terms";
import type { AdminProgram } from "../../types/admin-program";

// 받는 값: 약관 목록 · 고를 수 있는 프로그램 · 지금 고른 번호 · 프로그램 목록 실패 여부 · 실패 안내(없으면 null)
type AdminBookingTermsSectionProps = {
  terms: AdminBookingTerm[];
  programs: Pick<AdminProgram, "id" | "name" | "templeName">[];
  programUuid: string;
  programsUnavailable: boolean;
  notice: string | null;
};

export function AdminBookingTermsSection({
  terms,
  programs,
  programUuid,
  programsUnavailable,
  notice,
}: AdminBookingTermsSectionProps) {
  // 주소의 번호가 목록에 없는 프로그램인지 (목록은 최대 100개라 그 밖의 프로그램일 수 있음)
  const unmatchedProgram = programUuid && !programs.some(({ id }) => id === programUuid);

  return (
    // 흰 카드 상자 — 다른 관리자 칸과 같은 모양
    <section
      aria-labelledby="booking-terms-title"
      className="flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-surface p-5"
    >
      <h2 id="booking-terms-title" className="text-body-15 font-bold text-ink">
        현재 적용 중인 예약 약관
      </h2>
      {/* 적용 범위 고르기 → [조회] (GET 폼, 주소 끝 #… 로 이 칸 위치로 돌아옴) */}
      <form
        action="/policies#booking-terms-title"
        method="get"
        className="flex flex-wrap items-end gap-2"
      >
        <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
          <label htmlFor="booking-terms-program" className="text-label-13 font-bold text-ink">
            적용 범위
          </label>
          {/* key: 주소가 바뀌면 처음 선택값을 새로 맞춤 */}
          <SelectField
            id="booking-terms-program"
            name="programUuid"
            defaultValue={programUuid}
            key={programUuid}
          >
            <option value="">공통 약관</option>
            {unmatchedProgram && <option value={programUuid}>선택한 프로그램</option>}
            {programs.map(({ id, name, templeName }) => (
              <option key={id} value={id}>
                {templeName ? `${name} (${templeName})` : name}
              </option>
            ))}
          </SelectField>
        </div>
        <button
          type="submit"
          className="h-12 rounded-md border border-border px-4 text-label-13 font-bold text-ink hover:bg-subtle"
        >
          조회
        </button>
      </form>

      {/* 프로그램 목록을 못 받았을 때 — 공통 약관은 그대로 볼 수 있음 */}
      {programsUnavailable && (
        <p className="text-label-13 text-muted">
          프로그램 목록을 불러오지 못했습니다. 공통 약관은 조회할 수 있습니다.
        </p>
      )}
      {/* 프로그램을 골랐을 때 — 서버가 프로그램 약관이 없는 항목은 공통 약관으로 채워 줌 */}
      {programUuid && (
        <p className="text-label-13 text-muted">
          선택한 프로그램에 적용되는 공통 약관이 포함될 수 있습니다.
        </p>
      )}
      {/* 실패 안내 → 0건 안내 → 약관 목록 */}
      {notice ? (
        <p role="status" className="text-label-13 text-error">
          {notice}
        </p>
      ) : terms.length === 0 ? (
        <p className="text-label-13 text-muted">현재 적용 중인 예약 약관이 없습니다.</p>
      ) : (
        <ul className="divide-y divide-border border-t border-border">
          {terms.map((term) => (
            <li key={term.bookingTermsUuid} className="flex min-w-0 flex-col gap-2 py-4">
              {/* 제목 + 필수/선택 */}
              <div className="flex flex-wrap items-baseline gap-2">
                <h3 className="min-w-0 font-bold break-words text-ink">{term.title}</h3>
                <span className="shrink-0 text-label-12 text-muted">
                  {term.required ? "필수" : "선택"}
                </span>
              </div>
              {/* 본문: 줄바꿈 유지(whitespace-pre-wrap) · 긴 글자도 칸 안에서 줄바꿈 */}
              <p className="text-label-13 leading-relaxed break-words whitespace-pre-wrap text-ink">
                {term.content}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
