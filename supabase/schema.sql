-- Schema mới cho project Supabase trống; không nhập dữ liệu hoặc tài khoản cũ.

-- Chỉ tạo kiểu trạng thái một lần để schema có thể chạy lại an toàn.
do $$
begin
  create type public.report_status as enum ('pending', 'approved', 'rejected');
exception
  when duplicate_object then null;
end;
$$;

-- Tạo các bảng và cột được ứng dụng tĩnh sử dụng.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  school text,
  class_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_slug text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_slug)
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  quiz_id text not null,
  score integer not null check (score >= 0),
  total integer not null check (total > 0),
  answers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  check (score <= total)
);

create table if not exists public.hazard_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  lat double precision not null check (lat between 20.4 and 20.7),
  lng double precision not null check (lng between 106.0 and 106.25),
  category text not null,
  title text not null check (char_length(title) between 3 and 120),
  description text check (char_length(description) <= 1000),
  photo_path text,
  status public.report_status not null default 'pending',
  admin_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  check (photo_path is null or photo_path like (user_id::text || '/%'))
);

-- Tăng tốc các truy vấn theo người dùng, trạng thái và thời điểm tạo.
create index if not exists quiz_attempts_user_created_idx
  on public.quiz_attempts (user_id, created_at desc);
create index if not exists hazard_reports_status_created_idx
  on public.hazard_reports (status, created_at desc);
create index if not exists hazard_reports_user_created_idx
  on public.hazard_reports (user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.hazard_reports enable row level security;

-- Chỉ cấp các quyền cần thiết cho từng nhóm người dùng.
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.lesson_progress to authenticated;
grant select, insert on public.quiz_attempts to authenticated;
grant select on public.hazard_reports to anon, authenticated;
grant insert, delete on public.hazard_reports to authenticated;

-- Giới hạn đọc và ghi từng bảng theo tài khoản đăng nhập.
drop policy if exists "Profiles: read own" on public.profiles;
create policy "Profiles: read own"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
drop policy if exists "Profiles: create own" on public.profiles;
create policy "Profiles: create own"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);
drop policy if exists "Profiles: update own" on public.profiles;
create policy "Profiles: update own"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Lesson progress: read own" on public.lesson_progress;
create policy "Lesson progress: read own"
  on public.lesson_progress for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "Lesson progress: create own" on public.lesson_progress;
create policy "Lesson progress: create own"
  on public.lesson_progress for insert to authenticated
  with check ((select auth.uid()) = user_id);
drop policy if exists "Lesson progress: update own" on public.lesson_progress;
create policy "Lesson progress: update own"
  on public.lesson_progress for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists "Lesson progress: delete own" on public.lesson_progress;
create policy "Lesson progress: delete own"
  on public.lesson_progress for delete to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Quiz attempts: read own" on public.quiz_attempts;
create policy "Quiz attempts: read own"
  on public.quiz_attempts for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "Quiz attempts: create own" on public.quiz_attempts;
create policy "Quiz attempts: create own"
  on public.quiz_attempts for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Hazard reports: public reads approved" on public.hazard_reports;
create policy "Hazard reports: public reads approved"
  on public.hazard_reports for select to anon, authenticated
  using (status = 'approved');
drop policy if exists "Hazard reports: sender reads own" on public.hazard_reports;
create policy "Hazard reports: sender reads own"
  on public.hazard_reports for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "Hazard reports: sender creates pending" on public.hazard_reports;
create policy "Hazard reports: sender creates pending"
  on public.hazard_reports for insert to authenticated
  with check ((select auth.uid()) = user_id and status = 'pending');
drop policy if exists "Hazard reports: sender deletes own" on public.hazard_reports;
create policy "Hazard reports: sender deletes own"
  on public.hazard_reports for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Tạo hồ sơ cá nhân ngay sau khi Supabase Auth tạo tài khoản mới.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''),
      nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), '')
    ),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Cập nhật thời điểm sửa hồ sơ mỗi khi có thay đổi.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Tạo hoặc cập nhật cấu hình bucket riêng tư một cách lặp lại an toàn.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'hazard-photos',
  'hazard-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Kiểm tra ảnh có thuộc báo cáo đã được duyệt trước khi cho phép đọc công khai.
create or replace function public.hazard_photo_is_public(_path text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.hazard_reports as report
    where report.photo_path = _path
      and report.status = 'approved'
  );
$$;

revoke all on function public.hazard_photo_is_public(text) from public;
grant execute on function public.hazard_photo_is_public(text) to anon, authenticated;

drop policy if exists "Hazard photos: sender uploads own" on storage.objects;
create policy "Hazard photos: sender uploads own"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'hazard-photos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
drop policy if exists "Hazard photos: sender reads own" on storage.objects;
create policy "Hazard photos: sender reads own"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'hazard-photos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
drop policy if exists "Hazard photos: public reads approved" on storage.objects;
create policy "Hazard photos: public reads approved"
  on storage.objects for select to anon, authenticated
  using (
    bucket_id = 'hazard-photos'
    and public.hazard_photo_is_public(name)
  );
drop policy if exists "Hazard photos: sender deletes own" on storage.objects;
create policy "Hazard photos: sender deletes own"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'hazard-photos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

notify pgrst, 'reload schema';
