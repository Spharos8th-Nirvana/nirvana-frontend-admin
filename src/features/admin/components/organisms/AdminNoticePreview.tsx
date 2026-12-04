/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminNoticePreview.tsx
 * 화면: 관리자 공지 작성·수정 (/notices/new, /notices/[id]/edit) 의 "미리보기" 카드
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 지금 입력칸에 적힌 값으로 공지가 대략 어떻게 보일지 보여 주는 카드입니다. [미리보기] 버튼을 눌렀을 때만 나타납니다.
 * - 보여 주기만 합니다. (제목, 게시 방식·고정 안내 줄, 내용, 첨부 이미지) 사용자 화면의 진짜 모양과는 다릅니다.
 *   사용자 쪽 공지 화면 디자인은 이 Issue 범위가 아니라서, 입력한 내용을 확인하는 용도의 간단한 모양입니다. (판단)
 *
 * [왜 organisms 인가]
 * - 제목 + 안내 줄 + 내용 + 이미지가 모여 "미리보기"라는 하나의 덩어리를 이루므로 organisms 에 둡니다.
 *
 * [화면 배치]
 * - 카드 제목 "미리보기" → 공지 제목(크게) → 작은 글자 한 줄(게시 방식 · 예약 일시 · 고정 여부) → 내용 → 첨부 이미지 (맨 앞이 대표)
 * - 비어 있는 칸은 "(제목 없음)" "(내용 없음)" 처럼 흐린 안내 글로 보여 줍니다.
 *
 * [값의 출처]
 * - 모두 입력값 상자(values)의 값 (types/admin-notice-form.ts). 날짜는 "2026-12-01T09:00" → "2026.12.01 09:00" 처럼 목록 표와 같은 점 모양으로 바꿔 보여 줍니다.
 *
 * [작동 순서]
 * 1) 묶음 부품이 [미리보기]가 눌린 동안에만 이 카드를 그리고, 지금 입력값 상자를 넘겨줍니다.
 * 2) 입력칸을 고치면 값이 바뀌어 이 카드도 바로 따라 바뀝니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminNoticeFormValues 타입, 게시 방식 이름표 (types/admin-notice-form.ts)
 * - 이 부품을 부르는 곳: templates/AdminNoticeEditorTemplate.tsx
 *
 * [Server Component]
 * - 'use client' 없음. 받은 값을 그리기만 합니다. (묶음 부품 안에서 불려 함께 그려짐)
 * ─────────────────────────────────────────────────────────────
 */

// 입력값 모양, 게시 방식 이름표
import { adminNoticePublishModeLabels } from "@/features/admin/types/admin-notice-form";
import type { AdminNoticeFormValues } from "@/features/admin/types/admin-notice-form";

// 이 부품이 받는 값: values = 지금 입력값 상자
type AdminNoticePreviewProps = Readonly<{
  values: AdminNoticeFormValues;
}>;

// 날짜 입력칸 글자("2026-12-01T09:00" 또는 "2026-12-31")를 목록 표와 같은 "2026.12.01 09:00" 모양으로 바꾸는 작은 함수
// replace(/-/g, "."): 줄표를 모두 점으로, replace("T", " "): 날짜와 시각 사이 T 를 빈칸으로
const toDisplayDate = (value: string) => value.replace(/-/g, ".").replace("T", " ");

// 이름 붙여 내보내기
export function AdminNoticePreview({ values }: AdminNoticePreviewProps) {
  // 작은 글자 한 줄에 이어 붙일 조각들: 게시 방식, (예약이면) 예약 일시, (고정이면) 고정 안내
  const metaParts = [adminNoticePublishModeLabels[values.status]];
  // 예약 공개이고 일시가 정해졌으면 "예약 2026.12.01 09:00"
  if (values.status === "SCHEDULED" && values.scheduledAt) {
    metaParts.push(`예약 ${toDisplayDate(values.scheduledAt)}`);
  }
  // 상단 고정이면 "상단 고정 ~ 2026.12.31" 또는 종료일이 없으면 "상단 고정 (계속)"
  if (values.pinned) {
    metaParts.push(
      values.pinnedUntil ? `상단 고정 ~ ${toDisplayDate(values.pinnedUntil)}` : "상단 고정 (계속)",
    );
  }

  return (
    // 흰 카드 상자 + 영역 이름
    <section
      aria-labelledby="admin-notice-preview-title"
      className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-5"
    >
      {/* 카드 제목 */}
      <h2 id="admin-notice-preview-title" className="text-body-15 font-bold text-ink">
        미리보기
      </h2>

      {/* 회색 상자: 실제 공지처럼 보이는 부분 */}
      <div className="flex flex-col gap-3 rounded-md bg-subtle p-4">
        {/* 공지 제목: 비어 있으면 흐린 안내 글. break-words: 긴 글자는 줄을 바꿈 */}
        <h3
          className={`text-body-15 font-bold break-words ${values.title ? "text-ink" : "text-muted"}`}
        >
          {values.title || "(제목 없음)"}
        </h3>
        {/* 게시 방식 · 예약 · 고정 한 줄 */}
        <p className="text-label-12 text-muted">{metaParts.join(" · ")}</p>
        {/* 내용: whitespace-pre-wrap = 입력한 줄바꿈 그대로 보여 줌 */}
        <p
          className={`text-label-14 break-words whitespace-pre-wrap ${values.content ? "text-ink" : "text-muted"}`}
        >
          {values.content || "(내용 없음)"}
        </p>
        {/* 첨부 이미지가 있을 때만: 작은 그림들 (맨 앞이 대표) */}
        {values.images.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {values.images.map((image, index) => (
              // role="img" + aria-label: 배경 그림이라 화면 읽기 프로그램에 "그림"이라고 알려 주고 이름을 붙임
              <div
                key={image.id}
                role="img"
                aria-label={index === 0 ? `${image.name} (대표 이미지)` : image.name}
                style={{ backgroundImage: `url(${image.previewUrl})` }}
                className="size-24 rounded-md border border-border bg-cover bg-center"
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
