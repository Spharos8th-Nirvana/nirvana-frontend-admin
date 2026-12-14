/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminNoticeImageField.tsx
 * 화면: 관리자 공지 작성·수정 (/notices/new, /notices/[id]/edit) 의 "이미지 첨부" 칸
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 공지에 붙일 이미지를 고르는 칸입니다: 큰 회색 상자("이미지를 끌어다 놓거나 선택") + 작은 네모 칸들(대표 / 2 / 3 …)
 * - 이미지를 직접 기억하지 않습니다. 파일을 고르거나, 대표로 지정하거나, 지우면 위(묶음 부품)에 알리기만 합니다.
 *   (기억은 templates/AdminNoticeEditorTemplate.tsx 한 곳)
 *
 * [왜 organisms 인가]
 * - 고르기 상자 + 작은 그림 칸들 + 대표 지정·지우기 버튼이 모여 "이미지 첨부"라는 큰 덩어리를 이루므로 organisms 에 둡니다.
 *
 * [화면 배치 — Figma "9-1. 공지 작성·수정"]
 * - 이름표 "이미지 첨부" → 큰 회색 상자 (가운데 글자 "이미지를 끌어다 놓거나 선택 (여러 장 가능)")
 *   → 아래에 작은 네모 칸 (맨 앞 "대표", 그다음 "2", "3")
 * - Figma 아래 메모 "이미지는 본문에 함께 노출, 대표 이미지 지정" 에 맞춰, 맨 앞 칸이 대표 이미지입니다.
 *
 * ★ 변경 (#117): 고른 사진은 묶음 부품이 바로 서버(/notices/images)에 올립니다. 1장 4MB(서버 요청 크기 제한) · 최대 10장,
 *   JPG·PNG·WEBP 만 받습니다. 올리는 동안(uploading)은 칸이 잠깁니다. 아래 설명 중 5MB·미리 보기만 내용은 이전 기준입니다.
 *
 * [반응하는 것] — 서버로 보내지는 않고 이 화면 안에서만
 * - 상자를 눌러 파일을 고르거나, 파일을 끌어다 놓으면 아래 작은 칸에 미리 보기가 생깁니다. (그림 파일만, 여러 장 가능)
 * - 미리 보기 칸을 누르면 그 이미지가 대표(맨 앞)가 됩니다.
 * - 미리 보기 칸 오른쪽 위 [×] 를 누르면 그 이미지를 뺍니다.
 * - 칸은 이미지가 3장 이하여도 빈 칸 3개를 보여 줍니다. (Figma 모양)
 * - ★ 변경 (2026-12-05, 새 Admin #40 — 사진 1장 5MB · 최대 10장):
 *   · 5MB 를 넘는 사진은 빼고, 남은 자리(10장 − 지금 장수)만큼만 더합니다. 뺀 사진이 있으면 칸 아래에 이유를 알려 줍니다.
 *   · 10장이 차면 고르기 상자를 누를 수 없게 하고 이유를 보여 줍니다. 사진을 지우면 다시 더할 수 있습니다.
 *
 * [값의 출처]
 * - 이미지 한 장의 모양: types/admin-notice-form.ts (AdminNoticeFormImage)
 * - DDL: 서버에 올라간 이미지의 번호는 postMedia, 대표는 posts.thumbnailMediaUuid. 업로드 API 가 없어서 지금은 미리 보기만 (⚠️ 팀 확인 필요)
 * - ★ 변경 (2026-12-05, 새 Admin #40 — 사진 1장 5MB · 최대 10장): 장 수·용량 제한은 Figma·DDL 에 없어, 담당자(오태훈) 결정으로 1장 5MB · 최대 10장을 둡니다.
 *   이 검사는 화면 도우미일 뿐이고 최종 검사는 서버가 합니다 (AGENTS.md). 서버 한도는 업로드 API 확정 때 팀 확인 필요
 *
 * [작동 순서]
 * 1) 묶음 부품이 이미지 목록(images)과 세 개의 "부를 함수"를 넘겨줍니다.
 * 2) 파일을 고르면(onChange) 또는 놓으면(onDrop) 그림 파일만 골라 onAddFiles(파일 목록) 으로 알립니다.
 *    ★ 변경: 그 전에 handleFiles 가 5MB · 10장 기준으로 걸러, 통과한 파일만 알리고 뺀 이유는 limitMessage 에 기억합니다.
 * 3) 작은 칸을 누르면 onSelectCover(id), [×] 를 누르면 onRemove(id) 로 알립니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: AdminNoticeFormImage 타입 (types/admin-notice-form.ts)
 * - 이 부품을 부르는 곳: templates/AdminNoticeEditorTemplate.tsx
 *
 * [Server / Client]
 * - 'use client' 는 없지만, 함수를 받아서 Client Component(묶음 부품) 안에서만 씁니다.
 *   ★ 변경: 안내 글을 기억하는 useState 도 쓰므로 계속 Client Component 안에서만 씁니다.
 * ─────────────────────────────────────────────────────────────
 */

// ★ 변경 (2026-12-05, 새 Admin #40 — 사진 1장 5MB · 최대 10장): 뺀 사진 안내 글을 기억하는 상자
import { useState } from "react";
// 이미지 한 장의 모양
import type { AdminNoticeFormImage } from "@/features/admin/types/admin-notice-form";

// 이 부품이 받는 값: 이미지 목록 / 파일을 더하면 / 대표로 지정하면 / 지우면 부를 함수들
type AdminNoticeImageFieldProps = Readonly<{
  images: AdminNoticeFormImage[];
  onAddFiles: (files: File[]) => void;
  onSelectCover: (imageId: string) => void;
  onRemove: (imageId: string) => void;
  /** ★ 변경 (#117): 사진을 올리는 중이면 true (고르기 칸을 잠금) */
  uploading?: boolean;
}>;

// 빈 칸을 포함해 최소 몇 칸을 보여 줄지 (Figma: 대표 / 2 / 3)
const MIN_SLOT_COUNT = 3;
// ★ 변경 (2026-12-05, 새 Admin #40 — 사진 1장 5MB · 최대 10장): 사진 한 장의 최대 크기 (5MB = 5 × 1024 × 1024 바이트)
// ★ 변경 (#117): 5MB → 4MB (서버를 거쳐 올리므로 Vercel 요청 크기 4.5MB 안쪽)
const MAX_FILE_SIZE = 4 * 1024 * 1024;
// ★ 변경 (#117): 서버가 받는 사진 형식 (media 서비스 규칙)
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
// ★ 변경: 한 공지에 붙일 수 있는 최대 장 수
const MAX_IMAGE_COUNT = 10;

// 이름 붙여 내보내기
export function AdminNoticeImageField({
  images,
  onAddFiles,
  onSelectCover,
  onRemove,
  uploading = false,
}: AdminNoticeImageFieldProps) {
  // 보여 줄 칸 수: 이미지가 3장보다 많으면 그만큼, 아니면 3칸
  const slotCount = Math.max(MIN_SLOT_COUNT, images.length);
  // 0, 1, 2, … 번호 목록 (칸마다 .map() 으로 그리려고 만듦)
  const slotIndexes = Array.from({ length: slotCount }, (_, index) => index);
  // ★ 변경 (2026-12-05, 새 Admin #40 — 사진 1장 5MB · 최대 10장): 뺀 사진이 있을 때 보여 줄 안내 글 (없으면 빈 글자)
  const [limitMessage, setLimitMessage] = useState("");
  // ★ 변경: 10장이 다 찼는지 (차면 고르기 상자를 막음)
  const isFull = images.length >= MAX_IMAGE_COUNT;
  // ★ 변경 (#117): 다 찼거나 올리는 중이면 고르기 잠금
  const isLocked = isFull || uploading;

  // ★ 변경: 고르거나 놓은 파일을 5MB · 10장 기준으로 거른 뒤, 통과한 파일만 위에 알림
  function handleFiles(files: File[]) {
    // 5MB 를 넘는 사진 / 크기가 괜찮은 사진으로 나눔
    // ★ 변경 (#117): JPG·PNG·WEBP 가 아닌 파일은 먼저 뺌
    const wrongType = files.filter((file) => !ACCEPTED_TYPES.includes(file.type));
    const typeOk = files.filter((file) => ACCEPTED_TYPES.includes(file.type));
    const tooLarge = typeOk.filter((file) => file.size > MAX_FILE_SIZE);
    const sizeOk = typeOk.filter((file) => file.size <= MAX_FILE_SIZE);
    // 남은 자리 수 (음수가 되지 않게 0 아래로는 안 내려감)
    const remaining = Math.max(0, MAX_IMAGE_COUNT - images.length);
    // 남은 자리만큼만 앞에서부터 받음, 나머지는 장 수 초과
    const accepted = sizeOk.slice(0, remaining);
    const overCount = sizeOk.length - accepted.length;
    // 통과한 사진이 있으면 위(묶음 부품)에 알림
    if (accepted.length > 0) onAddFiles(accepted);
    // 뺀 이유를 글로 모음 (없으면 빈 글자 → 안내가 사라짐)
    const reasons: string[] = [];
    if (wrongType.length > 0) reasons.push(`JPG·PNG·WEBP가 아닌 파일 ${wrongType.length}개`);
    if (tooLarge.length > 0) reasons.push(`4MB를 넘는 사진 ${tooLarge.length}장`);
    if (overCount > 0) reasons.push(`최대 ${MAX_IMAGE_COUNT}장을 넘는 사진 ${overCount}장`);
    setLimitMessage(reasons.length > 0 ? `${reasons.join("과 ")}은 추가하지 않았어요.` : "");
  }

  return (
    // 이름표 + 상자 + 칸들을 위에서 아래로, 사이 12px. fieldset/legend: 화면 읽기 프로그램이 한 묶음으로 읽음
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 text-label-13 font-bold text-ink">이미지 첨부</legend>

      {/* ── 고르기 상자 ── label 로 만들어서 눌러도 파일 고르기가 열림 */}
      <label
        htmlFor="admin-notice-image-input"
        // 파일을 끌어다 놓을 수 있게: 기본 동작(브라우저가 파일을 열어 버림)을 막고
        onDragOver={(event) => event.preventDefault()}
        // 놓으면 그림 파일만 골라 위에 알림
        onDrop={(event) => {
          // 브라우저가 그 파일을 새 창으로 열지 않게 막음
          event.preventDefault();
          // 놓은 파일들(FileList)을 배열로 바꿔 그림 파일만 남김 (file.type 이 "image/…" 로 시작)
          const files = Array.from(event.dataTransfer.files).filter((file) =>
            file.type.startsWith("image/"),
          );
          // 그림 파일이 하나라도 있을 때만 알림
          // ★ 변경: 10장이 찼으면 놓아도 받지 않음 / 그림 파일이 있으면 5MB · 10장 검사로
          if (isLocked) return;
          if (files.length > 0) handleFiles(files);
        }}
        // flex 가운데 정렬, 높이 112px, 회색 바탕 + 점선 테두리 (Figma 의 회색 상자). focus-within: 안의 입력이 포커스되면 테두리 진하게
        // ★ 변경: 10장이 차면 흐리게 + 손가락 모양 대신 금지 모양, 안내 글과 연결 (화면 읽기 프로그램)
        aria-describedby="admin-notice-image-limit"
        className={`flex h-28 items-center justify-center rounded-md border border-dashed border-border bg-subtle px-4 text-center text-label-13 text-muted focus-within:border-primary ${
          isLocked ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-primary"
        }`}
      >
        {/* ★ 변경: 10장이 차면 안내 글을 바꿈 */}
        {isFull
          ? `사진은 최대 ${MAX_IMAGE_COUNT}장까지예요. 하나를 빼면 다시 추가할 수 있어요`
          : uploading
            ? "사진을 올리고 있어요…"
            : "이미지를 끌어다 놓거나 선택 (여러 장 가능, JPG·PNG·WEBP, 1장 4MB · 최대 10장)"}
        {/* 실제 파일 고르기 칸. sr-only = 눈에는 안 보이지만 키보드·화면 읽기 프로그램은 사용 가능 */}
        {/* accept="image/*": 그림 파일만, multiple: 여러 장 */}
        <input
          id="admin-notice-image-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          // ★ 변경: 10장이 차면 파일 고르기 칸을 끔
          disabled={isLocked}
          className="sr-only"
          onChange={(event) => {
            // 고른 파일들을 배열로 바꿔 위에 알림
            const files = Array.from(event.target.files ?? []);
            // ★ 변경: 바로 알리지 않고 5MB · 10장 검사로
            if (files.length > 0) handleFiles(files);
            // 같은 파일을 지웠다가 다시 고를 수 있게 칸을 비움
            event.target.value = "";
          }}
        />
      </label>

      {/* ── 작은 네모 칸들 ── 가로로, 많으면 다음 줄로, 사이 12px */}
      <ul className="flex flex-wrap gap-3">
        {slotIndexes.map((index) => {
          // 이 칸에 들어갈 이미지 (없으면 undefined = 빈 칸)
          const image = images[index];

          // 빈 칸: 회색 네모에 "대표" 또는 번호
          if (image === undefined) {
            return (
              <li
                key={`empty-${index}`}
                className="flex size-18 items-center justify-center rounded-md border border-border bg-subtle text-label-12 text-muted"
              >
                {index === 0 ? "대표" : index + 1}
              </li>
            );
          }

          // 이미지가 있는 칸
          return (
            // relative: 안의 [×] 버튼을 이 칸 오른쪽 위에 겹쳐 놓으려고
            <li key={image.id} className="relative size-18">
              {/* 칸 전체가 버튼: 누르면 대표로 지정. 그림은 배경으로 (blob 주소라 <img> 대신 배경 사용) */}
              <button
                type="button"
                onClick={() => onSelectCover(image.id)}
                aria-label={`${image.name} ${index === 0 ? "(현재 대표 이미지)" : "대표 이미지로 지정"}`}
                aria-pressed={index === 0}
                style={{ backgroundImage: `url(${image.previewUrl})` }}
                className={`size-full rounded-md border bg-cover bg-center ${
                  index === 0 ? "border-primary" : "border-border"
                }`}
              />
              {/* 맨 앞 칸에는 "대표" 딱지 (왼쪽 아래) */}
              {index === 0 && (
                <span className="pointer-events-none absolute bottom-1 left-1 rounded bg-primary px-1.5 py-0.5 text-label-12 text-white">
                  대표
                </span>
              )}
              {/* 지우기 [×]: 오른쪽 위에 걸쳐 놓음 */}
              <button
                type="button"
                // ★ 변경 (2026-12-05, 새 Admin #40): 빼면 예전 "추가하지 않았어요" 안내도 지움 (지난 일이라 헷갈리지 않게)
                onClick={() => {
                  setLimitMessage("");
                  onRemove(image.id);
                }}
                aria-label={`${image.name} 빼기`}
                className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full border border-border bg-white text-label-12 text-ink hover:bg-subtle"
              >
                ×
              </button>
            </li>
          );
        })}
      </ul>

      {/* ★ 변경 (2026-12-05, 새 Admin #40 — 사진 1장 5MB · 최대 10장): 뺀 사진 안내. role="status" = 글이 바뀌면 화면 읽기 프로그램이 알려 줌 */}
      <p id="admin-notice-image-limit" role="status" className="text-label-12 text-error">
        {limitMessage}
      </p>

      {/* 쓰는 법 안내 */}
      {/* ★ 변경 (2026-12-07 — 화면 메모 정리): "지금은 이 화면에서 미리 보기만 하고 서버로 보내지 않습니다" 는 개발 상태라 뺌 (사진 올리기는 API 연결 때) */}
      <p className="text-label-12 text-muted">그림을 누르면 대표 이미지로 지정됩니다.</p>
    </fieldset>
  );
}
