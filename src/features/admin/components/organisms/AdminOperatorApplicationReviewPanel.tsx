"use client";

/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminOperatorApplicationReviewPanel.tsx
 * 화면: 관리자 운영자 및 사찰 관리 (/operators) → [운영자 신청] 탭 오른쪽의 "입점 신청 검토" 칸
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 표에서 [검토]로 고른 입점 신청 한 건의 자세한 정보를 보여 주는 오른쪽 칸입니다. (학교 비유: 칠판)
 * - 이 칸은 "보여 주기만" 합니다. 어떤 신청을 보여 줄지는 묶음 부품(AdminOperatorsTemplate — 파일 7)이 알려 줍니다.
 * - 아무 신청도 고르지 않았으면 "목록에서 [검토]를 누르면 여기에 신청이 표시됩니다" 안내만 보여 줍니다.
 * - ★ 변경 (새 Admin #34): [반려] [승인]과 서류 [열기]는 연결 전 비활성화하고 이유를 안내합니다.
 *
 * [왜 organisms 인가]
 * - 신청 정보 상자 + 배지 + 증명서 줄 + 검토 기록 + 입력칸 + 버튼을 묶어 "검토"라는 큰 덩어리 하나를 이루는 부품이라 organisms 에 둡니다.
 *
 * [화면 배치 — Figma "4. 운영자 및 사찰 관리" (refs\4. 운영자 및 사찰 관리.png), 위에서 아래로]
 * 1) 제목 "입점 신청 검토"
 * 2) 회색 상자: 큰 글자 = 사업자명(Figma "신청 사찰명" 자리) + 작은 글자 = 신청 정보
 * 3) "API 확인 결과" + 오른쪽 배지
 * 4) "증명서 파일": 파일 이름 + [열기]
 * 5) "검토자 · 검토일" (처리 후 표시)
 * 6) "반려 사유" 여러 줄 입력칸
 * 7) 오른쪽 아래 [반려] [승인]
 *
 * [값의 출처 — DDL로 데이터, Figma로 배치 (03_AI_RULES.md 8-7)]
 * - 신청 정보는 DDL businessApprovalRequests 에 있는 것만: 신청인 아이디, 등록번호 종류·등록번호, 대표자명, 개업일자
 *   (Figma 의 "주소·연락처"는 DDL 에 없어서 넣지 않음. Figma 빨간 메모 "이건 빼는 게 좋을 것 같다"도 팀 확인 필요)
 * - 검토자·검토일·반려 사유: DDL reviewerUuid·reviewedAt·rejectReason (Figma 메모 "DB 칸 없음"과 달리 DDL 에 있음)
 *
 * [이미 처리된 신청(승인·반려)을 고르면] — 판단, 팀 확인 필요
 * - DDL 상 승인·반려는 한 번 처리하면 끝나는 일이라, 처리된 신청은 다시 처리하지 못하게:
 *     검토자·검토일을 보여 주고, 반려 사유는 저장된 글을 읽기 전용으로 보여 주고, [반려] [승인] 버튼은 흐리게(누를 수 없게) 둡니다.
 * - 대기(PENDING) 신청만 반려 사유를 쓸 수 있습니다. 저장 버튼은 API 연결 전까지 비활성화합니다.
 *
 * [작동 순서]
 * 1) 묶음 부품(파일 7)이 지금 고른 신청(없으면 null)을 application 으로 넘겨줍니다.
 * 2) application 이 null 이면 안내 글만 그립니다.
 * 3) 있으면 그 신청의 정보를 위 배치 순서대로 그립니다. 영어 코드 값은 파일 1 의 이름표 목록으로 한글로 바꿉니다.
 * 4) 다른 신청을 고르면 key 가 바뀌어서, 반려 사유 입력칸에 쓰던 글이 새로 비워집니다.
 *    (key = React 에게 "이건 다른 물건이야"라고 알려 주는 이름표. 바뀌면 안의 입력칸을 새로 만듦)
 *
 * [연결점]
 * - 가져다 쓰는 것:
 *     AdminOperatorApplication 타입, adminApiFailureTypeLabels, adminApprovalStatusLabels, adminRegistrationTypeLabels
 *       (src/features/admin/types/admin-operator-application.ts — 파일 1)
 * - 이 부품을 부르는 곳: src/features/admin/components/templates/AdminOperatorsTemplate.tsx (파일 7)
 * - 함께 동작하는 파일: AdminOperatorApplicationTable.tsx (파일 5, [검토]로 신청을 고름)
 * - 본보기로 삼은 코드: src/features/admin/components/organisms/AdminMemberRestrictionPanel.tsx (회원 이용 제한 칸 — 같은 모양)
 * - 쓰는 디자인 이름(globals.css): bg-surface, bg-subtle, bg-white, border-border, text-ink, text-muted, bg-primary,
 *   hover:bg-primary-hover, text-white, text-label-12, text-label-13, text-label-14, text-body-15, focus:border-primary
 *
 * [Server / Client]
 * - 반려 사유 입력과 승인·반려 동작을 처리하는 Client Component입니다. (맨 위 "use client")
 *
 * [★ 변경 — 2026-12-11, #96]
 * - detailNotice: [검토]로 고른 신청을 서버에서 단건 조회하지 못했을 때의 안내 (404 → "…항목을 찾을 수 없습니다.")
 * - 증명서: 파일 번호(certificateMediaUuid)가 있으면 "증명서가 제출되었습니다." + 열람 불가 안내 (파일 열기는 아직 안 됨)
 * - 검토자 이름: 서버 응답에 없어서, 없으면 "검토자 …" 를 빼고 검토일만
 * ─────────────────────────────────────────────────────────────
 */

// 신청 한 건의 "모양(타입)" (모양만 쓰므로 import type)
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  approveOperatorApplicationAction,
  rejectOperatorApplicationAction,
} from "@/features/admin/actions/admin-operator-actions";
import type { AdminOperatorApplication } from "@/features/admin/types/admin-operator-application";
// 영어 코드 → 한글 글자 이름표 목록 3개
import {
  adminApiFailureTypeLabels,
  adminApprovalStatusLabels,
  adminRegistrationTypeLabels,
} from "@/features/admin/types/admin-operator-application";

// 이 부품이 받는 값(props)의 모양
// application: 지금 고른 신청. 아무것도 안 골랐으면 null
// AdminOperatorApplication | null → "AdminOperatorApplication 이거나, 또는 null(없음)" 이라는 뜻
type AdminOperatorApplicationReviewPanelProps = Readonly<{
  application: AdminOperatorApplication | null;
  // ★ 변경 (2026-12-11, #96): 단건 조회 실패 안내 (없으면 null)
  detailNotice: string | null;
  apiConnected: boolean;
}>;

// 큰 버튼 공통 모양 ([반려] [승인]) — 회원 이용 제한 칸의 버튼과 같은 크기
// disabled:...: 처리할 수 없는 버튼은 흐리게 + 마우스 모양을 "금지"로 표시합니다.
const buttonBaseClassName =
  "rounded-md px-4 py-2.5 text-label-14 font-bold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40";

// 작은 테두리 버튼 모양 ([열기]) — 표의 [검토] 버튼과 같은 크기
const smallButtonClassName =
  "rounded-md border border-border px-3 py-1.5 text-label-12 whitespace-nowrap text-ink disabled:cursor-not-allowed disabled:opacity-40";

// ★ 변경 (2026-12-11, #96): 증명서 안내를 버튼 옆 글자로도 보여 줌 (예전: 화면 읽기 전용 "서류 열기는 준비 중이에요.")
//   파일 열기(media 서비스)는 아직 연결 전이라 [열기] 버튼은 계속 잠금
const certificateUnavailable = "현재 이 화면에서 증명서를 열람할 수 없습니다.";
const reviewUnavailable = "승인·반려 저장은 준비 중이에요.";

// 이름 붙여 내보내기: 묶음 부품에서 import { AdminOperatorApplicationReviewPanel } 로 가져다 씁니다.
// ★ 변경 (#115): 서류 형식 · 크기 글자. 예: "PNG · 124KB" (파일 정보를 못 받았으면 안내)
const documentTypeLabels: Record<string, string> = {
  "application/pdf": "PDF",
  "image/jpeg": "JPG",
  "image/png": "PNG",
};

function documentMeta(mimeType: string | null, fileSize: number | null) {
  if (mimeType === null || fileSize === null) return "파일 정보를 불러오지 못했습니다.";
  const type = documentTypeLabels[mimeType] ?? mimeType;
  const size =
    fileSize >= 1024 * 1024
      ? `${(fileSize / (1024 * 1024)).toFixed(1)}MB`
      : `${Math.max(1, Math.round(fileSize / 1024))}KB`;
  return `${type} · ${size}`;
}

export function AdminOperatorApplicationReviewPanel({
  application,
  detailNotice,
  apiConnected,
}: AdminOperatorApplicationReviewPanelProps) {
  return (
    // 흰 카드 상자 (검색줄·표와 같은 모양)
    // section + aria-labelledby: 아래 h2 제목을 이 영역의 이름으로 (화면 읽기 프로그램용)
    // flex flex-col gap-4: 안의 내용을 위에서 아래로, 사이 간격 16px
    <section
      // ★ 변경 (#96): [검토] 링크가 주소 끝 #admin-operator-application-review 로 이 칸까지 내려옴
      id="admin-operator-application-review"
      aria-labelledby="admin-operator-application-review-title"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5"
    >
      {/* 제목 (Figma 글자 "입점 신청 검토") */}
      <h2 id="admin-operator-application-review-title" className="text-body-15 font-bold text-ink">
        입점 신청 검토
      </h2>

      {/* 조건 ? A : B → application 이 null(안 고름)이면 A(안내), 있으면 B(신청 정보) */}
      {/* ★ 변경 (#96): 단건 조회 실패면 안내 → 안 골랐으면 안내 → 골랐으면 신청 정보 */}
      {detailNotice ? (
        <p role="status" className="rounded-md bg-subtle p-4 text-label-13 text-muted">
          {detailNotice}
        </p>
      ) : application === null ? (
        // 안내 글: 회색 상자 안에 흐린 글씨 (회원 이용 제한 칸과 같은 모양)
        <p className="rounded-md bg-subtle p-4 text-label-13 text-muted">
          목록에서 [검토]를 누르면 여기에 신청이 표시됩니다.
        </p>
      ) : (
        // key={application.id}: 다른 신청을 고르면 안의 입력칸(반려 사유)을 새로 만듦 (위 [작동 순서] 4번)
        // ReviewDetail: 신청 한 건의 내용을 그리는 이 파일 전용 조각 (아래에 있음)
        <ReviewDetail key={application.id} application={application} apiConnected={apiConnected} />
      )}
    </section>
  );
}

// ── 아래는 이 파일 안에서만 쓰는 작은 조각 ──
// 신청 한 건의 내용을 그리는 부분을 따로 떼어, 위의 key 로 "다른 신청이면 새로 만들기"를 쉽게 하려는 것입니다.
// export 하지 않으므로 다른 파일에서는 쓸 수 없습니다. (이 파일 전용)
type ReviewDetailProps = Readonly<{
  application: AdminOperatorApplication;
  apiConnected: boolean;
}>;

function ReviewDetail({ application, apiConnected }: ReviewDetailProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [rejectReason, setRejectReason] = useState(application.rejectReason ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const isPendingStatus = application.status === "PENDING";

  return (
    // 안의 내용을 위에서 아래로, 사이 간격 16px
    <div className="flex flex-col gap-4">
      {/* ── 2) 신청 정보 (회색 상자) ── */}
      <div className="rounded-md bg-subtle p-4">
        {/* 큰 글자: 사업자명(단체명). Figma "신청 사찰명" 자리. break-all: 긴 이름이 칸을 넘으면 줄바꿈 */}
        <p className="text-label-14 font-bold break-all text-ink">{application.businessName}</p>
        {/* 작은 글자 줄 1: 등록번호 종류 + 번호 (예: "사업자등록번호 000-00-00001") */}
        {/* adminRegistrationTypeLabels[...]: BUSINESS → "사업자등록번호" 로 바꿈 */}
        <p className="mt-1 text-label-12 text-muted">
          {adminRegistrationTypeLabels[application.registrationType]}{" "}
          {application.registrationNumber}
        </p>
        {/* 작은 글자 줄 2: 대표자 · 개업일자 (" · " 로 구분, Figma 의 가운데 점 모양) */}
        <p className="mt-1 text-label-12 text-muted">
          대표자 {application.representativeName} · 개업일자 {application.openingDate}
        </p>
        {/* 작은 글자 줄 3: 신청인 아이디 · 신청일 */}
        <p className="mt-1 text-label-12 text-muted">
          신청인 {application.operatorLoginId} · 신청일 {application.createdAt}
        </p>
      </div>

      {/* ── 3) API 확인 결과 + 배지 ── */}
      {/* flex justify-between: 왼쪽 이름표, 오른쪽 배지 (Figma 배치) */}
      {/* border-b pb-4: 아래 경계선과 여백 (Figma 의 구분선) */}
      <div className="flex items-center justify-between gap-2 border-b border-border pb-4">
        <p className="text-label-13 font-bold text-ink">API 확인 결과</p>
        {/* 진한 배지 (Figma 에서 이 자리 배지는 진함). 글자는 이름표 목록으로: API_ERROR → "조회 실패" */}
        <span className="inline-block rounded-full bg-primary px-2.5 py-0.5 text-label-12 whitespace-nowrap text-white">
          {adminApiFailureTypeLabels[application.apiFailureType]}
        </span>
      </div>

      {/* ── 4) 증명서 파일 ── */}
      <div className="flex flex-col gap-2 border-b border-border pb-4">
        <p className="text-label-13 font-bold text-ink">증명서 파일</p>
        {/* ★ 변경 (#96): 파일 번호(서버) 또는 파일 이름(임시 데이터)이 있으면 제출됨. 이름이 없으면 "증명서가 제출되었습니다." */}
        {/* ★ 변경 (#115): 서버 신청이면 서류마다 이름 · 형식 · 크기와 [열기](새 탭, 서버가 5분짜리 보기 주소로 보냄) */}
        {application.documents && application.documents.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {application.documents.map((file, index) => (
              <li key={file.mediaUuid} className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-label-13 wrap-anywhere text-ink">
                    {file.fileName ?? `증빙 서류 ${index + 1}`}
                  </p>
                  <p className="mt-1 text-label-12 text-muted">
                    {documentMeta(file.mimeType, file.fileSize)}
                  </p>
                </div>
                <a
                  href={`/operators/documents/${encodeURIComponent(file.mediaUuid)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${file.fileName ?? `증빙 서류 ${index + 1}`} 새 탭에서 열기`}
                  className={smallButtonClassName}
                >
                  열기
                </a>
              </li>
            ))}
          </ul>
        ) : application.certificateMediaUuid || application.certificateFileName ? (
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-label-13 wrap-anywhere text-ink">
                {application.certificateFileName ?? "증명서가 제출되었습니다."}
              </p>
              <p
                id="admin-operator-certificate-unavailable"
                className="mt-1 text-label-12 text-muted"
              >
                {certificateUnavailable}
              </p>
            </div>
            <button
              type="button"
              disabled
              title={certificateUnavailable}
              aria-describedby="admin-operator-certificate-unavailable"
              className={smallButtonClassName}
            >
              열기
            </button>
          </div>
        ) : (
          // 증명서가 없을 때 흐린 안내 글
          <p className="text-label-13 text-muted">제출된 증명서가 없습니다.</p>
        )}
      </div>

      {/* ── 5) 검토자 · 검토일 (처리 후 표시) ── */}
      {/* 조건 ? A : B → 처리된 신청(검토일이 있음)이면 A(검토자·검토일·상태), 대기면 B(Figma 안내 글) */}
      {application.reviewedAt ? (
        <p className="text-label-12 text-muted">
          {/* 예: "검토자 관리자 예시 · 검토일 2026.11.22 · 승인" */}
          {/* ★ 변경 (#96): 서버 응답에는 검토자 이름이 없음 → 있을 때만 "검토자 …" */}
          {application.reviewerName ? `검토자 ${application.reviewerName} · ` : null}검토일{" "}
          {application.reviewedAt} · {adminApprovalStatusLabels[application.status]}
        </p>
      ) : (
        <p className="text-label-12 text-muted">검토자 · 검토일 (처리 후 표시)</p>
      )}

      {/* ── 6) 반려 사유 ── */}
      <div className="flex flex-col gap-2">
        {/* htmlFor 와 textarea 의 id 가 같아야 이름표와 칸이 연결됨 (이름표를 누르면 칸에 커서) */}
        <label
          htmlFor="admin-operator-application-reject-reason"
          className="text-label-13 font-bold text-ink"
        >
          반려 사유
        </label>
        {/* textarea: 여러 줄 글자 입력칸. rows={4}: 처음 높이 4줄 */}
        {/* defaultValue: 반려된 신청이면 저장된 사유를 미리 보여 줌, 아니면 빈칸 (?? "" = 값이 없으면 빈 글자) */}
        {/* readOnly={!isPendingStatus}: 처리된 신청은 읽기만 가능 (다시 쓰지 못하게) */}
        {/* maxLength={500}: DDL rejectReason VARCHAR(500) 과 같은 글자 수 제한 */}
        {/* placeholder: 대기 신청일 때만 안내 글자 */}
        {/* resize-none: 칸 크기를 마우스로 늘리지 못하게 (모양 유지), read-only:bg-subtle: 읽기 전용이면 회색 배경 */}
        <textarea
          id="admin-operator-application-reject-reason"
          rows={4}
          maxLength={500}
          value={rejectReason}
          onChange={(event) => setRejectReason(event.target.value)}
          readOnly={!isPendingStatus}
          placeholder={isPendingStatus ? "반려할 때 사유를 적어 주세요." : undefined}
          className="resize-none rounded-md border border-border bg-white p-3 text-label-13 text-ink outline-none focus:border-primary read-only:bg-subtle"
        />
      </div>

      {/* ── 7) [반려] [승인] ── */}
      {/* ★ 변경 (새 Admin #34): 저장할 수 없는 이유를 두 버튼에 연결합니다. */}
      <span id="admin-operator-review-unavailable" className="sr-only">
        {reviewUnavailable}
      </span>
      {/* justify-end: 오른쪽 끝으로 붙임, gap-2: 버튼 사이 8px */}
      {message !== null ? (
        <p role="status" className="text-label-13 text-muted">
          {message}
        </p>
      ) : null}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          disabled={!isPendingStatus || !apiConnected || isPending}
          title={apiConnected ? undefined : reviewUnavailable}
          aria-describedby={apiConnected ? undefined : "admin-operator-review-unavailable"}
          className={`${buttonBaseClassName} border border-border text-ink`}
          onClick={() => {
            if (!apiConnected || !isPendingStatus) return;
            startTransition(async () => {
              const result = await rejectOperatorApplicationAction(application.id, rejectReason);
              setMessage(result.ok ? "반려했습니다." : result.message);
              if (result.ok) router.refresh();
            });
          }}
        >
          반려
        </button>
        <button
          type="button"
          disabled={!isPendingStatus || !apiConnected || isPending}
          title={apiConnected ? undefined : reviewUnavailable}
          aria-describedby={apiConnected ? undefined : "admin-operator-review-unavailable"}
          className={`${buttonBaseClassName} bg-primary text-white`}
          onClick={() => {
            if (!apiConnected || !isPendingStatus) return;
            startTransition(async () => {
              const result = await approveOperatorApplicationAction(application.id);
              setMessage(result.ok ? "승인했습니다." : result.message);
              if (result.ok) router.refresh();
            });
          }}
        >
          승인
        </button>
      </div>
    </div>
  );
}
