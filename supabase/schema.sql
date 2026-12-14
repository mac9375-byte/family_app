-- 우리가족 커뮤니티 스키마. Supabase SQL Editor에서 한 번 실행한다.
-- 권한의 최종 방어선은 이 파일의 RLS 정책이다.

-- ───────── 회원 ─────────
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 30),
  role text not null default 'member' check (role in ('member', 'admin')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'blocked')),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

-- 정책 안에서 profiles를 다시 조회하면 재귀가 생기므로 security definer 함수로 분리
create function public.is_approved() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and status = 'approved')
$$;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and status = 'approved' and role = 'admin')
$$;

-- 본인 행은 항상 조회(승인 대기 화면용), 승인 회원은 전체 조회
create policy "profiles_select" on public.profiles for select
  using (id = auth.uid() or public.is_approved());
-- 상태·역할 변경은 관리자만. 자기 자신은 변경 불가(실수로 스스로 차단 방지)
create policy "profiles_update_admin" on public.profiles for update
  using (public.is_admin() and id <> auth.uid())
  with check (public.is_admin() and id <> auth.uid());
-- insert는 아래 트리거만, delete는 auth.users 삭제 시 cascade. 일반 정책 없음

-- 가입 시 profiles 자동 생성. 메타데이터에서는 display_name만 읽는다(role/status는 항상 기본값)
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1)), 30)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────── 게시판 (공지 = is_notice) ─────────
create table public.posts (
  id bigint generated always as identity primary key,
  author_id uuid not null default auth.uid() references public.profiles on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  body text not null check (char_length(body) <= 10000),
  is_notice boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.posts enable row level security;

create policy "posts_select" on public.posts for select using (public.is_approved());
create policy "posts_insert" on public.posts for insert
  with check (public.is_approved() and author_id = auth.uid() and (not is_notice or public.is_admin()));
create policy "posts_delete" on public.posts for delete
  using (public.is_approved() and (author_id = auth.uid() or public.is_admin()));

create table public.comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.posts on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
alter table public.comments enable row level security;
create index on public.comments (post_id);

create policy "comments_select" on public.comments for select using (public.is_approved());
create policy "comments_insert" on public.comments for insert
  with check (public.is_approved() and author_id = auth.uid());
create policy "comments_delete" on public.comments for delete
  using (public.is_approved() and (author_id = auth.uid() or public.is_admin()));

-- ───────── 가족 일정 ─────────
create table public.events (
  id bigint generated always as identity primary key,
  author_id uuid not null default auth.uid() references public.profiles on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  event_date date not null,
  note text check (char_length(note) <= 500),
  created_at timestamptz not null default now()
);
alter table public.events enable row level security;

create policy "events_select" on public.events for select using (public.is_approved());
create policy "events_insert" on public.events for insert
  with check (public.is_approved() and author_id = auth.uid());
create policy "events_delete" on public.events for delete
  using (public.is_approved() and (author_id = auth.uid() or public.is_admin()));

-- ───────── 사진 앨범 ─────────
create table public.photos (
  id bigint generated always as identity primary key,
  uploader_id uuid not null default auth.uid() references public.profiles on delete cascade,
  storage_path text not null unique,
  caption text check (char_length(caption) <= 200),
  created_at timestamptz not null default now()
);
alter table public.photos enable row level security;

create policy "photos_select" on public.photos for select using (public.is_approved());
create policy "photos_insert" on public.photos for insert
  with check (public.is_approved() and uploader_id = auth.uid()
              and split_part(storage_path, '/', 1) = auth.uid()::text);
create policy "photos_delete" on public.photos for delete
  using (public.is_approved() and (uploader_id = auth.uid() or public.is_admin()));

-- private 버킷, 이미지 10MB 제한. 경로 규칙: {uploader_id}/{uuid}.{ext}
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 10485760, array['image/*'])
on conflict (id) do nothing;

create policy "photos_storage_select" on storage.objects for select
  using (bucket_id = 'photos' and public.is_approved());
create policy "photos_storage_insert" on storage.objects for insert
  with check (bucket_id = 'photos' and public.is_approved()
              and (storage.foldername(name))[1] = auth.uid()::text);
create policy "photos_storage_delete" on storage.objects for delete
  using (bucket_id = 'photos' and public.is_approved()
         and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- ───────── Data API 접근 권한 ─────────
-- 프로젝트의 "새 테이블에 API 접근 자동 허용"이 꺼져 있어도 동작하도록 명시적으로 부여.
-- 실제 행 단위 허용 여부는 위 RLS 정책이 결정한다. anon(비로그인)에는 아무것도 주지 않는다.
grant select on public.profiles to authenticated;
grant update (status) on public.profiles to authenticated;  -- 관리자만(RLS), status 컬럼만
grant select, insert, delete on public.posts, public.comments, public.events, public.photos to authenticated;
grant execute on function public.is_approved(), public.is_admin() to authenticated;

-- ───────── 프로필 이미지 ─────────
-- 이미 위 스키마를 실행했다면 이 섹션만 따로 실행해도 된다.
alter table public.profiles add column if not exists avatar_path text;

-- 일반 회원에게 profiles UPDATE를 열면 status/role도 바꿀 수 있으므로,
-- 본인의 avatar_path만 바꾸는 함수로만 변경을 허용한다.
create or replace function public.set_my_avatar(path text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if path is not null and split_part(path, '/', 1) <> auth.uid()::text then
    raise exception 'invalid avatar path';
  end if;
  update public.profiles set avatar_path = path where id = auth.uid();
end;
$$;
revoke execute on function public.set_my_avatar(text) from public, anon;
grant execute on function public.set_my_avatar(text) to authenticated;

-- ponytail: public 버킷(경로에 UUID라 추측 불가, 목록 조회 정책 없음). 더 막아야 하면 private + signed URL로 전환
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/*'])
on conflict (id) do nothing;

create policy "avatars_storage_insert" on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.uid() is not null
              and (storage.foldername(name))[1] = auth.uid()::text);
-- 삭제(remove) 시 Storage가 대상 객체를 먼저 조회하므로 본인 폴더 select 필요
create policy "avatars_storage_select_own" on storage.objects for select
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars_storage_delete" on storage.objects for delete
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- ───────── 첫 관리자 지정 (가입 후 이메일을 바꿔 한 번 실행) ─────────
-- update public.profiles set role = 'admin', status = 'approved'
-- where id = (select id from auth.users where email = 'you@example.com');
