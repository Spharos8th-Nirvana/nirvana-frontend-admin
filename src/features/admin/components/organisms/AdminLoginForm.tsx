"use client";

// ★ 변경 (2026-12-11): useState — 로그인 실패 뒤에도 이메일 칸 값을 기억
import { useActionState, useState } from "react";

import { loginAdmin } from "@/features/admin/auth/actions";
import Button from "@/shared/components/ui/Button";

const inputClassName =
  "w-full rounded-lg border border-border bg-surface px-4 py-3 text-ink outline-none focus-visible:ring-2 focus-visible:ring-primary";

export function AdminLoginForm({ destination }: { destination: string }) {
  const [error, submit, pending] = useActionState(loginAdmin, "");
  // ★ 변경 (2026-12-11, 관리자 API 전체 시험에서 찾음): 폼을 보내면 React 가 입력칸을 비우는데,
  //   이메일은 직접 기억(value)해 실패해도 남김 → 비밀번호만 다시 입력. 비밀번호는 기억하지 않음(보안)
  const [email, setEmail] = useState("");

  return (
    <form action={submit} aria-busy={pending} className="grid gap-5">
      <input type="hidden" name="returnTo" value={destination} />
      <label className="grid gap-2 text-label-14 font-bold">
        관리자 이메일
        <input
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="username"
          maxLength={255}
          required
          className={inputClassName}
        />
      </label>
      <label className="grid gap-2 text-label-14 font-bold">
        비밀번호
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          maxLength={128}
          required
          className={inputClassName}
        />
      </label>
      {error && (
        <p role="alert" className="text-label-13 font-medium text-error">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "로그인 중…" : "로그인"}
      </Button>
    </form>
  );
}
