# PLAN — 우리가족 커뮤니티 앱 MVP

## 목표
가족만 이용하는 비공개 커뮤니티: 게시판(글·댓글), 공지사항, 사진 앨범, 가족 일정 + 관리자 회원 승인·차단.

## 결정 사항 (2026-12-14)
- 로그인: 이메일+비밀번호 (Supabase Auth)
- 가입: 누구나 신청 → `pending` → 관리자 승인 시 `approved`. 차단 시 `blocked`
- 관리자 범위: 회원 승인·차단만 (역할 변경 UI 없음 — 첫 관리자는 SQL로 지정)
- 공지사항 = `posts.is_notice = true` 인 글. 관리자만 작성 가능, 목록 상단 고정
- 일정: 달력 그리드 대신 월별 목록 (ponytail: 그리드는 필요해지면 추가)

## 성공 기준
1. 미승인/차단 사용자는 어떤 데이터도 조회할 수 없다 (RLS로 보장)
2. 승인된 사용자는 글·댓글·사진·일정을 작성/조회하고 본인 것만 삭제한다
3. 관리자는 승인 대기 회원을 승인하고, 회원을 차단/해제하며, 모든 콘텐츠를 삭제할 수 있다
4. 일반 회원은 공지를 쓸 수 없다
5. `npm run build`, `npm run lint`, `tsc --noEmit` 통과

## 단계
1. Next.js 골격 + Supabase 클라이언트 → 검증: 빌드 통과
2. `supabase/schema.sql` (테이블·RLS·트리거·스토리지) → 검증: 정책 리뷰, 실제 프로젝트에서 실행(사용자)
3. 인증(로그인·가입·승인대기) + proxy 리다이렉트 → 검증: 빌드
4. 게시판/공지/댓글, 사진, 일정, 관리자 페이지 → 검증: 빌드·린트·타입체크
5. README에 Supabase 설정 절차 정리

## 실행 기록
### 2026-12-14
- Next.js 16.5.1(`cacheComponents` 기본 활성) 골격, `@supabase/ssr` 0.12.7. 미들웨어 대신 `src/proxy.ts`
- 가입·로그인: Supabase Auth(`signUp`/`signInWithPassword`) 그대로 사용, 가입 확인 메일용 `/auth/callback` 추가
- 게시판·공지·댓글, 사진(private 버킷 + signed URL), 일정(월별 목록), 관리자(승인·거절·차단·해제) 구현
- 추가 요청: 프로필 이미지 → `avatars` public 버킷 + `profiles.avatar_path` + `set_my_avatar` RPC(본인 avatar만 변경, status/role 변경 차단). `/profile` 페이지, 내비에 아바타
- 검증: `npm run build` ✓, `tsc --noEmit` ✓, `npm run lint` ✓ (더미 env로 빌드)
- Supabase 설정 완료: 프로젝트 `family-app`(서울, ref jpztorgnbgwbeuwmnmst), schema.sql 실행(테이블 5·public 정책 14·storage 정책 6·버킷 photos/avatars·가입 트리거 확인), Redirect URL `http://localhost:3000/auth/callback`, Confirm email 끔, `.env.local` 작성
  - 프로젝트 생성 시 "Grant API access to new tables automatically"가 꺼져 있어 schema.sql에 명시적 GRANT 추가
- dev 서버 기동, 비로그인 → /login 리다이렉트 확인. 로그 insight: `/login` searchParams가 Suspense 밖(instant navigation 권고, 동작 영향 없음)
- 첫 회원 가입(본인) → SQL로 admin·approved 지정 → `/admin` 회원 관리 화면 표시 확인
- 휴대폰 접속용 `allowedDevOrigins`는 `.env.local`의 `DEV_ORIGIN`(PC IP)에서 읽는다. 공개 저장소에 IP를 남기지 않음. PC가 공인 IP라 방화벽 허용 시 인터넷 노출 주의
- dev 콘솔 insight: RootLayout에서 `Date.now()` prerender 경고(동작 영향 없음, 미조치)
- 미검증: 글·사진·프로필 이미지 업로드 흐름, 브라우저 E2E(가입→승인→작성→업로드), security-reviewer 검토(사용자가 중단)
