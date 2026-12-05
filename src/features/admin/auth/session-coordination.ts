/**
 * ─────────────────────────────────────────────────────────────
 * 파일: src/features/admin/auth/session-coordination.ts
 * 화면: 관리자 앱 전체 — 같은 브라우저의 여러 탭이 로그인 연장(갱신)·로그아웃을 "차례대로" 하게 돕는 도구
 * ─────────────────────────────────────────────────────────────
 *
 * ★ 새 파일 (2026-12-05, PR #27 리뷰 반영 — 미현 님 인라인 코멘트 2건)
 *
 * [이 파일은 무엇인가]
 * - 같은 브라우저의 관리자 탭들은 로그인 쿠키 하나를 함께 씁니다. 두 탭이 동시에 갱신하거나,
 *   한 탭이 갱신하는 동안 다른 탭이 로그아웃하면 쿠키가 엉킬 수 있어 "한 번에 한 탭만" 하게 합니다.
 * - 도구 3가지:
 *   ① runExclusive(일): 차례 지키기. 브라우저에 Web Locks 가 있으면 그것을, 없으면 localStorage "임대 표시"로 대신합니다.
 *      (리뷰 1: Web Locks 미지원 브라우저에서도 갱신이 되도록)
 *   ② announceLogout(): "방금 로그아웃했어요"를 다른 탭에 알리고 시각을 남깁니다.
 *   ③ lastLogoutAt(): 마지막 로그아웃 시각. 갱신을 마친 탭이 "내가 갱신하는 사이에 로그아웃이 있었나"를 확인합니다.
 *      (리뷰 2: 늦게 끝난 갱신이 로그아웃으로 지운 세션을 되살리면, 바로 다시 로그아웃해 새 토큰까지 폐기)
 * - 여기에는 토큰·비밀값을 두지 않습니다. 남기는 것은 시각과 탭 구분용 임의 글자뿐입니다.
 *
 * [한계 — 백엔드 확인 필요]
 * - 같은 브라우저 안의 경쟁만 막습니다. "로그아웃하면 같은 로그인에서 나온 토큰을 모두 폐기"하는
 *   서버 쪽 처리(세션 세대·폐기 상태 확인)는 Gateway/Auth 서버의 일이라, 그 동작은 백엔드 확인이 필요합니다.
 *
 * [작동 순서]
 * 1) AdminSessionControls 가 갱신·로그아웃을 runExclusive 안에서 실행
 * 2) 로그아웃 버튼을 누르면 먼저 announceLogout → 다른 탭은 알림을 받고 로그인 화면으로
 * 3) 갱신을 마친 탭은 lastLogoutAt() 이 갱신 시작 시각 뒤면 다시 로그아웃
 *
 * [연결점]
 * - 이 파일을 쓰는 곳: components/organisms/AdminSessionControls.tsx
 *
 * [Server / Client]
 * - window·localStorage·BroadcastChannel 을 쓰므로 브라우저(Client Component)에서만 부릅니다.
 * ─────────────────────────────────────────────────────────────
 */

// Web Locks 의 자물쇠 이름 (예전 AdminSessionControls 안의 이름 그대로)
const LOCK_NAME = "nirvana-admin-session";
// Web Locks 가 없을 때 쓰는 localStorage 임대 표시의 열쇠 이름
const LEASE_KEY = "nirvana-admin-session-lease";
// 마지막 로그아웃 시각을 남기는 열쇠 이름
const LOGOUT_KEY = "nirvana-admin-session-logout-at";
// 탭끼리 소식을 주고받는 통로 이름
const CHANNEL_NAME = "nirvana-admin-session";
// 임대 한 번의 길이: 서버 요청 제한(10초)보다 넉넉히. 탭이 닫혀 임대가 남아도 이 시간이 지나면 다른 탭이 가져감
const LEASE_MS = 15_000;
// 임대를 기다리는 최대 시간: 이보다 오래 막히면 기다리지 않고 진행 (영원히 멈추지 않게)
const WAIT_LIMIT_MS = LEASE_MS * 2;

// 탭 사이 소식의 모양: 로그아웃 알림 하나뿐
type SessionMessage = Readonly<{ type: "logout"; at: number }>;

// localStorage 는 사생활 보호 모드 등에서 막힐 수 있어 항상 try 로 감쌈
function readStorage(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function removeStorage(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // 지울 수 없어도 LEASE_MS 가 지나면 저절로 무효
  }
}

// 잠깐 기다리기 (ms 밀리초)
function wait(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

// 임대 표시 읽기: { owner: 탭 구분 글자, until: 끝나는 시각 } 모양이 아니면 없는 것으로 봄
function readLease(): { owner: string; until: number } | null {
  const raw = readStorage(LEASE_KEY);
  if (!raw) return null;
  try {
    const lease = JSON.parse(raw) as Partial<{ owner: string; until: number }>;
    return typeof lease.owner === "string" && typeof lease.until === "number"
      ? { owner: lease.owner, until: lease.until }
      : null;
  } catch {
    return null;
  }
}

// 임대 가져오기: 비었거나 끝났으면 내 이름으로 쓰고, 잠깐 뒤 다시 읽어 아직 내 것인지 확인 (동시에 쓴 탭과 겹침 줄이기)
async function tryAcquireLease(owner: string) {
  const current = readLease();
  if (current && current.until > Date.now() && current.owner !== owner) return false;
  if (!writeStorage(LEASE_KEY, JSON.stringify({ owner, until: Date.now() + LEASE_MS }))) {
    // 저장소를 못 쓰는 브라우저: 탭끼리 맞출 방법이 없으므로 이 탭 혼자 진행 (단일 탭 갱신 허용)
    return true;
  }
  await wait(30 + Math.floor(Math.random() * 40));
  return readLease()?.owner === owner;
}

// 내가 가진 임대만 지움 (다른 탭 것을 지우지 않게)
function releaseLease(owner: string) {
  if (readLease()?.owner === owner) removeStorage(LEASE_KEY);
}

// ① 차례 지키기: 같은 브라우저에서 한 번에 한 탭만 task 를 실행
export async function runExclusive<T>(task: () => Promise<T>): Promise<T> {
  // Web Locks 가 있으면 그대로 사용 (예전 동작과 같음)
  if (typeof navigator !== "undefined" && navigator.locks) {
    return navigator.locks.request(LOCK_NAME, task);
  }
  // 없으면 localStorage 임대로 대신 (리뷰 1)
  const owner = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const giveUpAt = Date.now() + WAIT_LIMIT_MS;
  while (!(await tryAcquireLease(owner)) && Date.now() < giveUpAt) {
    await wait(150 + Math.floor(Math.random() * 150));
  }
  try {
    return await task();
  } finally {
    releaseLease(owner);
  }
}

// ② 로그아웃 알림: 시각을 남기고 다른 탭에 소식 보내기
export function announceLogout() {
  const message: SessionMessage = { type: "logout", at: Date.now() };
  writeStorage(LOGOUT_KEY, String(message.at));
  if (typeof BroadcastChannel !== "undefined") {
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channel.postMessage(message);
    channel.close();
  }
}

// ③ 마지막 로그아웃 시각 (없으면 0)
export function lastLogoutAt() {
  const value = Number(readStorage(LOGOUT_KEY));
  return Number.isFinite(value) ? value : 0;
}

// 다른 탭의 로그아웃 소식을 듣기. BroadcastChannel 이 없으면 localStorage 변경 소식(storage 이벤트)으로 대신
// 돌려주는 함수를 부르면 듣기를 멈춤
export function onLogoutAnnounced(handler: () => void) {
  const channel =
    typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(CHANNEL_NAME) : null;
  const handleMessage = (event: MessageEvent<SessionMessage>) => {
    if (event.data?.type === "logout") handler();
  };
  const handleStorage = (event: StorageEvent) => {
    if (event.key === LOGOUT_KEY && event.newValue) handler();
  };
  channel?.addEventListener("message", handleMessage);
  window.addEventListener("storage", handleStorage);
  return () => {
    channel?.removeEventListener("message", handleMessage);
    channel?.close();
    window.removeEventListener("storage", handleStorage);
  };
}
