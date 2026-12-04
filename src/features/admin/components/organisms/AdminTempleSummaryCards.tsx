/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminTempleSummaryCards.tsx
 * 화면: 관리자 운영자 및 사찰 관리 → [등록 사찰] 탭 (/operators/temples) 탭 줄 바로 아래의 "요약 카드 4개"
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 등록된 사찰이 모두 몇 곳이고, 상태별로 몇 곳인지 큰 숫자로 한눈에 보여 주는 카드 4개입니다. (교실 앞 출석 현황판)
 *     전체 사찰 / 운영 중 / 준비 중 / 비활성·폐쇄
 * - 숫자는 이 부품이 받은 사찰 목록에서 직접 셉니다. 숫자를 따로 적어 두지 않기 때문에, 데이터가 바뀌면 숫자도 저절로 맞습니다.
 *   (지금 임시 데이터 기준: 10 / 5 / 2 / 3)
 *
 * [왜 organisms 인가]
 * - 카드 4개가 모여 "사찰 현황 요약"이라는 한 영역을 이루는 부품이라 organisms 에 둡니다.
 *   (카드 한 장은 이 파일 안에서만 쓰는 작은 조각이라 따로 파일로 나누지 않음 — AGENTS.md "모든 작은 요소를 별도 컴포넌트로 만들지 않음")
 *
 * [화면 배치 — Figma "4-1. 운영자 및 사찰 관리 (등록 사찰 목록)"]
 * - 탭 줄 아래, 검색줄 위에 흰 카드 4장이 가로로 같은 너비로 놓입니다.
 * - 카드 안: 위에 작은 흐린 글자(이름), 아래에 큰 굵은 숫자. 첫 카드에만 숫자 아래 "전체 기준" 작은 글자.
 * - 화면이 좁으면 2장씩 두 줄로 놓습니다. (Figma 는 넓은 화면만 있어서, 좁은 화면 배치는 판단)
 *
 * [값의 출처 — DDL로 데이터, Figma로 배치]
 * - 세는 기준: DDL temples.status 값 (PREPARING / ACTIVE / INACTIVE / CLOSED)
 * - 카드 글자: Figma 글자 그대로 ("전체 사찰", "운영 중", "준비 중", "비활성·폐쇄", "전체 기준")
 * - "전환 중"(statusChanging) 사찰은 지금 상태(status) 그대로 셉니다. 예: 운영 중 + 전환 중 → "운영 중"에 셈 (판단, 팀 확인 필요)
 *
 * [작동 순서]
 * 1) 페이지(src/app/(admin)/operators/temples/page.tsx — 파일 7)가 사찰 목록을 temples 로 넘겨줍니다.
 * 2) countBy 로 상태별 개수를 셉니다. (filter = 조건에 맞는 것만 골라내기, length = 몇 개인지)
 * 3) cards 목록(이름 + 숫자 + 설명)을 만들고 .map() 으로 카드 4장을 그립니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminTemple, AdminTempleStatus 타입 (src/features/admin/types/admin-temple.ts — 파일 1)
 * - 이 부품을 부르는 곳: src/app/(admin)/operators/temples/page.tsx (파일 7)
 * - 함께 동작하는 파일: AdminTempleTable.tsx (파일 6, 같은 사찰 목록을 표로 보여 줌 → 카드 숫자와 표 줄 수가 항상 맞음)
 * - 쓰는 디자인 이름(globals.css): bg-surface, border-border, rounded-xl, text-label-13, text-label-12, text-muted, text-ink, text-display-30
 *
 * [Server Component]
 * - 'use client' 가 없습니다. 숫자를 세고 그리기만 하고, 클릭에 반응하지 않기 때문입니다.
 * ─────────────────────────────────────────────────────────────
 */

// 사찰 한 곳의 모양과 운영 상태 값의 종류 (모양만 쓰므로 import type)
import type { AdminTemple, AdminTempleStatus } from "@/features/admin/types/admin-temple";

// 이 부품이 받는 값(props)의 모양: temples = 등록된 사찰 목록
// Readonly: 받은 값을 이 부품 안에서 함부로 바꾸지 못하게 막음 (팀 코드와 같은 방식)
type AdminTempleSummaryCardsProps = Readonly<{
  temples: AdminTemple[];
}>;

// 이름 붙여 내보내기: 페이지에서 import { AdminTempleSummaryCards } 로 가져다 씁니다.
export function AdminTempleSummaryCards({ temples }: AdminTempleSummaryCardsProps) {
  // 상태 여러 개 중 하나라도 맞는 사찰이 몇 곳인지 세는 작은 함수
  // ...statuses: 상태를 몇 개든 받을 수 있다는 뜻 (예: countBy("INACTIVE", "CLOSED"))
  // includes: "목록 안에 이 값이 들어 있나?" (참/거짓)
  const countBy = (...statuses: AdminTempleStatus[]) =>
    temples.filter((temple) => statuses.includes(temple.status)).length;

  // 카드 4장의 내용. label = 카드 이름(Figma 글자), value = 숫자, note = 숫자 아래 작은 글자(첫 카드만)
  const cards = [
    // 전체 사찰 = 목록에 있는 사찰 수 전부
    { label: "전체 사찰", value: temples.length, note: "전체 기준" },
    // 운영 중 = status 가 ACTIVE 인 사찰
    { label: "운영 중", value: countBy("ACTIVE") },
    // 준비 중 = status 가 PREPARING 인 사찰
    { label: "준비 중", value: countBy("PREPARING") },
    // 비활성·폐쇄 = status 가 INACTIVE 또는 CLOSED 인 사찰 (Figma 가 한 카드로 묶음)
    { label: "비활성·폐쇄", value: countBy("INACTIVE", "CLOSED") },
  ];

  return (
    // section + aria-label: 화면 읽기 프로그램에 "등록 사찰 요약"이라는 영역 이름을 알려 줌
    // grid grid-cols-2: 좁은 화면에서는 2장씩, lg:grid-cols-4: 넓은 화면(1024px 이상)에서는 4장을 한 줄에
    // gap-4: 카드 사이 16px
    <section aria-label="등록 사찰 요약" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {/* .map(): 카드 내용 4개를 하나씩 꺼내 카드 한 장씩 그립니다 */}
      {/* key: React가 카드를 구분하는 이름표 (겹치지 않는 label 을 씀) */}
      {cards.map((card) => (
        // 흰 카드 한 장 (검색줄·표와 같은 모양): 테두리, 둥근 모서리, 안쪽 여백 20px
        <div key={card.label} className="rounded-xl border border-border bg-surface p-5">
          {/* 카드 이름: 작은 흐린 글자 */}
          <p className="text-label-13 text-muted">{card.label}</p>
          {/* 숫자: 큰 굵은 글자 (페이지 제목과 같은 30px). mt-2: 이름과 사이 8px */}
          <p className="mt-2 text-display-30 font-bold text-ink">{card.value}</p>
          {/* note 가 있을 때만(첫 카드) 숫자 아래 작은 글자. A && B = "A가 있을 때만 B를 그린다" */}
          {card.note && <p className="mt-1 text-label-12 text-muted">{card.note}</p>}
        </div>
      ))}
    </section>
  );
}
