/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminTempleDetailPanel.tsx  (★ 새 파일 2026-12-11, #98)
 * 화면: 관리자 운영자 및 사찰 관리 (/operators/temples) → [등록 사찰] 탭 표 아래의 "사찰 상세" 칸
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 표에서 [상세]를 누르면 주소가 ?temple=<사찰 번호> 로 바뀌고, page.tsx 가 사찰 상세 API 를 부릅니다.
 * - 이 칸은 그 결과(약속 = Promise)를 받아, 다 오면 사찰 정보를 보여 주고 실패하면 이유를 안내합니다.
 *
 * [작동 순서]
 * 1) page.tsx 가 getAdminTempleDetail(번호) 를 "기다리지 않고" 약속(Promise)째 넘겨줍니다.
 * 2) 이 칸이 await 로 기다리는 동안, page.tsx 의 Suspense 가 "사찰 상세를 불러오는 중입니다." 를 대신 보여 줍니다.
 *    (목록은 먼저 보이고 상세만 나중에 채워짐)
 * 3) 성공 → 사찰명 · 운영 상태 · 지역 · 주소 … 를 이름표/값 두 줄씩. 값이 없으면 "—"
 * 4) 실패 → #89 의 공용 안내 adminApiDetailNotice ("사찰 상세 항목을 찾을 수 없습니다." 등)
 * 5) [상세 닫기] → 주소에서 ?temple= 만 빼고 표 제목 위치로 돌아감 (검색 조건은 유지)
 *
 * [연결점]
 * - 가져다 쓰는 것: adminApiDetailNotice (api/admin-api-notice.ts, #89) · AdminTempleDetail · adminTempleStatusLabels (types/admin-temple.ts)
 * - 이 부품을 부르는 곳: src/app/(admin)/operators/temples/page.tsx
 *
 * [Server Component]
 * - 'use client' 가 없습니다. async 함수라서 서버에서 결과를 기다렸다가 그립니다. 링크는 Next.js Link 가 맡습니다.
 * ─────────────────────────────────────────────────────────────
 */

// Next.js 링크 ([상세 닫기])
import Link from "next/link";

// 서버 응답 결과 모양 (ok / unauthorized / forbidden / unavailable) — 모양만 쓰므로 import type
import type { AdminApiResult } from "../../api/admin-api";
// #89 공용: 상세 조회 실패 안내 (404 → "…항목을 찾을 수 없습니다.", 401 · 403 은 로그인 · 권한 안내)
import { adminApiDetailNotice } from "../../api/admin-api-notice";
// 운영 상태 이름표(값) + 사찰 상세 모양(type)
import { adminTempleStatusLabels, type AdminTempleDetail } from "../../types/admin-temple";

// 받는 값: detail = 사찰 상세 API 의 약속(Promise), closeHref = [상세 닫기] 가 갈 주소
type Props = Readonly<{
  detail: Promise<AdminApiResult<AdminTempleDetail>>;
  closeHref: string;
}>;

// async: 약속(detail)이 끝날 때까지 기다렸다가 그림
export async function AdminTempleDetailPanel({ detail, closeHref }: Props) {
  const result = await detail;
  // 실패 안내 (성공이면 null). Codex 원본은 문장을 이 파일에서 따로 만들었으나 #89 공용 함수로 맞춤
  const failureMessage = adminApiDetailNotice(result, "사찰 상세");

  // [이름표, 값] 목록 — 화면에 위에서부터 이 순서로 보임. 값이 undefined 면 아래에서 "—"
  const fields =
    result.kind === "ok"
      ? [
          ["사찰명", result.data.name],
          ["운영 상태", adminTempleStatusLabels[result.data.status]],
          ["지역", result.data.region],
          // 주소가 빈 글자면 "—"
          ["주소", result.data.address || undefined],
          ["우편번호", result.data.postalCode],
          ["연락처", result.data.contactNumber],
          [
            "최대 동시 수용 인원",
            // 1,000 처럼 쉼표를 넣어 "명" 을 붙임
            result.data.maxConcurrentCapacity === undefined
              ? undefined
              : `${result.data.maxConcurrentCapacity.toLocaleString("ko-KR")}명`,
          ],
          // 시간대가 붙은 값만 한국 시간으로 바뀌고, 시간대 없는 값은 받은 글자 그대로라 "(한국 시간)" 이라고 적지 않음
          ["등록 시각", result.data.createdAt],
          ["수정 시각", result.data.updatedAt],
          ["시설", result.data.facilities],
          ["소개", result.data.introduction],
        ]
      : [];

  return (
    // id="temple-detail": [상세] 링크 주소 끝 #temple-detail 로 이 칸까지 내려옴
    // scroll-mt-24: 내려왔을 때 위쪽에 96px 여유 (머리줄에 가리지 않게)
    <section
      id="temple-detail"
      aria-labelledby="admin-temple-detail-title"
      className="scroll-mt-24 rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목(왼쪽) + [상세 닫기](오른쪽) */}
      <div className="flex items-center justify-between gap-3">
        <h2 id="admin-temple-detail-title" className="text-body-15 font-bold text-ink">
          사찰 상세
        </h2>
        <Link
          href={closeHref}
          className="rounded-md border border-border px-3 py-1.5 text-label-12 text-ink hover:bg-subtle"
        >
          상세 닫기
        </Link>
      </div>
      {/* 성공이면 이름표/값 목록, 실패면 안내 */}
      {result.kind === "ok" ? (
        // dl/dt/dd = 이름표와 값 짝 목록. 작은 화면 1열, sm(640px) 이상 2열
        <dl className="mt-4 grid gap-3 text-label-13 sm:grid-cols-2">
          {fields.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-muted">{label}</dt>
              {/* whitespace-pre-wrap: 소개 · 시설의 줄바꿈 유지, wrap-anywhere: 긴 글자도 칸 안에서 줄바꿈 */}
              <dd className="mt-1 whitespace-pre-wrap wrap-anywhere text-ink">{value ?? "—"}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p role="alert" className="mt-3 text-label-13 text-error">
          {failureMessage}
        </p>
      )}
    </section>
  );
}
