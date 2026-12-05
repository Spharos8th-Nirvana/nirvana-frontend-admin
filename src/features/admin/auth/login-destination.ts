const localOrigin = "https://admin.invalid";

/** 로그인 후 돌아갈 주소는 관리자 앱 안의 경로로 제한합니다. */
export function getAdminLoginDestination(value: unknown) {
  if (typeof value !== "string" || !value.startsWith("/")) return "/";

  const destination = URL.parse(value, localOrigin);
  if (
    !destination ||
    destination.origin !== localOrigin ||
    destination.pathname.startsWith("//") ||
    destination.pathname === "/login" ||
    destination.pathname === "/login/"
  ) {
    return "/";
  }

  return destination.pathname + destination.search;
}
