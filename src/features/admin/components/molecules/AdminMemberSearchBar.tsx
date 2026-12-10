/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/molecules/AdminMemberSearchBar.tsx
 * 화면: 관리자 회원 관리 (/members) 맨 위의 "검색줄"
 * ─────────────────────────────────────────────────────────────
 *
 * ★ 변경 (2026-12-03, 검색·필터 실제 동작): "모양만"이던 검색줄이 이제 실제로 회원 표를 거릅니다.
 *   - 칸 4개를 <form method="get"> 으로 감싸고 칸마다 name 을 붙였습니다.
 *     [검색]을 누르면 주소가 /members?keyword=…&status=…&type=…&join=… 로 바뀌고,
 *     page.tsx(서버)가 그 조건으로 회원을 걸러 표에 넘깁니다.
 *   - 받은 조건(values)을 칸에 다시 채워 넣어, 검색 뒤에도 고른 값이 그대로 보입니다.
 *   - [초기화] 링크를 더했습니다 (조건 없는 /members 로).
 *   - 검색어 칸 안내 글을 "이메일 / 이름 / 닉네임" → "이메일 / 이름" 으로 (임시 데이터에 닉네임이 없음)
 *
 * ★ 변경 (2026-12-04, 새 Admin #32 — [초기화] 뒤 검색칸 맞추기):
 *   [초기화]는 주소만 바꾸는 이동(Next.js Link)이라, 이미 화면에 있는 칸은 처음 값(defaultValue)을
 *   다시 넣지 않아 표는 전체인데 선택칸은 예전 값으로 남았습니다. 그 상태로 [검색]하면 지운 조건이 다시 걸렸습니다.
 *   검색 조건으로 만든 이름표(key)를 form 에 붙여, 조건이 바뀌면 검색줄을 새로 그리게 했습니다.
 *
 * [이 파일은 무엇인가]
 * - 회원을 찾을 때 쓰는 검색줄입니다. (검색어 칸 + 선택칸 3개 + [검색] + [초기화])
 *
 * [왜 molecules 인가]
 * - 입력칸·선택칸·버튼 같은 작은 요소를 "검색"이라는 하나의 역할로 묶은 부품이라 molecules 에 둡니다.
 *
 * [화면 배치 — Figma "3. 회원 관리"]
 * - 흰 카드 안에 [검색] [계정 상태] [회원 유형] [가입 방식] [검색 버튼] 이 가로로 놓입니다. (+ [초기화])
 * - 각 칸 위에 작은 이름표(label)가 있습니다.
 *
 * [작동 순서]  ★ 변경
 * 1) 페이지(members/page.tsx)가 지금 주소의 검색 조건(values)을 넘겨줍니다.
 * 2) 칸마다 defaultValue 로 그 조건을 채워 보여 줍니다. (처음엔 모두 빈 값 = 전체)
 * 3) [검색](submit) → 브라우저가 form 의 칸 값을 주소 뒤에 붙여 같은 주소로 이동합니다. (JavaScript 없이도 동작)
 * 4) page.tsx 가 다시 그려지며 걸러진 회원만 표에 나옵니다.
 *
 * [연결점]
 * - 가져다 쓰는 것 (팀 공용 부품 — 쓰기만 하고 고치지 않음, admin README 규칙 5):
 *     SelectField (src/shared/components/ui/SelectField.tsx — 화살표가 안쪽에 있는 팀 표준 선택칸)
 *     Button (src/shared/components/ui/Button.tsx — 라임색 주요 버튼. 기본이 type="button" 이라 submit 을 직접 줌)
 *     Link ("next/link" — [초기화])
 * - 검색 조건 모양: AdminMemberSearch (utils/admin-member-search.ts)  ★ 변경
 * - 선택칸의 값: 계정 상태·가입 방식 = DDL 코드, 회원 유형 = 임시 (Issue #17 팀 확인 중)
 *
 * [Server Component]
 * - 'use client' 가 없습니다. 검색은 브라우저의 기본 form 동작(주소 이동)으로 하므로 브라우저 코드가 필요 없습니다.  ★ 변경
 * ─────────────────────────────────────────────────────────────
 */

// ★ 변경: [초기화] 링크
import Link from "next/link";
// 계정 상태 코드 → 한글 이름표
import { adminMemberStatusLabels } from "@/features/admin/types/admin-member";
// ★ 변경: 검색 조건의 모양 (모양만 쓰므로 import type)
import type { AdminMemberSearch } from "@/features/admin/utils/admin-member-search";
// 팀 공용 선택칸 부품 (default export 라서 { } 없이 가져옵니다)
import SelectField from "@/shared/components/ui/SelectField";
// 팀 공용 라임색 버튼 부품
import Button from "@/shared/components/ui/Button";

// ★ 변경: 받는 값 — 지금 주소의 검색 조건 (칸에 다시 채워 넣을 값)
type AdminMemberSearchBarProps = Readonly<{
  values: AdminMemberSearch;
}>;

// 선택칸에 넣을 목록들. "전체"는 "고르지 않음"을 뜻합니다.
// value: 컴퓨터가 쓰는 값 (빈 글자 "" = 전체), label: 화면에 보이는 글자
// ★ 변경 (Issue #18): 계정 상태에 "탈퇴 대기", "탈퇴" 를 추가했습니다. (표의 계정 상태 5가지와 맞춤)
// ★ 변경 (2026-12-10): "가입 처리 중"(PENDING_REGISTRATION) 추가 — 표의 계정 상태 6가지와 맞춤
const statusOptions = [
  { value: "", label: "전체" },
  ...(
    [
      "ACTIVE",
      "INACTIVE",
      "SUSPENDED",
      "WITHDRAWN_PENDING",
      "WITHDRAWN",
      "PENDING_REGISTRATION",
    ] as const
  ).map((value) => ({ value, label: adminMemberStatusLabels[value] })),
];

// 회원 유형 (임시 — DDL 에 없음)
const memberTypeOptions = [
  { value: "", label: "전체" },
  { value: "일반", label: "일반" },
  { value: "사찰", label: "사찰" },
];

// 가입 방식: 일반 가입(signupType GENERAL) + 소셜 제공자 3가지
const joinMethodOptions = [
  { value: "", label: "전체" },
  { value: "GENERAL", label: "일반" },
  { value: "KAKAO", label: "카카오" },
  { value: "GOOGLE", label: "구글" },
  { value: "NAVER", label: "네이버" },
];

// 이름 붙여 내보내기
export function AdminMemberSearchBar({ values }: AdminMemberSearchBarProps) {
  // ★ 변경: 조건이 하나라도 있으면 [초기화]를 보여 줌
  const hasCondition = Object.values(values).some((value) => value !== "");

  // ★ 변경 (2026-12-04, 새 Admin #32 — [초기화] 뒤 검색칸 맞추기): 검색 조건 전체를 글자 하나로 만든 이름표.
  //   조건이 바뀌면(검색 · [초기화] · 뒤로 가기) 이름표가 달라져 React 가 검색줄을 새로 그림 → 칸이 주소의 조건과 같아짐
  const formKey = JSON.stringify(values);

  return (
    // ★ 변경: div → form. method="get": 칸 값을 주소 뒤(?keyword=…)에 붙여 이동
    // action="/members": 같은 화면으로. role="search": 화면 읽기 프로그램에 "검색 영역"이라고 알림
    <form
      key={formKey}
      method="get"
      action="/members"
      role="search"
      aria-label="회원 검색"
      className="flex flex-wrap items-end gap-4 rounded-xl border border-border bg-surface p-5"
    >
      {/* 검색어 칸: 남는 너비를 가장 많이, 최소 240px. name="keyword" ★ 변경 */}
      <div className="flex min-w-60 flex-1 flex-col gap-2">
        <label htmlFor="admin-member-keyword" className="text-label-13 text-muted">
          검색
        </label>
        <input
          id="admin-member-keyword"
          name="keyword"
          type="search"
          defaultValue={values.keyword}
          maxLength={100}
          placeholder="이메일 / 이름"
          className="h-12 rounded-md border border-border bg-white px-3 text-sm text-ink outline-none focus:border-primary"
        />
      </div>

      {/* 계정 상태 ▼ (DDL 5가지). name="status" ★ 변경 */}
      <div className="flex w-40 flex-col gap-2">
        <label htmlFor="admin-member-status" className="text-label-13 text-muted">
          계정 상태
        </label>
        <SelectField id="admin-member-status" name="status" defaultValue={values.status}>
          {statusOptions.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>

      {/* 회원 유형 ▼ (임시). name="type" ★ 변경 */}
      <div className="flex w-40 flex-col gap-2">
        <label htmlFor="admin-member-type" className="text-label-13 text-muted">
          회원 유형
        </label>
        <SelectField id="admin-member-type" name="type" defaultValue={values.memberType}>
          {memberTypeOptions.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>

      {/* 가입 방식 ▼. name="join" ★ 변경 */}
      <div className="flex w-40 flex-col gap-2">
        <label htmlFor="admin-member-join-method" className="text-label-13 text-muted">
          가입 방식
        </label>
        <SelectField id="admin-member-join-method" name="join" defaultValue={values.join}>
          {joinMethodOptions.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>

      {/* [검색]: ★ 변경 type="submit" — 공용 Button 의 기본은 "button" 이라 직접 줌 */}
      <Button type="submit" className="h-12 py-0">
        검색
      </Button>

      {/* ★ 변경: [초기화] — 조건이 있을 때만. 조건 없는 주소로 이동 */}
      {hasCondition && (
        <Link
          href="/members"
          className="flex h-12 items-center rounded-md border border-border px-4 text-label-14 text-ink hover:bg-subtle"
        >
          초기화
        </Link>
      )}
    </form>
  );
}
