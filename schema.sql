-- Run this entire file in Supabase Dashboard > SQL Editor.
-- The first registered user is a student. Set your own account to admin
-- manually using the instructions in README.md.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  role text not null default 'student' check (role in ('student','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  unique(course_id, student_id)
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.email);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.enrollments enable row level security;

create policy "Users can view own profile; admins can view all"
on public.profiles for select to authenticated
using (id = (select auth.uid()) or public.is_admin());

create policy "Users can update own profile"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()) and role = 'student');

create policy "Authenticated users can view courses"
on public.courses for select to authenticated using (true);

create policy "Admins can add courses"
on public.courses for insert to authenticated
with check (public.is_admin());

create policy "Admins can delete courses"
on public.courses for delete to authenticated
using (public.is_admin());

create policy "Students can view own enrollments; admins can view all"
on public.enrollments for select to authenticated
using (student_id = (select auth.uid()) or public.is_admin());

create policy "Students can request their own enrollment"
on public.enrollments for insert to authenticated
with check (student_id = (select auth.uid()) and status = 'pending');

create policy "Admins can update enrollment status"
on public.enrollments for update to authenticated
using (public.is_admin())
with check (public.is_admin());
