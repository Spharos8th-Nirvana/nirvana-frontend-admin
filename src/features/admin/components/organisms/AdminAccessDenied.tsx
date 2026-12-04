import Link from "next/link";

export function AdminAccessDenied() {
  return (
    <main className="p-8">
      <section className="max-w-lg space-y-4 rounded-xl border border-border bg-surface p-6">
        <h1 className="text-display-30 font-bold text-ink">권한 관리에 접근할 수 없습니다</h1>
        <p className="text-body-15 text-muted">
          이 화면을 열려면 서버에서 최고 관리자 권한이 확인되어야 합니다.
        </p>
        <Link href="/" className="inline-flex rounded-md bg-primary px-4 py-2.5 text-white">
          대시보드로 돌아가기
        </Link>
      </section>
    </main>
  );
}
