/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/components/templates/AdminProgramsTemplate.tsx
 * 화면: 관리자 프로그램 관리 (/programs) 의 "프로그램 목록 + 운영 상태 조치 + 회차 현황" 묶음
 * ─────────────────────────────────────────────────────────────
 *
 * [이 파일은 무엇인가]
 * - 왼쪽 프로그램 목록 표와, 오른쪽 위 "운영 상태 조치"·오른쪽 아래 "회차 현황" 칸을 나란히 놓는 묶음 부품입니다.
 * - "지금 고른 프로그램이 무엇인지"를 이 파일 한 곳에서만 기억합니다. (학교 비유: 선생님)
 *     표(학생)는 버튼이 눌리면 알리기만 하고, 오른쪽 두 칸(칠판)은 알려 준 프로그램을 보여 주기만 합니다.
 *   → 기억하는 곳이 하나라서 세 칸이 서로 엇갈리지 않습니다. (회원 관리·운영자 신청과 같은 방식)
 * - 고른 것은 화면 안에서만 기억합니다. 새로고침하면 처음으로 돌아가는 것이 정상입니다. (저장 없음)
 *
 * [왜 templates 인가]
 * - organisms(표, 조치 칸, 회차 칸)를 배치하고 연결하는 부품이라 templates 에 둡니다.
 *
 * [화면 배치 — Figma "5. 프로그램 관리"]
 * - 큰 화면(1280px 이상): 왼쪽 표(넓게) + 오른쪽 360px 에 조치 칸 위, 회차 칸 아래
 * - 작은 화면: 표 → 조치 칸 → 회차 칸 순서로 위아래로 쌓음
 *
 * [작동 순서]
 * 1) 페이지가 임시 프로그램 목록을 programs 로 넘겨줍니다.
 * 2) useState 로 "지금 고른 프로그램 번호"를 기억합니다. 처음은 null(아무것도 안 고름)
 * 3) 표에서 [운영 중지]/[운영 재개]를 누르면 handleSelectProgram 이 그 번호를 기억 상자에 넣습니다.
 * 4) 기억이 바뀌면 다시 그려져 표의 고른 줄이 칠해지고, 오른쪽 두 칸에 그 프로그램이 나옵니다.
 * 5) 조치 칸의 [취소]를 누르면 handleCancel 이 기억을 null 로 비웁니다.
 *
 * [연결점]
 * - 가져다 쓰는 것: useState("react"), AdminProgram 타입, AdminProgramTable, AdminProgramActionPanel, AdminProgramSchedulePanel
 * - 이 부품을 부르는 것: src/app/(admin)/programs/page.tsx
 * - 본보기: templates/AdminOperatorsTemplate.tsx (#20), AdminMembersTemplate.tsx (#18)
 *   (#38 에서 배운 것: 작은 화면에서 표가 칸을 밀어내지 않게 grid-cols-[minmax(0,1fr)] 를 처음부터 넣음)
 *
 * [Client Component]
 * - 맨 위 "use client": useState(기억 상자)와 클릭 반응은 브라우저에서만 되므로 필요합니다.
 * - 이 화면에서 'use client' 는 이 파일 하나뿐입니다. (페이지·검색줄은 서버 부품)
 * ─────────────────────────────────────────────────────────────
 */

// 이 파일은 브라우저에서도 실행되는 Client Component 라는 표시 (파일 맨 위 코드 줄)
"use client";

// useState: 값이 바뀌면 화면을 다시 그려 주는 "기억 상자"
import { useRef, useState, useTransition } from "react";
// ★ 변경 (2026-12-10 — 관리자 API 연결 5단계): + 관리자 중지 상태 불러오기 · 중지 · 재개
import {
  loadProgramSchedulesAction,
  loadProgramSuspensionAction,
  resumeProgramAction,
  suspendProgramAction,
} from "@/features/admin/actions/admin-program-actions";
// ★ 변경 (5단계): 서버 중지 상태 모양 (type 만)
import type { AdminProgramSuspension } from "@/features/admin/api/admin-program-temple-api";
import type { AdminProgramActionMessage } from "@/features/admin/components/organisms/AdminProgramActionPanel";
import type { AdminProgramSchedule } from "@/features/admin/types/admin-program";
// 프로그램 한 개의 모양
import type { AdminProgram } from "@/features/admin/types/admin-program";
// 왼쪽 프로그램 목록 표
import { AdminProgramTable } from "@/features/admin/components/organisms/AdminProgramTable";
// 오른쪽 위 운영 상태 조치 칸
import { AdminProgramActionPanel } from "@/features/admin/components/organisms/AdminProgramActionPanel";
// 오른쪽 아래 회차 현황 칸
import { AdminProgramSchedulePanel } from "@/features/admin/components/organisms/AdminProgramSchedulePanel";

// 이 부품이 받는 값: programs = 프로그램 목록
type AdminProgramsTemplateProps = Readonly<{
  programs: AdminProgram[];
  apiConnected: boolean;
}>;

// 이름 붙여 내보내기: 페이지에서 import { AdminProgramsTemplate } 로 씁니다.
export function AdminProgramsTemplate({ programs, apiConnected }: AdminProgramsTemplateProps) {
  // 기억 상자: 지금 고른 프로그램 번호 (처음은 null)
  const [selectedProgramId, setSelectedProgramId] = useState<string | null>(null);
  const [schedules, setSchedules] = useState<AdminProgramSchedule[] | null>(null);
  const [schedulesLoading, setSchedulesLoading] = useState(false);
  // ★ 변경 (2026-12-10 — PR #77 검사): 회차를 못 불러왔는지. 예전에는 실패해도 빈 목록이라 "등록된 회차가 없습니다" 로 잘못 보였음
  const [schedulesFailed, setSchedulesFailed] = useState(false);
  const [, startTransition] = useTransition();
  // ★ 변경 (2026-12-10 — PR #77 리뷰): 빠르게 프로그램을 바꿔 고를 때 이전 요청 응답이 섞이지 않게 함
  const scheduleRequestIdRef = useRef(0);
  // ★ 변경 (5단계): 고른 프로그램의 서버 관리자 중지 상태 · 불러오는 중 · 실패 · 저장 중 · 결과 안내
  const [suspension, setSuspension] = useState<AdminProgramSuspension | null>(null);
  const [suspensionLoading, setSuspensionLoading] = useState(false);
  const [suspensionFailed, setSuspensionFailed] = useState(false);
  const [actionPending, setActionPending] = useState(false);
  const [actionMessage, setActionMessage] = useState<AdminProgramActionMessage | null>(null);
  // ★ 변경 (5단계): 서버에서 알게 된 중지 여부 (프로그램 번호 → 참/거짓). 목록 API 에 이 칸이 없어서,
  //   고르거나 바꾼 프로그램만 표의 "관리자 중지" 표시를 서버 값으로 맞춤
  const [knownSuspended, setKnownSuspended] = useState<Record<string, boolean>>({});
  const suspensionRequestIdRef = useRef(0);

  // ★ 변경 (5단계): 표와 조치 칸에 넘길 목록 — 서버에서 알게 된 중지 여부를 덮어씀
  const shownPrograms = programs.map((program) =>
    program.id in knownSuspended
      ? { ...program, adminSuspended: knownSuspended[program.id] }
      : program,
  );

  // 기억한 번호로 목록에서 그 프로그램 찾기 (없으면 null)
  const selectedProgram = shownPrograms.find((program) => program.id === selectedProgramId) ?? null;

  // ★ 변경 (5단계): 서버 중지 상태를 기억하고, 표 표시도 맞춤
  function rememberSuspension(programId: string, next: AdminProgramSuspension) {
    setSuspension(next);
    setKnownSuspended((current) => ({ ...current, [programId]: next.adminSuspended }));
  }

  // 표에서 버튼이 눌리면: 그 프로그램 번호를 기억
  function handleSelectProgram(program: AdminProgram) {
    setSelectedProgramId(program.id);
    // ★ 변경 (5단계): 다른 프로그램을 고르면 지난 결과 안내를 지움
    setActionMessage(null);
    if (!apiConnected) {
      setSchedules(null);
      return;
    }
    const requestId = ++scheduleRequestIdRef.current;
    setSchedulesLoading(true);
    setSchedulesFailed(false);
    setSchedules(null);
    startTransition(async () => {
      const result = await loadProgramSchedulesAction(program.id);
      if (requestId !== scheduleRequestIdRef.current) return;
      setSchedulesLoading(false);
      if (result.ok) setSchedules(result.data ?? []);
      else {
        // ★ 변경 (2026-12-10 — PR #77 검사): 실패를 따로 표시 → 회차 칸이 "불러오지 못했습니다" 를 보여 줌
        setSchedules([]);
        setSchedulesFailed(true);
      }
    });
    // ★ 변경 (5단계): 관리자 중지 상태도 같이 불러옴 (회차와 따로 — 빠르게 바꿔 골라도 섞이지 않게 번호표 사용)
    const suspensionRequestId = ++suspensionRequestIdRef.current;
    setSuspension(null);
    setSuspensionLoading(true);
    setSuspensionFailed(false);
    startTransition(async () => {
      const result = await loadProgramSuspensionAction(program.id);
      if (suspensionRequestId !== suspensionRequestIdRef.current) return;
      setSuspensionLoading(false);
      if (result.ok && result.data) rememberSuspension(program.id, result.data);
      else setSuspensionFailed(true);
    });
  }

  // ★ 변경 (5단계): [운영 중지] — 사유는 조치 칸이 확인 창까지 받은 뒤 넘김 (빈 사유면 Server Action 이 안내를 돌려줌)
  function handleSuspend(reason: string) {
    if (selectedProgram === null || actionPending) return;
    const programId = selectedProgram.id;
    const requestId = suspensionRequestIdRef.current;
    setActionPending(true);
    setActionMessage(null);
    startTransition(async () => {
      const result = await suspendProgramAction(programId, reason);
      setActionPending(false);
      // 그사이 다른 프로그램을 골랐으면 결과를 이 칸에 섞지 않음 (표 표시만 맞춤)
      if (requestId !== suspensionRequestIdRef.current) {
        if (result.ok && result.data) {
          const next = result.data;
          setKnownSuspended((current) => ({ ...current, [programId]: next.adminSuspended }));
        }
        return;
      }
      if (!result.ok) {
        setActionMessage({ kind: "error", text: result.message });
        return;
      }
      if (result.data) rememberSuspension(programId, result.data);
      setActionMessage({ kind: "info", text: "운영을 중지했습니다." });
    });
  }

  // ★ 변경 (5단계): [운영 재개] — 확인 창 없이 (규칙 8-18 ③)
  function handleResume() {
    if (selectedProgram === null || actionPending) return;
    const programId = selectedProgram.id;
    const requestId = suspensionRequestIdRef.current;
    setActionPending(true);
    setActionMessage(null);
    startTransition(async () => {
      const result = await resumeProgramAction(programId);
      setActionPending(false);
      if (requestId !== suspensionRequestIdRef.current) {
        if (result.ok && result.data) {
          const next = result.data;
          setKnownSuspended((current) => ({ ...current, [programId]: next.adminSuspended }));
        }
        return;
      }
      if (!result.ok) {
        setActionMessage({ kind: "error", text: result.message });
        return;
      }
      if (result.data) rememberSuspension(programId, result.data);
      setActionMessage({ kind: "info", text: "운영을 재개했습니다." });
    });
  }

  // 조치 칸에서 [취소]가 눌리면: 기억을 비움 → 오른쪽 두 칸이 안내 글로 돌아감
  function handleCancel() {
    scheduleRequestIdRef.current += 1;
    // ★ 변경 (5단계): 중지 상태 요청도 무시하고 상태 · 안내를 비움
    suspensionRequestIdRef.current += 1;
    setSelectedProgramId(null);
    setSchedules(null);
    // ★ 변경 (2026-12-10 — PR #77 검사): 실패 표시도 지움
    setSchedulesFailed(false);
    setSuspension(null);
    setSuspensionLoading(false);
    setSuspensionFailed(false);
    setActionMessage(null);
  }

  return (
    // 바둑판(grid) 배치
    // grid-cols-[minmax(0,1fr)]: 작은 화면에서 한 칸이 표만큼 늘어나지 않게 (#38 교훈)
    // xl:grid-cols-[minmax(0,1fr)_360px]: 큰 화면에서 왼쪽 표 + 오른쪽 360px (회차 표가 들어가게 #20 의 320px 보다 조금 넓게)
    // items-start: 위쪽 맞춤, gap-6: 사이 24px
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      {/* 왼쪽: 프로그램 목록 표. 목록, 고른 번호, 고르면 부를 함수를 넘김 */}
      {/* ★ 변경 (5단계): programs → shownPrograms (서버에서 알게 된 관리자 중지 여부를 표에도 반영) */}
      <AdminProgramTable
        programs={shownPrograms}
        selectedProgramId={selectedProgramId}
        onSelectProgram={handleSelectProgram}
      />

      {/* 오른쪽: 조치 칸(위)과 회차 칸(아래)을 세로로 쌓기, 사이 24px */}
      {/* min-w-0: 회차 표가 이 칸을 밀어내지 않게 */}
      <div className="flex min-w-0 flex-col gap-6">
        {/* 운영 상태 조치: 고른 프로그램 + [취소] 함수 */}
        {/* ★ 변경 (5단계): + 서버 연결 · 중지 상태 · 저장 중 · 결과 안내 · 중지/재개 함수 */}
        <AdminProgramActionPanel
          program={selectedProgram}
          onCancel={handleCancel}
          apiConnected={apiConnected}
          suspension={suspension}
          suspensionLoading={suspensionLoading}
          suspensionFailed={suspensionFailed}
          pending={actionPending}
          message={actionMessage}
          onSuspend={handleSuspend}
          onResume={handleResume}
        />
        {/* 회차 현황: 같은 프로그램의 회차 */}
        <AdminProgramSchedulePanel
          program={selectedProgram}
          schedules={apiConnected ? schedules : null}
          loading={schedulesLoading}
          failed={apiConnected && schedulesFailed}
        />
      </div>
    </div>
  );
}
