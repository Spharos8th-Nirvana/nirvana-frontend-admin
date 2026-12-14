/**
 * 공지 목록 관리 칸의 [삭제] 버튼 (#120)
 *
 * - 누르면 확인 창을 띄우고, 확인하면 deleteNoticeAction 으로 지운 뒤 목록을 새로 그립니다.
 * - 실패하면 버튼 옆에 이유를 짧게 보여 줍니다.
 */
"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

import { deleteNoticeAction } from "../../actions/admin-notice-actions";

type Props = Readonly<{
  noticeId: string;
  noticeTitle: string;
}>;

export function AdminNoticeDeleteButton({ noticeId, noticeTitle }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const inFlight = useRef(false);

  function handleClick() {
    if (inFlight.current) return;
    const confirmed = window.confirm(
      `'${noticeTitle}' 공지를 삭제할까요? 사용자 사이트 커뮤니티 공지사항에서도 사라집니다.`,
    );
    if (!confirmed) return;

    inFlight.current = true;
    setError(null);
    startTransition(async () => {
      try {
        const result = await deleteNoticeAction(noticeId);
        if (result.ok) {
          router.refresh();
        } else {
          setError(result.message);
        }
      } catch {
        setError("공지를 삭제하지 못했습니다.");
      } finally {
        inFlight.current = false;
      }
    });
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        aria-label={`${noticeTitle} 삭제`}
        className="rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink hover:bg-subtle disabled:opacity-40"
      >
        {pending ? "삭제 중…" : "삭제"}
      </button>
      {error && (
        <p role="alert" className="max-w-48 text-label-12 text-error">
          {error}
        </p>
      )}
    </div>
  );
}
