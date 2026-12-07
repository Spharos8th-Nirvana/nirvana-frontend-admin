"use client";

import { useActionState } from "react";

import { loginAdmin } from "@/features/admin/auth/actions";
import Button from "@/shared/components/ui/Button";

const inputClassName =
  "w-full rounded-lg border border-border bg-surface px-4 py-3 text-ink outline-none focus-visible:ring-2 focus-visible:ring-primary";

export function AdminLoginForm({ destination }: { destination: string }) {
  const [error, submit, pending] = useActionState(loginAdmin, "");

  return (
    <form action={submit} aria-busy={pending} className="grid gap-5">
      <input type="hidden" name="returnTo" value={destination} />
      <label className="grid gap-2 text-label-14 font-bold">
        관리자 이메일
        <input
          name="email"
          type="email"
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
