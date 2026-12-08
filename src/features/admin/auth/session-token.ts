/** 관리자 세션과 백엔드 호출에 필요한 토큰(갱신 · 접근)을 서버 키로 암호화합니다. */
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

export const ADMIN_SESSION_COOKIE = "nirvana_admin_session";

const accountIdPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const maxCookieLength = 3800;
const cookieContext = Buffer.from(`${ADMIN_SESSION_COOKIE}:v1`);

export type AdminSessionTiming = {
  expiresAt: number;
  renewAt: number;
};

export type AdminSessionSchedule = AdminSessionTiming & { serverNow: number };

type AdminSession = AdminSessionTiming & {
  accountId: string;
  refreshToken: string;
  // ★ 변경 (#24): 관리자 API 를 부를 때 Authorization: Bearer 로 붙일 접근 토큰. 수명은 expiresAt 과 같음
  accessToken: string;
};

function sessionKey() {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (!value || !/^[A-Za-z0-9_-]+$/.test(value)) return null;
  const key = Buffer.from(value, "base64url");
  return key.length >= 32 ? createHash("sha256").update(key).digest() : null;
}

export function isAdminSessionConfigured() {
  return sessionKey() !== null;
}

export function createAdminSessionToken(
  accountId: string,
  expiresIn: number,
  refreshToken: string,
  accessToken: string,
) {
  const key = sessionKey();
  const lifetime = expiresIn * 1000;
  const expiresAt = Date.now() + lifetime;
  if (
    !key ||
    !accountIdPattern.test(accountId) ||
    !refreshToken ||
    !accessToken ||
    !Number.isSafeInteger(expiresIn) ||
    expiresIn <= 0 ||
    !Number.isSafeInteger(expiresAt)
  ) {
    return null;
  }
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, nonce).setAAD(cookieContext);
  // 실제 응답 수명에 따라 짧은 세션도 만료 전에 갱신할 여유를 둡니다.
  const renewAt = expiresAt - Math.min(60_000, Math.floor(lifetime / 5));
  const payload = JSON.stringify({ accountId, expiresAt, renewAt, refreshToken, accessToken });
  const encrypted = Buffer.concat([cipher.update(payload, "utf8"), cipher.final()]);
  const cookie = `v1.${Buffer.concat([nonce, cipher.getAuthTag(), encrypted]).toString("base64url")}`;
  return cookie.length <= maxCookieLength ? { cookie, expiresAt, renewAt } : null;
}

export function verifyAdminSessionToken(cookie: string | undefined): AdminSession | null {
  const key = sessionKey();
  if (!key || !cookie || cookie.length > maxCookieLength) return null;
  const parts = cookie.match(/^v1\.([A-Za-z0-9_-]+)$/);
  if (!parts) return null;
  const payload = Buffer.from(parts[1], "base64url");
  if (payload.length <= 28 || payload.toString("base64url") !== parts[1]) return null;

  try {
    const decipher = createDecipheriv("aes-256-gcm", key, payload.subarray(0, 12))
      .setAAD(cookieContext)
      .setAuthTag(payload.subarray(12, 28));
    const data = JSON.parse(
      Buffer.concat([decipher.update(payload.subarray(28)), decipher.final()]).toString("utf8"),
    ) as Partial<AdminSession> | null;
    if (
      typeof data?.accountId !== "string" ||
      !accountIdPattern.test(data.accountId) ||
      typeof data.refreshToken !== "string" ||
      !data.refreshToken ||
      // 접근 토큰이 없는 이전 형식 쿠키는 다시 로그인하게 합니다.
      typeof data.accessToken !== "string" ||
      !data.accessToken ||
      typeof data.expiresAt !== "number" ||
      !Number.isSafeInteger(data.expiresAt) ||
      data.expiresAt <= Date.now()
    ) {
      return null;
    }
    const renewAt = data.renewAt ?? data.expiresAt - 60_000;
    if (!Number.isSafeInteger(renewAt) || renewAt >= data.expiresAt) return null;
    return {
      accountId: data.accountId,
      expiresAt: data.expiresAt,
      renewAt,
      refreshToken: data.refreshToken,
      accessToken: data.accessToken,
    };
  } catch {
    return null;
  }
}
