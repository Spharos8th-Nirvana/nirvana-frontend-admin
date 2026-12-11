/** 서버에서 관리자 로그인과 백엔드 세션 폐기 API를 호출합니다. */
import "server-only";

type LoginResult =
  | {
      kind: "authenticated";
      accountId: string;
      expiresIn: number;
      refreshToken: string;
      accessToken: string;
    }
  | { kind: "rejected" | "rate-limited" | "unavailable" };

type LoginPayload = {
  success?: unknown;
  data?: {
    accountUuid?: unknown;
    accountType?: unknown;
    status?: unknown;
    accessToken?: unknown;
    refreshToken?: unknown;
    expiresIn?: unknown;
  };
};

const loopbackHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** ★ 변경 (#24): 관리자 API 호출(admin-api.ts)도 같은 주소 검사를 쓰도록 꺼내 둡니다. */
export function backendUrl(path: string) {
  const base = process.env.BACKEND_API_BASE_URL;
  if (!base) return null;
  try {
    const url = new URL(path, base);
    if (
      url.username ||
      url.password ||
      (url.protocol !== "https:" && !(url.protocol === "http:" && loopbackHosts.has(url.hostname)))
    ) {
      return null;
    }
    return url;
  } catch {
    return null;
  }
}

async function postAuth(path: string, body: Record<string, string>) {
  const url = backendUrl(path);
  if (!url) return null;

  try {
    return await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return null;
  }
}

export async function authenticateAdmin(email: string, password: string): Promise<LoginResult> {
  const response = await postAuth("/api/v1/auth/admins/login", { email, password });
  if (!response) return { kind: "unavailable" };

  try {
    if (response.status === 429) return { kind: "rate-limited" };
    if ([400, 401, 403].includes(response.status)) return { kind: "rejected" };
    if (!response.ok) return { kind: "unavailable" };

    const body = (await response.json()) as LoginPayload | null;
    const data = body?.data;
    if (
      body?.success !== true ||
      data?.accountType !== "ADMIN" ||
      data.status !== "ACTIVE" ||
      typeof data.accountUuid !== "string" ||
      typeof data.accessToken !== "string" ||
      !data.accessToken ||
      typeof data.refreshToken !== "string" ||
      !data.refreshToken ||
      typeof data.expiresIn !== "number"
    ) {
      return { kind: "rejected" };
    }
    return {
      kind: "authenticated",
      accountId: data.accountUuid,
      expiresIn: data.expiresIn,
      refreshToken: data.refreshToken,
      accessToken: data.accessToken,
    };
  } catch {
    return { kind: "unavailable" };
  }
}

export async function revokeAdminSession(refreshToken: string) {
  return (await postAuth("/api/v1/auth/logout", { refreshToken }))?.status === 204;
}

export async function refreshAdminSession(refreshToken: string) {
  const response = await postAuth("/api/v1/auth/token/refresh", { refreshToken });
  if (!response?.ok) return null;

  try {
    const body = (await response.json()) as LoginPayload | null;
    const data = body?.data;
    if (
      body?.success !== true ||
      typeof data?.accessToken !== "string" ||
      !data.accessToken ||
      typeof data.refreshToken !== "string" ||
      !data.refreshToken ||
      data.refreshToken === refreshToken ||
      typeof data.expiresIn !== "number"
    ) {
      return null;
    }
    return {
      refreshToken: data.refreshToken,
      accessToken: data.accessToken,
      expiresIn: data.expiresIn,
    };
  } catch {
    return null;
  }
}
