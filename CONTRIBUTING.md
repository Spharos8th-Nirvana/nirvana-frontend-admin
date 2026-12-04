# 기여 가이드

Admin 저장소의 작업은 Issue, feature 브랜치, PR 순서로 진행합니다. 상세한 개발 규칙은 [ADMIN_ONBOARDING.md](./ADMIN_ONBOARDING.md), AI 필수 규칙은 [AGENTS.md](./AGENTS.md)를 참고합니다.

## 1. Issue 작성

Issue에는 다음 내용을 포함합니다.

~~~markdown
## 배경/목표

## 상세 작업

## 범위 밖

## 완료 조건
~~~

가능하면 Figma 링크, 확정된 API 계약, 임시 데이터인지 실제 API인지, 저장 여부를 함께 적습니다. API·DB·권한이 확정되지 않았다면 추측하지 말고 담당자 확인 항목으로 남깁니다.

## 2. 브랜치

항상 최신 \`develop\`에서 시작합니다.

~~~bash
git status --short --branch
git switch develop
git pull --ff-only origin develop
git switch -c feature/<issue-number>-<short-english-name>
~~~

브랜치 이름에는 Issue 번호를 포함합니다. 기능 브랜치에서 \`git pull origin develop\`을 실행하지 않습니다. 충돌이 발생하면 임의로 reset하지 말고 팀원에게 알립니다.

## 3. 구현

- 관리자 루트는 \`/\`이며 \`/admin\`을 붙이지 않습니다.
- Server Component를 기본으로 사용합니다.
- API 요청, 타입, 스키마, UI, 페이지 로직을 분리합니다.
- 기존 API Client와 인증 모듈을 재사용합니다.
- Gateway와 API 경로 등록표를 확인합니다.
- 프론트에서 사용자 식별 헤더나 내부 인증 토큰을 직접 만들지 않습니다.

## 4. 검사

PR을 열기 전에 다음을 실행합니다.

~~~bash
pnpm lint
pnpm typecheck
pnpm build
~~~

브라우저에서 변경 화면을 직접 확인하고, Preview를 사용할 수 있으면 Preview 주소도 확인합니다. 실행하지 않은 검사는 PR에 통과했다고 적지 않습니다.

## 5. 커밋과 PR

변경 파일을 확인한 뒤 필요한 파일만 추가합니다.

~~~bash
git status --short
git diff --stat
git add <변경 파일>
git status --short
git commit -m "feat(frontend/admin): 변경 내용 (#<issue-number>)"
git push -u origin feature/<issue-number>-<short-english-name>
~~~

커밋 종류는 \`feat\`, \`fix\`, \`refactor\`, \`docs\` 중 알맞은 것을 사용합니다. PR은 다음 기준으로 작성합니다.

- base: \`develop\`
- compare: 작업 feature 브랜치
- 본문 첫 줄: \`Closes #<issue-number>\`
- 변경 사항과 범위 밖 사항
- 실행한 검사 결과
- Preview 주소와 확인한 화면
- Reviewer와 Assignee

PR을 올리기 전에 변경 범위와 인증·권한·API 계약을 다시 확인합니다.
