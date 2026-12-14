# 우리가족 커뮤니티 앱

가족 구성원만 이용하는 비공개 커뮤니티. 가입 후 관리자 승인을 받아야 이용할 수 있다.

## 기술 스택
- Next.js (App Router, TypeScript, Server Actions)
- Supabase: Auth(이메일+비밀번호), Postgres + RLS, Storage(사진)
- `@supabase/ssr` 로 서버/클라이언트 세션 처리
- 스타일: Tailwind CSS (create-next-app 기본)

## 구조
- `supabase/schema.sql` — 테이블·RLS·트리거·스토리지 정책 전부. Supabase SQL Editor에서 한 번 실행
- `src/lib/supabase/` — server/client/proxy 용 클라이언트 생성
- `src/app/` — 페이지. 데이터 변경은 각 폴더의 `actions.ts` (Server Action)
- `src/app/admin/` — 관리자 전용(회원 승인·차단)

## 코딩 규칙
- 권한의 최종 방어선은 RLS다. 화면/액션의 권한 체크는 UX용 보조일 뿐이다.
- `service_role` 키는 사용하지 않는다. 모든 쿼리는 사용자 세션(anon key + JWT)으로 실행한다.
- 새 테이블을 추가하면 반드시 `enable row level security` 와 정책을 같이 작성한다.
- 데이터 변경 후 `revalidatePath` 로 해당 경로를 갱신한다.

## Constraints
- 회원 상태(`status`)·역할(`role`)은 관리자만 바꿀 수 있다. profiles UPDATE 정책을 일반 사용자에게 열지 않는다.
- 사진 버킷은 private. 화면에는 signed URL로만 노출한다.
- 회원이 자기 프로필을 바꾸는 기능은 profiles UPDATE 정책이 아니라 해당 컬럼만 바꾸는 security definer 함수(예: `set_my_avatar`)로 만든다.
- Next.js 16 `cacheComponents` 사용 중: 쿠키·세션을 읽는 컴포넌트는 `<Suspense>` 안(또는 `loading.tsx` 아래)에 둔다.
