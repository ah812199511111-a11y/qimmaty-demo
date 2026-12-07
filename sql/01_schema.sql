begin;

drop table if exists public.study_progress cascade;
drop table if exists public.lesson_videos cascade;
drop table if exists public.lessons cascade;
drop table if exists public.join_requests cascade;
drop table if exists public.enrollments cascade;
drop table if exists public.teachers cascade;
drop table if exists public.profiles cascade;
drop function if exists public.app_role() cascade;
drop function if exists public.my_teacher_row() cascade;
drop function if exists public.caller_teacher() cascade;
drop function if exists public.teacher_published(uuid) cascade;
drop function if exists public.can_watch(uuid) cascade;
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user() cascade;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('owner','teacher','student')),
  full_name text not null default '',
  phone text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.teachers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  name text not null,
  subject text default '',
  stage text default '',
  bio text default '',
  monthly_price numeric not null default 0,
  vodafone text default '',
  instapay text default '',
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.teachers(id) on delete cascade,
  student_id uuid not null unique references public.profiles(id) on delete cascade,
  student_name text not null default '',
  student_phone text default '',
  status text not null default 'pending' check (status in ('pending','active','stopped','removed')),
  payment_ref text default '',
  note text default '',
  created_at timestamptz not null default now(),
  activated_at timestamptz
);

create table public.join_requests (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.teachers(id) on delete cascade,
  name text not null,
  phone text not null,
  note text default '',
  status text not null default 'new' check (status in ('new','handled','ignored')),
  created_at timestamptz not null default now()
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.teachers(id) on delete cascade,
  title text not null,
  description text default '',
  duration text default '',
  free boolean not null default false,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table public.lesson_videos (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null unique references public.lessons(id) on delete cascade,
  video_url text not null
);

create table public.study_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create function public.app_role() returns text language sql stable security definer set search_path=public as $$
  select role from public.profiles where id = auth.uid()
$$;
create function public.my_teacher_row() returns uuid language sql stable security definer set search_path=public as $$
  select id from public.teachers where profile_id = auth.uid()
$$;
create function public.caller_teacher() returns uuid language sql stable security definer set search_path=public as $$
  select id from public.teachers where profile_id = auth.uid()
  union all
  select teacher_id from public.enrollments where student_id = auth.uid() and status in ('pending','active')
  limit 1
$$;
create function public.teacher_published(tid uuid) returns boolean language sql stable security definer set search_path=public as $$
  select coalesce((select published from public.teachers where id = tid), false)
$$;
create function public.can_watch(lid uuid) returns boolean language sql stable security definer set search_path=public as $$
  select exists (
    select 1
    from public.lessons l
    join public.teachers t on t.id = l.teacher_id
    left join public.enrollments e on e.teacher_id = l.teacher_id and e.student_id = auth.uid()
    where l.id = lid
      and (
        t.profile_id = auth.uid()
        or public.app_role() = 'owner'
        or e.status = 'active'
        or (e.status = 'pending' and l.free)
      )
  )
$$;

alter table public.profiles      enable row level security;
alter table public.teachers      enable row level security;
alter table public.enrollments   enable row level security;
alter table public.join_requests enable row level security;
alter table public.lessons       enable row level security;
alter table public.lesson_videos enable row level security;
alter table public.study_progress enable row level security;

create policy p_sel on public.profiles for select to authenticated
  using (id = auth.uid() or public.app_role() = 'owner');
create policy p_upd on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy t_sel on public.teachers for select to anon, authenticated
  using (published or profile_id = auth.uid() or public.app_role() = 'owner' or id = public.caller_teacher());
create policy t_upd on public.teachers for update to authenticated
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());

create policy e_sel on public.enrollments for select to authenticated
  using (student_id = auth.uid() or teacher_id = public.my_teacher_row() or public.app_role() = 'owner');
create policy e_upd on public.enrollments for update to authenticated
  using (teacher_id = public.my_teacher_row()) with check (teacher_id = public.my_teacher_row());

create policy jr_ins on public.join_requests for insert to anon, authenticated
  with check (public.teacher_published(teacher_id));
create policy jr_sel on public.join_requests for select to authenticated
  using (teacher_id = public.my_teacher_row() or public.app_role() = 'owner');
create policy jr_upd on public.join_requests for update to authenticated
  using (teacher_id = public.my_teacher_row()) with check (teacher_id = public.my_teacher_row());

create policy l_sel_pub on public.lessons for select to anon
  using (public.teacher_published(teacher_id));
create policy l_sel on public.lessons for select to authenticated
  using (public.teacher_published(teacher_id) or teacher_id = public.my_teacher_row() or teacher_id = public.caller_teacher() or public.app_role() = 'owner');
create policy l_ins on public.lessons for insert to authenticated
  with check (teacher_id = public.my_teacher_row());
create policy l_upd on public.lessons for update to authenticated
  using (teacher_id = public.my_teacher_row()) with check (teacher_id = public.my_teacher_row());
create policy l_del on public.lessons for delete to authenticated
  using (teacher_id = public.my_teacher_row());

create policy v_sel on public.lesson_videos for select to authenticated
  using (public.can_watch(lesson_id));
create policy v_ins on public.lesson_videos for insert to authenticated
  with check (exists (select 1 from public.lessons l where l.id = lesson_id and l.teacher_id = public.my_teacher_row()));
create policy v_upd on public.lesson_videos for update to authenticated
  using (exists (select 1 from public.lessons l where l.id = lesson_id and l.teacher_id = public.my_teacher_row()))
  with check (exists (select 1 from public.lessons l where l.id = lesson_id and l.teacher_id = public.my_teacher_row()));
create policy v_del on public.lesson_videos for delete to authenticated
  using (exists (select 1 from public.lessons l where l.id = lesson_id and l.teacher_id = public.my_teacher_row()));

create policy sp_sel on public.study_progress for select to authenticated
  using (user_id = auth.uid());
create policy sp_ins on public.study_progress for insert to authenticated
  with check (user_id = auth.uid());
create policy sp_upd on public.study_progress for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

revoke all on public.profiles, public.teachers, public.enrollments, public.join_requests,
  public.lessons, public.lesson_videos, public.study_progress from anon, authenticated;

grant select on public.teachers to anon, authenticated;
grant select (id, teacher_id, title, description, duration, free, position, created_at) on public.lessons to anon;
grant insert on public.join_requests to anon;

grant select on public.profiles to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

grant update (name, subject, stage, bio, monthly_price, vodafone, instapay, published) on public.teachers to authenticated;

grant select on public.enrollments to authenticated;
grant update (status, payment_ref, note, activated_at) on public.enrollments to authenticated;

grant select on public.join_requests to authenticated;
grant update (status) on public.join_requests to authenticated;

grant select on public.lessons to authenticated;
grant insert (teacher_id, title, description, duration, free, position) on public.lessons to authenticated;
grant update (title, description, duration, free, position) on public.lessons to authenticated;
grant delete on public.lessons to authenticated;

grant select on public.lesson_videos to authenticated;
grant insert (lesson_id, video_url) on public.lesson_videos to authenticated;
grant update (video_url) on public.lesson_videos to authenticated;
grant delete on public.lesson_videos to authenticated;

grant select, insert, update on public.study_progress to authenticated;

grant execute on function public.app_role(), public.my_teacher_row(), public.caller_teacher(),
  public.teacher_published(uuid), public.can_watch(uuid) to anon, authenticated;

commit;
