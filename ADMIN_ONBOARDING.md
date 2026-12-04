
# NIRVANA Admin 프론트엔드 온보딩 가이드

> 이 문서는 분리된 nirvana-frontend-admin 저장소에서 관리자 화면을 작업하는 팀원과 AI를 위한 안내서입니다.
> 현재 기능 PR의 대상 브랜치는 develop입니다.

## 0. 현재 저장소의 기준

- 저장소: Spharos8th-Nirvana/nirvana-frontend-admin
- 관리자 앱 주소: 배포 후 admin.nirvana8.life
- 관리자 앱 루트: /
- 기존 User 저장소의 /admin 접두사는 이 저장소에서 사용하지 않습니다.
- 초기 스냅샷 기준: 원본 feature/76-admin-inactive-controls, 커밋 11ca34000f2c4aebd944789a5b68f621d960e604
- 초기 범위: #76 Admin 코드, 필요한 공용 코드·빌드 설정, 좁은 화면 사이드바 #81
- User 저장소의 과거 커밋·Issue·PR은 원본 저장소에 보존합니다.
- 원본 User 저장소의 Admin PR은 이 저장소의 develop에 그대로 병합하지 않습니다. 새 Admin Issue와 PR로 이관합니다.

## 1. 작업 전에 읽을 문서

1. ADMIN_ONBOARDING.md
2. README.md
3. 글로벌 컨벤션: https://github.com/Spharos8th-Nirvana/nirvana-docs/blob/main/nirvana-conventions/README.md
4. Frontend 컨벤션: https://github.com/Spharos8th-Nirvana/nirvana-docs/blob/main/nirvana-conventions/06-frontend-nextjs.md
5. API 경로 등록표: https://github.com/Spharos8th-Nirvana/nirvana-docs/blob/main/nirvana-conventions/07-api.md
6. 작업 Issue와 Figma 링크

API·DB·권한 규칙이 확정되지 않았으면 추측하지 말고 담당자에게 확인합니다.

## 2. 로컬 실행

필요한 도구 버전:

- Node.js 24.22.3 이상, 25 미만
- pnpm 12.21.0

~~~bash
git clone https://github.com/Spharos8th-Nirvana/nirvana-frontend-admin.git
cd nirvana-frontend-admin
pnpm install --frozen-lockfile
pnpm dev
~~~

브라우저에서 http://localhost:3000/ 을 엽니다.

검사 명령:

~~~bash
pnpm lint
pnpm typecheck
pnpm build
~~~

운영 빌드 화면:

~~~bash
pnpm start
~~~

패키지 설치·추가·삭제는 pnpm만 사용합니다. .env, .env.local, 토큰, 비밀번호, AWS 키는 커밋하지 않습니다.

## 3. 관리자 화면 주소

새 Admin 저장소에서는 /admin을 붙이지 않습니다.

| 화면 | 주소 |
|---|---|
| 대시보드 | / |
| 회원 관리 | /members |
| 운영자·사찰 관리 | /operators |
| 프로그램 관리 | /programs |
| 예약 관리 | /bookings |
| 결제·환불 | /payments |
| 신고 관리 | /reports |
| 공지 관리 | /notices |
| FAQ 관리 | /faqs |
| 정책 관리 | /policies |
| 알림 관리 | /notifications |
| 시스템 관리 | /system |
| 권한 관리 | /permissions |
| 커뮤니티 관리 | /community |

화면 주소와 범위는 Issue에서 확정합니다. User 화면과 Operator 화면은 이 저장소에 추가하지 않습니다.

## 4. 폴더와 책임

- src/app/: 라우팅, Page, Layout, 서버 데이터 조회와 화면 조립
- src/features/admin/: 관리자 기능별 컴포넌트·타입·API·스키마·데이터
- src/shared/: 여러 기능에서 실제 재사용되는 공통 UI와 유틸리티
- src/actions/: 변경 작업용 Server Action
- src/lib/: 공통 API Client와 서버 전용 라이브러리

원칙:

- Server Component를 기본으로 사용합니다.
- 브라우저 이벤트·상태·브라우저 API가 필요한 최소 컴포넌트에만 "use client"를 선언합니다.
- API 호출, 타입, Zod 스키마, UI, 페이지 조립을 한 파일에 섞지 않습니다.
- 서버 전용 파일에는 import "server-only"를 적용합니다.
- Server Action은 입력·인증·권한을 서버에서 검증합니다.
- 클라이언트가 보낸 userId, role, isAdmin을 믿지 않습니다.
- 민감한 정보와 토큰을 로그·오류 화면·Client Props에 넣지 않습니다.
- dangerouslySetInnerHTML은 피하고, 필요하면 검증된 sanitizer를 사용합니다.

## 5. API 경로와 관리자 권한

공개 API는 /api/v1/로 시작하고 서비스 이름을 URL에 넣지 않습니다.

관리자 API는 다음 형식입니다.

~~~text
/api/v1/admin/<첫 리소스>
~~~

예시:

- Community: /api/v1/admin/boards, /api/v1/admin/categories
- Booking·Payment: /api/v1/admin/payments, /api/v1/admin/payment-refunds
- Program·Temple: /api/v1/admin/temples, /api/v1/admin/programs

새 경로를 만들기 전 데이터 소유 서비스, API 등록표, 초안·확정 상태, Gateway 라우트 등록 여부를 확인합니다.

프론트는 X-User-Id, X-Account-Type, 내부 토큰을 직접 만들지 않습니다. 인증이 확정되면 공통 서버 API Client를 재사용합니다.

## 6. Issue → 브랜치 → PR

### Issue

화면 하나 또는 명확한 기능 하나를 Issue로 만듭니다.

~~~markdown
## 배경/목표
## 상세 작업
## 범위 밖
## 완료 조건
~~~

Figma 링크, API 계약, 임시 데이터 여부, 실제 저장 여부를 명시합니다.

### 브랜치

항상 develop에서 시작합니다.

~~~bash
git status --short --branch
git switch develop
git pull --ff-only origin develop
git switch -c feature/<issue-number>-<short-english-name>
~~~

기능 브랜치에서 git pull origin develop을 실행하지 않습니다. 충돌이 나면 혼자 reset하지 말고 담당자에게 알립니다.

### 구현 전 AI 확인

AI에게 다음을 먼저 요청합니다.

- 읽은 문서 목록
- 변경할 파일 목록
- Server/Client 경계
- API 계약과 인증 방식
- 임시 데이터인지 실제 API인지
- 완료 후 검사 계획

계획과 파일 목록을 확인하기 전에는 코드를 수정하지 않습니다.

### 검사

~~~bash
pnpm lint
pnpm typecheck
pnpm build
~~~

실행하지 않은 검사를 통과했다고 기록하지 않습니다. 브라우저에서도 화면을 확인합니다.

### 커밋

~~~bash
git status --short
git diff --stat
git add <변경 파일>
git status --short
git commit -m "feat(frontend/admin): 변경 내용 (#<issue>)"
~~~

git add .을 사용하지 않습니다. 내 작업과 관계없는 파일을 스테이징하지 않습니다. 커밋 종류는 feat, fix, refactor, docs를 사용합니다.

### Push와 PR

~~~bash
git push -u origin feature/<issue-number>-<short-english-name>
~~~

PR 설정:

- base: develop
- compare: 작업 브랜치
- 본문 첫 줄: Closes #<issue>
- 변경 사항, 범위 밖, 검사 결과, Preview 주소 기록
- Reviewer와 Assignee 지정

## 7. AI 시작 프롬프트

~~~text
나는 nirvana-frontend-admin에서 관리자 화면을 작업하는 초보 개발자입니다. 코드는 내가 직접 입력할 수 있도록 단계별로 설명해 주세요.

작업 전에 ADMIN_ONBOARDING.md, README.md, 글로벌 컨벤션, 06-frontend-nextjs.md, 07-api.md, 관련 Issue와 기존 파일을 읽어 주세요.

현재 브랜치와 git status를 먼저 확인하고, develop에서 만든 feature 브랜치인지 확인해 주세요.
코드를 바꾸기 전에 계획과 변경 파일 목록을 보여 주세요.
관리자 루트는 /이며 /admin을 붙이지 않습니다.
기존 API Client·인증 모듈·공통 UI를 먼저 재사용합니다.
API·타입·스키마·UI·페이지 로직을 분리합니다.
Server Component를 기본으로 하고 필요한 곳에만 "use client"를 사용합니다.
미확정 API·DB·권한 규칙을 지어내지 않습니다.
X-User-Id, X-Account-Type, 토큰·비밀키를 직접 만들거나 로그에 남기지 않습니다.
git add ., commit, push, merge는 내가 확인한 뒤 실행합니다.
변경 후 pnpm lint, pnpm typecheck, pnpm build를 내가 실행할 수 있게 안내해 주세요.

이번 작업:
- Issue: #<번호> <제목>
- Figma: <링크>
- API 계약: <확정 문서 또는 미정>
~~~

## 8. 도움 요청

문제가 생기면 다음을 그대로 보냅니다.

1. 실행한 명령
2. 오류 메시지 전체
3. git status --short --branch

비밀번호·토큰·AWS 키·.env 전체 내용은 보내지 않습니다. 환경변수 이름만 공유합니다.

서버·DB에 SSH로 직접 접속하지 않습니다. Gateway 주소, 테스트 계정, 로그가 필요하면 인프라·백엔드 담당자에게 안전한 내부 경로로 요청합니다.

## 9. 첫 작업 전 체크리스트

- [ ] Organization 초대와 Admin 저장소 접근 확인
- [ ] develop에서 작업 중인지 확인
- [ ] Node.js·pnpm 버전 확인
- [ ] pnpm install --frozen-lockfile 완료
- [ ] pnpm dev로 관리자 루트 / 확인
- [ ] 글로벌·Frontend 컨벤션 읽기
- [ ] 작업 Issue·Figma·API 계약 확인
- [ ] 계획과 변경 파일 목록을 AI에게 먼저 받기
- [ ] 첫 PR의 base를 develop으로 설정
