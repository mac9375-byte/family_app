# 우리가족 커뮤니티

Next.js 16 + Supabase로 만든 가족 전용 커뮤니티입니다. 게시판, 공지, 사진 앨범, 가족 일정, 프로필 이미지 기능이 있고, 관리자가 가입을 승인합니다.

## 설정

1. [Supabase](https://supabase.com)에서 프로젝트를 만듭니다.
2. **SQL Editor**에서 `supabase/schema.sql` 전체를 실행합니다. 테이블, RLS, 트리거, Storage 버킷(`photos`, `avatars`)이 만들어집니다.
3. `.env.example`을 `.env.local`로 복사하고, **Project Settings → API**에 있는 URL과 Publishable(또는 anon) 키를 넣습니다.
4. **Authentication → URL Configuration**
   - Site URL: `http://localhost:3000` (배포 후 실제 주소)
   - Redirect URLs에 `http://localhost:3000/auth/callback` 추가
   - 가입 확인 메일을 쓰지 않으려면 **Authentication → Sign In / Providers → Email**에서 *Confirm email*을 끕니다. 관리자 승인이 따로 있어서 꺼도 됩니다.
5. 실행:
   ```
   npm install
   npm run dev
   ```
6. 첫 관리자 지정: `/signup`에서 가입한 뒤 SQL Editor에서 아래를 실행합니다.
   ```sql
   update public.profiles set role = 'admin', status = 'approved'
   where id = (select id from auth.users where email = '내이메일@example.com');
   ```

## 권한 요약 (RLS로 강제)

| 대상 | 승인 대기·차단 | 승인 회원 | 관리자 |
|---|---|---|---|
| 글·댓글·사진·일정 조회 | ✗ | ✓ | ✓ |
| 작성 | ✗ | ✓ (공지 ✗) | ✓ (공지 포함) |
| 삭제 | ✗ | 본인 것 | 전체 |
| 회원 승인·차단 | ✗ | ✗ | ✓ (본인 제외) |
| 프로필 이미지 변경 | — | 본인만 (`set_my_avatar` 함수) | 본인만 |
