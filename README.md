# NIRVANA Admin

플랫폼 관리자 웹 앱입니다. 관리자 대시보드는 `/`에서 열리고, 하위 화면은 `/members`, `/operators`, `/community` 등으로 이동합니다.

## 소스 출처

이 초기 스냅샷은 원본 프론트엔드 저장소의 `feature/76-admin-inactive-controls`에서 Admin과 필요한 공용 코드만 선별해 구성했습니다. 기준 커밋은 `11ca34000f2c4aebd944789a5b68f621d960e604`입니다. [원본 저장소](https://github.com/Spharos8th-Nirvana/nirvana-frontend) · [기준 커밋](https://github.com/Spharos8th-Nirvana/nirvana-frontend/commit/11ca34000f2c4aebd944789a5b68f621d960e604) · [Issue #76](https://github.com/Spharos8th-Nirvana/nirvana-frontend/issues/76) · [#75 분리 결정](https://github.com/Spharos8th-Nirvana/nirvana-frontend/issues/75#issuecomment-7370469642)

- 초기 범위에는 #76 기반 Admin 화면, 필요한 공용 코드와 빌드 설정, #81 좁은 화면 사이드바를 포함했습니다. [#81](https://github.com/Spharos8th-Nirvana/nirvana-frontend/issues/81) · [#75 초기 범위 승인](https://github.com/Spharos8th-Nirvana/nirvana-frontend/issues/75#issuecomment-7397097708)
- User 전용 라우트·기능·이미지와 #77·#78의 변경은 초기 범위에서 제외했습니다. 이전 Git 커밋과 이슈·PR은 원본 저장소에 보존합니다.

## 로컬 실행

Node.js 24.22.3과 pnpm 12.21.0을 사용합니다.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm build
pnpm typecheck
pnpm start
```

## 관리자 인증

관리자 로그인 주소는 `/login`입니다. `.env.example`을 참고해 로컬 `.env.local` 또는 배포 환경에 `BACKEND_API_BASE_URL`과 `ADMIN_SESSION_SECRET`을 설정합니다. 로그인은 HTTPS Gateway 또는 로컬 루프백의 개발 서버로 요청합니다. 배포 인스턴스는 동일한 서버 전용 키를 사용합니다. 아래 명령으로 키를 생성해 비공개 환경 변수 저장소에 넣습니다.

```sh
node -p "require('node:crypto').randomBytes(32).toString('base64url')"
```

활성 관리자 로그인에 성공하면 액세스·갱신 토큰을 암호화한 관리자 전용 HttpOnly 쿠키를 발급합니다. 서버에서 보호 API 호출에 액세스 토큰을 사용합니다. 세션은 백엔드 액세스 토큰의 수명을 따릅니다. 만료 전에 재발급을 시도하고, Web Locks를 지원하는 브라우저에서는 같은 사이트의 여러 탭이 재발급과 로그아웃을 순서대로 실행합니다. 로그아웃은 로컬 쿠키를 지우고 Gateway에 토큰 폐기를 요청합니다. 갱신에 실패하거나 이전 형식의 쿠키를 사용하면 다시 로그인합니다.

관리자 계정 추가·역할 변경 화면인 `/permissions`는 서버에서 확인한 `SUPER_ADMIN` 역할만 허용하는 정책을 사용합니다. 현재 Gateway 로그인 응답은 세부 역할을 제공하지 않아 이 화면은 접근 제한 안내로 연결됩니다. 실제 최고 관리자 허용과 보호 API 연동은 서버 역할 계약 확인 후 검증합니다. 커뮤니티 목록은 임시 데이터를 사용합니다.

## 온보딩

새 Admin 저장소에서 작업을 시작하기 전에 [ADMIN_ONBOARDING.md](./ADMIN_ONBOARDING.md)를 먼저 읽습니다. 저장소 구조, `/` 루트 라우팅, 팀·프론트엔드 컨벤션, API·권한 규칙, AI 작업 프롬프트, Issue·브랜치·PR 절차를 정리해 두었습니다. AI 규칙 파일은 저장소에 커밋하지 않고 이 문서와 기여 가이드를 기준으로 확인합니다.

- Issue·브랜치·PR 기여 절차: [CONTRIBUTING.md](./CONTRIBUTING.md)
