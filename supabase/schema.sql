-- Learning & Examination Platform
-- Run this file in Supabase SQL Editor using a project owner account.
-- SECURITY: never put a Supabase service-role key in browser code.

create extension if not exists pgcrypto;

create type public.user_role as enum ('admin', 'student');
create type public.enrollment_status as enum ('pending', 'approved', 'rejected');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  role public.user_role not null default 'student',
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category text not null default 'General',
  level text not null default 'Beginner',
  thumbnail_url text,
  published boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.course_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  description text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.course_modules(id) on delete cascade,
  title text not null,
  description text not null default '',
  video_url text,
  notes_path text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status public.enrollment_status not null default 'pending',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles(id),
  unique(course_id, student_id)
);

create table public.exams (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  instructions text not null default '',
  duration_minutes int not null default 30 check (duration_minutes > 0),
  total_marks int not null default 0 check (total_marks >= 0),
  passing_marks int not null default 0 check (passing_marks >= 0),
  published boolean not null default false,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.exam_questions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  question_text text not null,
  options jsonb not null,
  correct_option int not null check (correct_option >= 0),
  marks int not null default 1 check (marks > 0),
  sort_order int not null default 0
);

create table public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  answers jsonb not null default '{}'::jsonb,
  obtained_marks int not null default 0,
  total_marks int not null default 0,
  percentage numeric(5,2) not null default 0,
  passed boolean not null default false,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index enrollments_student_idx on public.enrollments(student_id);
create index enrollments_course_idx on public.enrollments(course_id);
create index modules_course_idx on public.course_modules(course_id);
create index lessons_module_idx on public.lessons(module_id);
create index exams_course_idx on public.exams(course_id);
create index questions_exam_idx on public.exam_questions(exam_id);

-- Helper functions use the caller's authenticated identity.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;

create or replace function public.is_enrolled(target_course uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.enrollments where course_id = target_course and student_id = auth.uid() and status = 'approved') $$;

-- Create student profile automatically after signup. Role is always student here.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), coalesce(new.email,''), 'student');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.course_modules enable row level security;
alter table public.lessons enable row level security;
alter table public.enrollments enable row level security;
alter table public.exams enable row level security;
alter table public.exam_questions enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.notifications enable row level security;

-- Profiles: users can read/update their own profile; admins can read/manage all.
create policy "profiles_select_self_or_admin" on public.profiles for select to authenticated
using (id = auth.uid() or public.is_admin());
create policy "profiles_update_self_or_admin" on public.profiles for update to authenticated
using (id = auth.uid() or public.is_admin())
with check ((id = auth.uid() and role = 'student') or public.is_admin());
create policy "profiles_admin_insert" on public.profiles for insert to authenticated
with check (public.is_admin());

-- Courses: published courses visible to signed-in students; admin manages all.
create policy "courses_read_published_or_admin" on public.courses for select to authenticated
using (published = true or public.is_admin());
create policy "courses_admin_insert" on public.courses for insert to authenticated with check (public.is_admin());
create policy "courses_admin_update" on public.courses for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "courses_admin_delete" on public.courses for delete to authenticated using (public.is_admin());

-- Course content is visible only to enrolled students or admins.
create policy "modules_read_enrolled_or_admin" on public.course_modules for select to authenticated
using (public.is_admin() or public.is_enrolled(course_id));
create policy "modules_admin_all" on public.course_modules for all to authenticated
using (public.is_admin()) with check (public.is_admin());
create policy "lessons_read_enrolled_or_admin" on public.lessons for select to authenticated
using (public.is_admin() or exists (select 1 from public.course_modules m where m.id = module_id and public.is_enrolled(m.course_id)));
create policy "lessons_admin_all" on public.lessons for all to authenticated
using (public.is_admin()) with check (public.is_admin());

-- Enrollment requests: student creates their own pending request; student reads own; admin reviews.
create policy "enrollments_read_self_or_admin" on public.enrollments for select to authenticated
using (student_id = auth.uid() or public.is_admin());
create policy "enrollments_student_request" on public.enrollments for insert to authenticated
with check (student_id = auth.uid() and status = 'pending');
create policy "enrollments_admin_update" on public.enrollments for update to authenticated
using (public.is_admin()) with check (public.is_admin());
create policy "enrollments_admin_delete" on public.enrollments for delete to authenticated using (public.is_admin());

-- Exams: enrolled students can see published exams, admins manage.
create policy "exams_read_enrolled_or_admin" on public.exams for select to authenticated
using (public.is_admin() or (published = true and public.is_enrolled(course_id)));
create policy "exams_admin_all" on public.exams for all to authenticated
using (public.is_admin()) with check (public.is_admin());

-- IMPORTANT: Do not expose answer keys to students. Students should receive questions through a
-- secure Edge Function that strips correct_option. These table policies are admin-only.
create policy "questions_admin_only" on public.exam_questions for all to authenticated
using (public.is_admin()) with check (public.is_admin());

create policy "attempts_read_self_or_admin" on public.exam_attempts for select to authenticated
using (student_id = auth.uid() or public.is_admin());
create policy "attempts_student_insert" on public.exam_attempts for insert to authenticated
with check (student_id = auth.uid() and obtained_marks = 0 and passed = false);
create policy "attempts_admin_update" on public.exam_attempts for update to authenticated
using (public.is_admin()) with check (public.is_admin());

create policy "notifications_read_self_or_admin" on public.notifications for select to authenticated
using (student_id = auth.uid() or public.is_admin());
create policy "notifications_admin_insert" on public.notifications for insert to authenticated
with check (public.is_admin());
create policy "notifications_student_update" on public.notifications for update to authenticated
using (student_id = auth.uid()) with check (student_id = auth.uid());

-- Admin bootstrap:
-- 1. Register your own account through the website.
-- 2. In Supabase SQL Editor, run the statement below using your actual account email.
-- 3. Never allow public signup to choose the admin role.
-- update public.profiles set role = 'admin' where email = 'YOUR_ADMIN_EMAIL';
