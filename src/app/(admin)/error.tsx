/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/app/(admin)/error.tsx
 * 화면: 관리자 화면 전체 (/ 과 그 아래 모든 주소) — 문제가 생겼어요
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - Next.js 약속 이름 error.tsx 입니다. 관리자 화면을 만들다 오류가 나면, 하얀 빈 화면 대신 이 안내가 보입니다.
 * - 사이드바 틀은 그대로 남아서 다른 메뉴로 갈 수 있습니다.
 *
 * [Next.js 16 에서 바뀐 점] (node_modules/next/dist/docs/.../file-conventions/error.md)
 * - "다시 시도"는 retry() 를 씁니다 (16.3 부터 정식). 예전 reset() 은 데이터를 다시 받지 않아 대부분 retry 가 맞습니다.
 * - error 는 Error 가 아닐 수도 있어 instanceof 로 확인한 뒤 digest(오류 번호)만 읽습니다.
 *
 * [보안]
 * - 오류 내용(message)은 화면에 보이지 않습니다. 서버 오류의 자세한 내용이 사용자 화면에 새지 않게 (팀 규칙: 비밀정보를 오류 응답에 노출하지 않기)
 * - 대신 오류 번호(digest)만 보여 줘, 서버 기록과 맞춰 볼 수 있게 합니다.
 *
 * [작동 순서]
 * 1) 관리자 화면에서 오류 → 2) Next.js 가 이 화면을 보여 줌 → 3) [다시 시도] = retry(), [대시보드로] = /
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminStatusMessage (molecules), Link
 *
 * [Client Component]
 * - 'use client' 필요: Next.js 의 오류 경계(error boundary)는 Client Component 여야 하고, [다시 시도] 클릭에 반응하기 때문입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 Client Component 라는 표시 (Next.js 오류 경계 약속)
"use client";

// 페이지 이동 링크
import Link from "next/link";
// 흰 카드 안내 상자
import { AdminStatusMessage } from "@/features/admin/components/molecules/AdminStatusMessage";

// 받는 값 (Next.js 가 넣어 줌): error = 던져진 값, retry = 다시 시도 함수
type AdminErrorProps = Readonly<{
  error: unknown;
  retry: () => void;
}>;

// 버튼 공통 모양 (주요 = 라임색, 보조 = 테두리)
const primaryClassName =
  "rounded-md bg-primary px-5 py-2.5 text-label-14 font-bold text-white hover:bg-primary-hover";
const secondaryClassName =
  "rounded-md border border-border px-5 py-2.5 text-label-14 text-ink hover:bg-subtle";

// 이름 붙여 내보내기 (Next.js 가 부르는 대표 함수)
export default function AdminError({ error, retry }: AdminErrorProps) {
  // 오류 번호: Error 이고 digest 가 있을 때만 (서버 오류에 붙는 번호)
  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : null;

  return (
    <main className="p-8">
      <AdminStatusMessage
        kind={digest ? `오류 · 번호 ${digest}` : "오류"}
        title="화면을 불러오지 못했어요"
        description="잠시 뒤 다시 시도해 주세요. 계속되면 이 화면의 오류 번호와 함께 알려 주세요."
      >
        {/* [다시 시도]: 같은 화면을 다시 받아 그림 (Next.js 16 retry) */}
        <button type="button" onClick={() => retry()} className={primaryClassName}>
          다시 시도
        </button>
        {/* [대시보드로]: 안전한 첫 화면으로 */}
        <Link href="/" className={secondaryClassName}>
          대시보드로
        </Link>
      </AdminStatusMessage>
    </main>
  );
}
