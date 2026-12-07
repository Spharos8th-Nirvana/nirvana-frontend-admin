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

관리자 세션·서버 권한 검증 연결 전에는 보호된 백엔드 연동과 운영 배포를 보류합니다. 커뮤니티 카테고리 화면은 기존 임시 데이터를 사용합니다. 로컬 환경 설정이 필요하면 `.env.example`을 참고합니다.

## 온보딩

새 Admin 저장소에서 작업을 시작하기 전에 [ADMIN_ONBOARDING.md](./ADMIN_ONBOARDING.md)를 먼저 읽습니다. 저장소 구조, `/` 루트 라우팅, 팀·프론트엔드 컨벤션, API·권한 규칙, AI 작업 프롬프트, Issue·브랜치·PR 절차를 정리해 두었습니다. AI 규칙 파일은 저장소에 커밋하지 않고 이 문서와 기여 가이드를 기준으로 확인합니다.

- Issue·브랜치·PR 기여 절차: [CONTRIBUTING.md](./CONTRIBUTING.md)
