-- Roles
create type public.app_role as enum ('admin', 'moderator', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select, insert, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "Users read own roles" on public.user_roles for select to authenticated
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));
create policy "Admins add roles" on public.user_roles for insert to authenticated
  with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins remove roles" on public.user_roles for delete to authenticated
  using (public.has_role(auth.uid(), 'admin') and user_id <> auth.uid());

-- Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  school text,
  class_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Read own or admin" on public.profiles for select to authenticated
  using (auth.uid() = id or public.has_role(auth.uid(), 'admin'));
create policy "Insert own profile" on public.profiles for insert to authenticated
  with check (auth.uid() = id);
create policy "Update own profile" on public.profiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'user') on conflict do nothing;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Quiz attempts
create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  quiz_id text not null,
  score integer not null check (score >= 0),
  total integer not null check (total > 0),
  answers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
grant select, insert on public.quiz_attempts to authenticated;
grant all on public.quiz_attempts to service_role;
alter table public.quiz_attempts enable row level security;
create policy "Read own attempts or admin" on public.quiz_attempts for select to authenticated
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));
create policy "Insert own attempts" on public.quiz_attempts for insert to authenticated
  with check (auth.uid() = user_id and score <= total);
create index quiz_attempts_user_idx on public.quiz_attempts (user_id, created_at desc);

-- Lesson progress
create table public.lesson_progress (
  user_id uuid not null,
  lesson_slug text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_slug)
);
grant select, insert, delete on public.lesson_progress to authenticated;
grant all on public.lesson_progress to service_role;
alter table public.lesson_progress enable row level security;
create policy "Read own progress or admin" on public.lesson_progress for select to authenticated
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));
create policy "Insert own progress" on public.lesson_progress for insert to authenticated
  with check (auth.uid() = user_id);
create policy "Delete own progress" on public.lesson_progress for delete to authenticated
  using (auth.uid() = user_id);

-- Hazard reports (community-flagged risk points on the map)
create type public.report_status as enum ('pending', 'approved', 'rejected');
create table public.hazard_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  lat double precision not null check (lat between 20.4 and 20.7),
  lng double precision not null check (lng between 106.0 and 106.25),
  category text not null,
  title text not null check (char_length(title) between 3 and 120),
  description text check (char_length(description) <= 1000),
  status public.report_status not null default 'pending',
  admin_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
grant select on public.hazard_reports to anon;
grant select, insert, update, delete on public.hazard_reports to authenticated;
grant all on public.hazard_reports to service_role;
alter table public.hazard_reports enable row level security;
create policy "Anyone reads approved reports" on public.hazard_reports for select to anon, authenticated
  using (status = 'approved');
create policy "Owner reads own reports" on public.hazard_reports for select to authenticated
  using (auth.uid() = user_id);
create policy "Admin reads all reports" on public.hazard_reports for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));
create policy "Users submit pending reports" on public.hazard_reports for insert to authenticated
  with check (auth.uid() = user_id and status = 'pending');
create policy "Admin reviews reports" on public.hazard_reports for update to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "Owner or admin deletes" on public.hazard_reports for delete to authenticated
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));
create index hazard_reports_status_idx on public.hazard_reports (status, created_at desc);