/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/utils/admin-search-params.ts
 * 화면: 관리자 목록 화면들의 검색줄 (주소 뒤 ?조건=값 을 읽는 곳)
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 여러 관리자 목록 화면(결제·신고·공지·예약·프로그램·운영자·사찰)이 함께 쓰는 아주 작은 도우미 3개입니다.
 *   ① readParam: 주소의 값 하나를 글자로 꺼냄 (없으면 "", 여러 개면 첫 번째)
 *   ② pickParam: 허락된 값 목록에 있을 때만 그 값을, 아니면 "" (= 전체)
 *   ③ hasText: 여러 글자 중 하나에 검색어가 들어 있는지 (대소문자 무시, 빈 검색어면 참)
 * - 회원 관리(utils/admin-member-search.ts)가 먼저 같은 방식을 썼고, 나머지 화면에서 반복되지 않게 모았습니다.
 *
 * [작동 순서]
 * 1) 각 화면의 page.tsx 가 await searchParams 로 주소 조건을 받음
 * 2) 그 화면의 parse 함수가 이 도우미로 값을 꺼내고 정리
 * 3) 그 화면의 filter 함수가 hasText 로 검색어를 비교
 *
 * [연결점]
 * - 이 파일을 쓰는 곳: utils/admin-list-search.ts
 *
 * [Server / Client]
 * - 'use client' 없음. 함수만 있어 어디서나 쓸 수 있습니다.
 * ─────────────────────────────────────────────────────────────
 */

/** 주소의 검색 조건 묶음 (Next.js searchParams 를 await 한 모양) */
export type AdminSearchParams = Record<string, string | string[] | undefined>;

/** ① 주소의 값 하나 → 글자 (앞뒤 빈칸 지움, 최대 100자) */
export function readParam(params: AdminSearchParams, key: string): string {
  const value = params[key];
  // 같은 이름이 여러 번 오면(배열) 첫 번째만
  const text = (Array.isArray(value) ? value[0] : value) ?? "";
  // 너무 긴 값은 잘라 화면이 깨지지 않게
  return text.trim().slice(0, 100);
}

/** ② 허락된 값이면 그 값, 아니면 "" (주소를 손으로 바꾼 이상한 값은 "전체"로) */
export function pickParam<T extends string>(
  params: AdminSearchParams,
  key: string,
  allowed: readonly T[],
): T | "" {
  const value = readParam(params, key);
  return (allowed as readonly string[]).includes(value) ? (value as T) : "";
}

/** ③ 검색어가 비었거나, 글자들 중 하나에 들어 있으면 참 (대소문자 무시) */
export function hasText(keyword: string, ...texts: (string | undefined)[]): boolean {
  if (keyword === "") return true;
  const lower = keyword.toLowerCase();
  return texts.some((text) => (text ?? "").toLowerCase().includes(lower));
}
