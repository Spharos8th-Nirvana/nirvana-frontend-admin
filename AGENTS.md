# Admin 저장소 작업 규칙

이 파일은 Admin 저장소에서 작업하는 개발자와 AI가 반드시 지켜야 하는 최소 규칙입니다. 자세한 배경과 예시는 [ADMIN_ONBOARDING.md](./ADMIN_ONBOARDING.md)를 읽습니다.

## 저장소와 라우팅

- 이 저장소는 Admin 전용 앱입니다.
- 관리자 앱 루트는 \`/\`입니다. \`/admin\` 접두사를 붙이지 않습니다.
- 기능 작업은 \`develop\`에서 만든 \`feature/<issue-number>-<short-name>\` 브랜치에서 합니다.
- PR의 base 브랜치는 \`develop\`입니다.

## 구현 규칙

- 기존 폴더 구조, API Client, 인증 모듈, 공통 UI를 먼저 확인하고 재사용합니다.
- Server Component를 기본으로 사용하고, 브라우저 상호작용이 필요한 최소 영역에만 \`"use client"\`를 사용합니다.
- API 요청, 타입, Zod 스키마, UI, 페이지 조립을 분리합니다.
- Server Action, Route Handler, DAL에서 입력값·인증·권한을 서버에서 검증합니다.
- 클라이언트가 보낸 userId, role, isAdmin을 신뢰하지 않습니다.
- \`X-User-Id\`, \`X-Account-Type\`, 내부 토큰을 임의로 생성하지 않습니다.
- 확정되지 않은 API·DB·권한 규칙을 추측하지 않습니다. 담당자에게 확인한 뒤 구현합니다.
- 비밀번호, 토큰, AWS 키, \`.env\` 내용을 커밋·로그·오류 응답에 남기지 않습니다.
- 사용자 입력 HTML은 그대로 렌더링하지 않습니다.

## 검사와 변경 범위

- 의존성은 pnpm만 사용하고 lockfile을 함께 변경합니다.
- 변경 후 가능한 경우 다음을 실행합니다.
  - \`pnpm lint\`
  - \`pnpm typecheck\`
  - \`pnpm build\`
- 실행하지 않은 검사를 통과했다고 기록하지 않습니다.
- 작업과 관계없는 파일을 수정하거나 \`git add .\`를 사용하지 않습니다.
- 사용자의 확인 없이 AI가 \`commit\`, \`push\`, \`merge\`, \`reset\`을 실행하지 않습니다.

## 작업 시작 순서

1. \`README.md\`, \`ADMIN_ONBOARDING.md\`, 관련 Issue와 Figma를 읽습니다.
2. 글로벌 컨벤션, Frontend 컨벤션, API 경로 등록표를 확인합니다.
3. 현재 브랜치와 \`git status --short --branch\`를 확인합니다.
4. 구현 전에 계획, 변경 파일, API 계약, Server/Client 경계를 설명합니다.
5. 사용자가 계획을 확인한 뒤에만 파일을 수정합니다.
