# Moa-AI (모아AI)

> **실무형 AI 프롬프트 공유 · AI 프롬프트 고도화 · AI 트렌드 큐레이션 플랫폼**
>
> 기획부터 백엔드/프론트엔드 구현, OCI 실서버 배포, CI/CD 자동화 및 운영 모니터링까지 단독으로 구축·운영한 풀스택 웹 서비스입니다.

🔗 **Live Service:** [https://moaai.duckdns.org/](https://moaai.duckdns.org/)

---

## 1. 프로젝트 개요

**Moa-AI**는 검증된 AI 프롬프트를 탐색·공유하고, 사용자의 초안 프롬프트를 AI로 고도화하며, 최신 AI 뉴스 및 유튜브 트렌드를 한곳에서 확인할 수 있는 플랫폼입니다.

단순 CRUD 구현을 넘어 **실운영 환경에서 발생할 수 있는 성능 병목·동시성 충돌·외부 API 호출 비용·CI/CD 배포 자동화**를 직접 설계하고 검증하는 데 초점을 맞췄습니다.

* **개발 형태:** 1인 단독 기획 · 설계 · 개발 · 배포 · 운영
* **저장소 구조:** Monorepo (`backend/` Spring Boot API 서버 + `frontend/` React SPA)
* **인프라 환경:** Oracle Cloud Infrastructure (OCI), Docker Compose, Nginx (HTTPS), GitHub Actions

---

## 2. 화면 미리보기 (Screenshots)

| 메인 페이지 (실시간 인기 랭킹) | AI 프롬프트 고도화 | 관리자 GA4 통계 대시보드 |
| :---: | :---: | :---: |
| ![메인 페이지](docs/images/home.png) | ![AI 프롬프트 고도화](docs/images/ai-refine.png) | ![관리자 대시보드](docs/images/admin-dashboard.png) |

---

## 3. 기술 스택 (Tech Stack)

### Backend
* **Language & Framework:** **Java 25**, **Spring Boot 4.1.3**, Spring Security, Spring Data JPA
* **Authentication:** OAuth 2.0 (Google, Kakao, Naver), JWT (Access / Refresh Token 재발급 구조)
* **Database & Cache:** **MySQL 8.0**, **Redis 7** (ZSet 실시간 랭킹, 데이터 캐싱, AI 호출 Rate Limiting)
* **AI & External API:** **Spring AI (Google Gemini API)** (프롬프트 고도화), YouTube Data API, Google Analytics 4 Data API
* **Batch & Data Collection:** Spring Scheduler, RSS/Atom XML Feed Parser (해외 AI 뉴스 자동 수집)
* **Docs & Test:** Swagger (OpenAPI 3, 운영 환경 비활성화), JUnit 5, Mockito (동시성·서비스 단위/통합 테스트)

### Frontend
* **Core:** React, TypeScript, Vite
* **Networking & Analytics:** Axios (토큰 인터셉터), Google Analytics 4 (`gtag` 커스텀 이벤트 트래킹)

### Infra & DevOps
* **Container & Proxy:** Docker, Docker Compose, Nginx (Reverse Proxy & SSL/TLS HTTPS)
* **CI/CD:** GitHub Actions (`ci.yml` 빌드·테스트 자동 검증, `deploy.yml` 운영 서버 자동 배포)

---

## 4. 시스템 아키텍처

```
[ Client (Browser) ]
       │  HTTPS (443)
       ▼
[ Nginx Reverse Proxy ] ──(Static SPA)──▶ [ Frontend Container (React + Vite) ]
       │
       ├──(/api/**)──▶ [ Backend Container (Spring Boot 4 / Java 25) ]
                            ├──▶ [ MySQL 8.0 ] (영속 데이터, 비관적 락 / 원자적 업데이트)
                            ├──▶ [ Redis 7 ] (실시간 랭킹 ZSet, API 캐시, 일일 호출 제한)
                            └──▶ [ External APIs ] (OAuth2, Google Gemini, YouTube, GA4)
```

---

## 5. 주요 기능

### ① 프롬프트 공유 및 실시간 인기 랭킹 (`domain/prompt`)
* AI 모델(`ChatGPT`, `Claude`, `Gemini` 등) 및 카테고리별 프롬프트 등록, 조회, 수정, 삭제, 복사
* 좋아요 및 북마크 토글 기능과 마이페이지 활동 내역 관리
* **Redis ZSet 기반 실시간 인기 프롬프트 랭킹** 제공

### ② AI 프롬프트 고도화 및 호출 제한 (`domain/ai`)
* 사용자가 입력한 초안 프롬프트를 목적에 맞게 구조화·개선해 주는 AI 리파인 기능
* 외부 AI API 비용 및 어뷰징 방지를 위한 **Redis 기반 일일 호출 횟수 제한(Rate Limiting)** 적용

### ③ AI 뉴스 및 트렌드 영상 자동 큐레이션 (`domain/news`)
* `AiNewsScheduler`를 통한 주기적 RSS 피드 파싱 및 YouTube 최신 AI 영상 자동 수집·중복 필터링

### ④ 소셜 로그인 및 보안 인증 (`domain/auth`, `global/security`)
* Google, Kakao, Naver OAuth2 소셜 로그인 및 JWT 기반 무상태(Stateless) 인증·토큰 재발급

### ⑤ 관리자 백오피스 및 GA4 통계 대시보드 (`domain/stats`, `domain/user`)
* 서비스 핵심 지표 요약 및 **Google Analytics 4 연동**을 통한 방문자·인기 페이지·커스텀 이벤트(`prompt_copy`, `prompt_improve`) 분석
* 관리자 회원 상태 관리(`ACTIVE` / `SUSPENDED` 등) 및 콘텐츠 운영 관리

---

## 6. 핵심 엔지니어링 및 트러블슈팅

### 1. Redis를 활용한 조회 성능 개선 및 비용 최적화
* **실시간 인기 랭킹 & 기동 시 웜업 (`PromptRankingService`, `PromptRankingWarmupRunner`):**
  매번 DB `ORDER BY` 정렬 쿼리를 수행하는 부하를 줄이기 위해 Redis `ZSet`에 점수를 집계했습니다. 또한 서버 재기동이나 캐시 초기화 시 랭킹 데이터가 비는 문제를 막기 위해 애플리케이션 시작 시 DB 데이터를 기반으로 Redis 랭킹을 자동 웜업하도록 구현했습니다.
* **데이터 성격별 캐싱 (`RedisCacheConfig`):**
  외부 API 지연이 큰 GA4 관리자 대시보드 통계(`admin:dashboard`) 및 반복 조회 목록에 캐시를 적용하고 도메인별 TTL을 차등 설정하여 응답 속도를 높이고 외부 호출 부담을 줄였습니다.
* **AI API Rate Limiting (`AiRateLimitService`):**
  Redis 카운터와 만료 시간(TTL)을 결합해 사용자별 AI 프롬프트 개선 일일 호출 한도를 제어했습니다.

### 2. 동시성 제어 및 데이터 정합성 검증
* **중복 요청 및 카운트 유실 방지:**
  좋아요·북마크·조회수·복사 수 증가 시 동시 다발적인 요청이 들어와도 정합성이 깨지지 않도록 DB 유니크 제약 조건과 원자적 업데이트 쿼리를 적용했습니다.
* **멀티스레드 동시성 테스트 (`PromptConcurrencyTest`):**
  `ExecutorService`와 `CountDownLatch`를 이용해 다수 스레드가 동시에 좋아요·복사를 요청하는 상황을 재현하고, 최종 집계 수치가 정확히 일치하는지 자동화 테스트로 검증했습니다.

### 3. N+1 쿼리 예방 및 조회 최적화
* 관리자 회원 목록 조회 시 회원별 작성 프롬프트 수를 개별 쿼리로 조회하지 않고, `PromptRepository`의 **그룹핑(`GROUP BY`) 집계 쿼리**로 한 번에 조회·매핑하여 N+1 문제를 예방했습니다.

### 4. CI/CD 파이프라인 및 실서버 운영 자동화
* **CI (`ci.yml`):** Push / PR 시 백엔드 Gradle 테스트 및 프론트엔드 빌드를 자동 검증하여 결함 코드의 배포를 차단했습니다.
* **CD (`deploy.yml`):** 메인 브랜치 반영 시 OCI 운영 서버에 Docker Compose 기반으로 빌드·재배포가 이루어지도록 구성했습니다.

---

## 7. 프로젝트 디렉터리 구조

```
moa-ai/
├── .github/workflows/          # GitHub Actions CI(ci.yml) 및 CD(deploy.yml) 파이프라인
├── docker-compose.yml          # Backend, Frontend, Redis, DB 통합 컨테이너 오케스트레이션
├── .env.example                # 환경 변수 템플릿
├── backend/                    # Spring Boot 4 (Java 25) 백엔드 서버
│   ├── Dockerfile
│   ├── build.gradle
│   └── src/
│       ├── main/java/com/songzinzza/moaai/
│       │   ├── domain/
│       │   │   ├── ai/         # AI 프롬프트 고도화 및 Redis Rate Limiting
│       │   │   ├── auth/       # JWT 발급·재발급 및 인증 처리
│       │   │   ├── news/       # RSS/YouTube AI 뉴스·영상 수집 스케줄러 및 서비스
│       │   │   ├── prompt/     # 프롬프트 CRUD, Redis 랭킹·웜업, 캐싱
│       │   │   ├── stats/      # 공개 통계 및 관리자 GA4 애널리틱스 대시보드
│       │   │   └── user/       # 마이페이지 및 관리자 회원 관리
│       │   └── global/         # Security(OAuth2/JWT), RedisConfig, Swagger, 예외처리, 로컬 스토리지
│       └── test/               # 동시성 테스트(PromptConcurrencyTest) 및 도메인별 서비스 테스트
└── frontend/                   # React + TypeScript + Vite 프론트엔드
    ├── Dockerfile
    ├── nginx.conf              # SPA 라우팅 및 API 리버스 프록시 설정
    └── src/
        ├── api/                # 도메인별 Axios API 모듈 및 인터셉터
        ├── components/         # 레이아웃, 인증 라우트 가드, GA4 트래커, 프롬프트 UI
        ├── context/            # 전역 인증 상태(AuthContext)
        ├── pages/              # 홈, 프롬프트 상세/작성, AI 고도화, 뉴스, 마이페이지, 관리자 대시보드
        └── utils/              # GA4 커스텀 이벤트 유틸리티(analytics.ts)
```

---

## 8. 로컬 실행 방법 (Getting Started)

### 1) 환경 변수 설정
프로젝트 루트의 `.env.example`을 복사하여 `.env` 파일을 생성하고 DB, Redis, OAuth2, AI API, GA4 설정 값을 입력합니다.

```bash
cp .env.example .env
```

### 2) Docker Compose로 전체 서비스 실행
```bash
docker compose up -d --build
```

### 3) 개별 실행 (개발 환경)
```bash
# Backend 실행
cd backend
./gradlew bootRun

# Frontend 실행
cd frontend
npm install
npm run dev
```