/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/organisms/AdminBoardForms.tsx  (★ 새 파일 2026-12-11, #104)
 * 화면: 게시판 관리 (/community/boards) 오른쪽의 등록 · 설정 · 권한 · 비활성화 폼
 * ─────────────────────────────────────────────────────────────
 * [Client Component]
 * - 입력 · 처리 중 · 결과 안내 상태를 기억해야 해서 'use client'. 저장은 Server Action 이 서버에서 다시 검사한 뒤 API 호출
 * - 화면 쪽 입력 제한(코드 모양 · 30자 · 이름 50자 · 0~10)은 편의용이고, 진짜 검사는 서버(actions)에서 다시 합니다.
 * - ★ 변경 (2026-12-11, PR #105 리뷰): 권한 폼은 처음 불러온 권한을 함께 보내, 서버가 "다른 관리자가 먼저 바꿨는지" 확인합니다.
 *   바뀌었으면 저장하지 않고 안내하며, 서버가 다시 보낸 최신 권한으로 체크칸이 다시 그려집니다.
 * ─────────────────────────────────────────────────────────────
 */

"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import {
  createBoardAction,
  deactivateBoardAction,
  saveBoardPermissionsAction,
  updateBoardAction,
} from "../../actions/admin-board-actions";
import type { AdminActionResult } from "../../api/admin-action-result";
import {
  boardFeatureLabels,
  boardFeatures,
  boardRoleLabels,
  type AdminBoard,
  type BoardPermission,
} from "../../types/admin-board";

// 흰 카드 상자 · 입력칸 · 버튼 공통 모양
const card = "min-w-0 rounded-xl border border-border bg-surface p-5";
const input = "w-full rounded-md border border-border bg-white px-3 py-2";
const button =
  "self-start rounded-md border border-border px-4 py-2 font-bold hover:bg-subtle disabled:opacity-50";

// 세 폼이 함께 쓰는 "보내기 틀" 이 받는 값 (submit = 보낼 함수, confirm = 있으면 보내기 전 확인 창 문장)
type ActionFormProps = {
  submit: (data: FormData) => Promise<AdminActionResult>;
  label: string;
  success: string;
  children?: ReactNode;
  confirm?: string;
  resetOnSuccess?: boolean;
  disabled?: boolean;
};

// 보내기 틀: 확인 창 → 보내는 중 잠금(두 번 보내기 막음) → 결과 안내. 등록 성공이면 칸 비움
function ActionForm({
  submit,
  label,
  success,
  children,
  confirm,
  resetOnSuccess,
  disabled,
}: ActionFormProps) {
  const inFlight = useRef(false);
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<AdminActionResult | null>(null);

  return (
    <form
      className="space-y-3 text-label-14"
      onSubmit={(event) => {
        event.preventDefault();
        if (inFlight.current || disabled || (confirm && !window.confirm(confirm))) return;
        const form = event.currentTarget;
        const data = new FormData(form);
        inFlight.current = true;
        setResult(null);
        startTransition(async () => {
          try {
            const response = await submit(data);
            setResult(response);
            if (response.ok && resetOnSuccess) form.reset();
          } catch {
            setResult({
              ok: false,
              reason: "unavailable",
              message: "요청 결과를 확인하지 못했습니다.",
            });
          } finally {
            inFlight.current = false;
          }
        });
      }}
    >
      {!disabled && (
        <fieldset disabled={pending} className="flex min-w-0 flex-col gap-4">
          {children}
          <button type="submit" className={button}>
            {pending ? "처리 중…" : label}
          </button>
        </fieldset>
      )}
      {result && (
        <p role={result.ok ? "status" : "alert"} className="text-label-13">
          {result.ok ? success : result.message}
        </p>
      )}
    </form>
  );
}

// 게시판 등록(board 없음) / 설정 저장(board 있음) 폼. 코드는 등록 때만 입력 (그 뒤 못 바꿈)
export function AdminBoardSettingsForm({ board }: { board?: AdminBoard }) {
  return (
    <section className={card} aria-labelledby="board-settings-title">
      <h2 id="board-settings-title" className="mb-4 text-body-15 font-bold">
        {board ? "게시판 설정" : "게시판 등록"}
      </h2>
      <ActionForm
        submit={board ? updateBoardAction.bind(null, board.code) : createBoardAction}
        label={board ? "설정 저장" : "게시판 등록"}
        success={board ? "게시판 설정을 저장했습니다." : "게시판을 등록했습니다."}
        resetOnSuccess={!board}
      >
        {!board && (
          <label className="flex flex-col gap-1">
            게시판 코드
            <input
              name="code"
              maxLength={30}
              pattern="[A-Z][A-Z0-9_]*"
              required
              className={input}
            />
            <span className="text-label-12 text-muted">
              예시 NOTICE_2026. 등록 후에는 코드가 고정됩니다.
            </span>
          </label>
        )}
        <label className="flex flex-col gap-1">
          게시판 이름
          <input name="name" defaultValue={board?.name} maxLength={50} required className={input} />
        </label>
        <fieldset className="grid min-w-0 grid-cols-2 gap-3">
          <legend className="mb-2 font-bold">사용 기능</legend>
          {boardFeatures.map((feature) => (
            <label key={feature} className="flex items-start gap-2">
              <input type="checkbox" name={feature} defaultChecked={board?.[feature]} />
              {boardFeatureLabels[feature]}
            </label>
          ))}
        </fieldset>
        <label className="flex flex-col gap-1">
          상단 고정 최대 개수
          <input
            type="number"
            name="maxPinCount"
            min={0}
            max={10}
            step={1}
            defaultValue={board?.maxPinCount ?? 0}
            required
            className={input}
          />
        </label>
      </ActionForm>
    </section>
  );
}

// 역할별 권한 폼: 역할 4개 × 열람 · 작성. 비회원 작성 칸은 잠금 (백엔드가 막는 값)
export function AdminBoardPermissionsForm({
  code,
  permissions,
}: {
  code: string;
  permissions: BoardPermission[];
}) {
  // 처음 값과 달라진 역할만 골라 보냄 (백엔드는 보낸 역할만 저장). 바뀐 것이 없으면 보내지 않고 안내
  async function savePermissions(data: FormData): Promise<AdminActionResult> {
    const changes = permissions
      .map(({ role }) => ({
        role,
        canRead: data.get(`${role}-read`) === "on",
        canWrite: data.get(`${role}-write`) === "on",
      }))
      .filter(
        (value, index) =>
          value.canRead !== permissions[index].canRead ||
          value.canWrite !== permissions[index].canWrite,
      );
    if (!changes.length) {
      return { ok: false, reason: "validation", message: "변경된 권한이 없습니다." };
    }
    // ★ 변경 (PR #105 리뷰): 처음 불러온 권한(permissions)도 함께 → 서버가 최신 권한과 비교
    return saveBoardPermissionsAction(code, changes, permissions);
  }

  return (
    <section className={card} aria-labelledby="board-permissions-title">
      <h2 id="board-permissions-title" className="mb-4 text-body-15 font-bold">
        역할별 권한
      </h2>
      <ActionForm submit={savePermissions} label="권한 저장" success="게시판 권한을 저장했습니다.">
        {permissions.map(({ role, canRead, canWrite }) => (
          // ★ 변경 (PR #105 리뷰): key 에 값까지 넣음 → 최신 권한이 오면 체크칸을 새 값으로 다시 그림 (안내 글은 그대로 남음)
          <fieldset
            key={`${role}-${canRead}-${canWrite}`}
            className="flex flex-wrap gap-x-4 gap-y-2"
          >
            <legend className="mb-1 font-bold">{boardRoleLabels[role]}</legend>
            <label className="flex items-center gap-2">
              <input type="checkbox" name={`${role}-read`} defaultChecked={canRead} />
              열람
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name={`${role}-write`}
                defaultChecked={canWrite}
                disabled={role === "GUEST"}
              />
              작성
            </label>
          </fieldset>
        ))}
      </ActionForm>
    </section>
  );
}

// 게시판 비활성화: 되돌리는 주소가 없어 확인 창을 거침 (규칙 8-18). 게시판을 안 골랐으면 그리지 않음
export function AdminBoardDeactivateForm({
  board,
  selectedCode,
}: {
  board?: AdminBoard;
  selectedCode: string;
}) {
  if (!selectedCode) return null;
  return (
    <ActionForm
      key={selectedCode}
      submit={() => deactivateBoardAction(selectedCode)}
      disabled={!board}
      label="게시판 비활성화"
      confirm={
        board && `‘${board.name}’ 게시판을 비활성화하시겠습니까? 운영 중 목록에서 숨겨집니다.`
      }
      success="게시판을 비활성화했습니다."
    />
  );
}
