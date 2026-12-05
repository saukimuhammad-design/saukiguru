-- GuruApp Database Schema
-- Run this in Supabase SQL Editor. Aman dijalankan berulang (idempotent).

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- =========================================================
-- User profiles
-- =========================================================
create table if not exists public.user_profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  school_name text,
  role text check (role in ('guru', 'kepala_sekolah', 'admin', 'siswa')) default 'guru',
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- =========================================================
-- Lessons (satu topik / pertemuan)
-- =========================================================
create table if not exists public.lessons (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  subject text not null,
  grade text not null,
  topic text not null,
  curriculum text check (curriculum in ('merdeka', 'ktsp', 'cambridge', 'ib')) default 'merdeka',
  standard text,
  semester text default 'Ganjil',
  academic_year text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Kolom tambahan untuk database yang dibuat sebelum fitur perangkat ajar.
alter table public.lessons add column if not exists semester text default 'Ganjil';
alter table public.lessons add column if not exists academic_year text;

-- =========================================================
-- Lesson outputs (dokumen hasil AI)
-- =========================================================
create table if not exists public.lesson_outputs (
  id uuid default gen_random_uuid() primary key,
  lesson_id uuid references public.lessons on delete cascade not null,
  type text not null,
  content jsonb not null,
  version int default 1 not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Perbarui constraint tipe agar mendukung seluruh dokumen perangkat ajar.
alter table public.lesson_outputs drop constraint if exists lesson_outputs_type_check;
alter table public.lesson_outputs add constraint lesson_outputs_type_check check (
  type in (
    'rpp', 'slide', 'soal', 'lks', 'rubrik', 'media', 'remedial', 'enrichment',
    'cp_atp', 'atp', 'prota', 'promes', 'silabus', 'modul_ajar', 'lkpd',
    'soal_harian', 'asesmen_sumatif', 'soal_sts_sas', 'deskripsi_rapor',
    'paket_supervisi', 'template_administrasi'
  )
);

-- =========================================================
-- Data Kelas Saya
-- =========================================================
create table if not exists public.classes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  grade text not null,
  subject text,
  semester text default 'Ganjil',
  academic_year text,
  homeroom text,
  school_name text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.students (
  id uuid default gen_random_uuid() primary key,
  class_id uuid references public.classes on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  nisn text,
  gender text check (gender in ('L', 'P')) default 'L',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.grades (
  id uuid default gen_random_uuid() primary key,
  class_id uuid references public.classes on delete cascade not null,
  student_id uuid references public.students on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  category text not null,
  score numeric(5, 2),
  note text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (student_id, category)
);

create table if not exists public.attendance (
  id uuid default gen_random_uuid() primary key,
  class_id uuid references public.classes on delete cascade not null,
  student_id uuid references public.students on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  date date not null,
  status text check (status in ('hadir', 'sakit', 'izin', 'alpa')) default 'hadir',
  note text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (student_id, date)
);

create table if not exists public.teaching_journals (
  id uuid default gen_random_uuid() primary key,
  class_id uuid references public.classes on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  date date default current_date not null,
  topic text not null,
  activity text,
  notes text,
  follow_up text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- =========================================================
-- Indexes
-- =========================================================
create index if not exists lessons_user_id_idx on public.lessons(user_id);
create index if not exists lessons_created_at_idx on public.lessons(created_at desc);
create index if not exists lesson_outputs_lesson_id_idx on public.lesson_outputs(lesson_id);
create index if not exists lesson_outputs_type_idx on public.lesson_outputs(type);

create index if not exists classes_user_id_idx on public.classes(user_id);
create index if not exists classes_created_at_idx on public.classes(created_at desc);
create index if not exists students_class_id_idx on public.students(class_id);
create index if not exists grades_class_id_idx on public.grades(class_id);
create index if not exists grades_student_id_idx on public.grades(student_id);
create index if not exists attendance_class_id_idx on public.attendance(class_id);
create index if not exists attendance_date_idx on public.attendance(date desc);
create index if not exists teaching_journals_class_id_idx on public.teaching_journals(class_id);

-- =========================================================
-- RLS
-- =========================================================
alter table public.user_profiles enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_outputs enable row level security;
alter table public.classes enable row level security;
alter table public.students enable row level security;
alter table public.grades enable row level security;
alter table public.attendance enable row level security;
alter table public.teaching_journals enable row level security;

-- =========================================================
-- Grants (Supabase versi baru tidak otomatis memberi akses ke schema public).
-- =========================================================
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.user_profiles to authenticated;
grant select, insert, update, delete on public.lessons to authenticated;
grant select, insert, update, delete on public.lesson_outputs to authenticated;
grant select, insert, update, delete on public.classes to authenticated;
grant select, insert, update, delete on public.students to authenticated;
grant select, insert, update, delete on public.grades to authenticated;
grant select, insert, update, delete on public.attendance to authenticated;
grant select, insert, update, delete on public.teaching_journals to authenticated;
revoke all on public.user_profiles from anon;
revoke all on public.lessons from anon;
revoke all on public.lesson_outputs from anon;
revoke all on public.classes from anon;
revoke all on public.students from anon;
revoke all on public.grades from anon;
revoke all on public.attendance from anon;
revoke all on public.teaching_journals from anon;

-- =========================================================
-- Policies: user_profiles
-- =========================================================
drop policy if exists "Users can view own profile" on public.user_profiles;
create policy "Users can view own profile" on public.user_profiles
  for select using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.user_profiles;
create policy "Users can update own profile" on public.user_profiles
  for update using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.user_profiles;
create policy "Users can insert own profile" on public.user_profiles
  for insert with check (auth.uid() = id);

-- =========================================================
-- Policies: lessons
-- =========================================================
drop policy if exists "Users can view own lessons" on public.lessons;
create policy "Users can view own lessons" on public.lessons
  for select using (auth.uid() = user_id);

drop policy if exists "Users can insert own lessons" on public.lessons;
create policy "Users can insert own lessons" on public.lessons
  for insert with check (auth.uid() = user_id);

drop policy if exists "Users can update own lessons" on public.lessons;
create policy "Users can update own lessons" on public.lessons
  for update using (auth.uid() = user_id);

drop policy if exists "Users can delete own lessons" on public.lessons;
create policy "Users can delete own lessons" on public.lessons
  for delete using (auth.uid() = user_id);

-- =========================================================
-- Policies: lesson_outputs
-- =========================================================
drop policy if exists "Users can view own lesson outputs" on public.lesson_outputs;
create policy "Users can view own lesson outputs" on public.lesson_outputs
  for select using (
    exists (
      select 1 from public.lessons
      where lessons.id = lesson_outputs.lesson_id
      and lessons.user_id = auth.uid()
    )
  );

drop policy if exists "Users can insert own lesson outputs" on public.lesson_outputs;
create policy "Users can insert own lesson outputs" on public.lesson_outputs
  for insert with check (
    exists (
      select 1 from public.lessons
      where lessons.id = lesson_outputs.lesson_id
      and lessons.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update own lesson outputs" on public.lesson_outputs;
create policy "Users can update own lesson outputs" on public.lesson_outputs
  for update using (
    exists (
      select 1 from public.lessons
      where lessons.id = lesson_outputs.lesson_id
      and lessons.user_id = auth.uid()
    )
  );

drop policy if exists "Users can delete own lesson outputs" on public.lesson_outputs;
create policy "Users can delete own lesson outputs" on public.lesson_outputs
  for delete using (
    exists (
      select 1 from public.lessons
      where lessons.id = lesson_outputs.lesson_id
      and lessons.user_id = auth.uid()
    )
  );

-- =========================================================
-- Policies: Data Kelas (semua baris punya user_id)
-- =========================================================
drop policy if exists "Users manage own classes" on public.classes;
create policy "Users manage own classes" on public.classes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage own students" on public.students;
create policy "Users manage own students" on public.students
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage own grades" on public.grades;
create policy "Users manage own grades" on public.grades
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage own attendance" on public.attendance;
create policy "Users manage own attendance" on public.attendance
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage own journals" on public.teaching_journals;
create policy "Users manage own journals" on public.teaching_journals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- =========================================================
-- Triggers
-- =========================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.user_profiles (id, full_name, role)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    'guru'
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.handle_updated_at()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end $$;

drop trigger if exists set_updated_at_user_profiles on public.user_profiles;
create trigger set_updated_at_user_profiles
  before update on public.user_profiles
  for each row execute procedure public.handle_updated_at();

drop trigger if exists set_updated_at_lessons on public.lessons;
create trigger set_updated_at_lessons
  before update on public.lessons
  for each row execute procedure public.handle_updated_at();

drop trigger if exists set_updated_at_classes on public.classes;
create trigger set_updated_at_classes
  before update on public.classes
  for each row execute procedure public.handle_updated_at();

drop trigger if exists set_updated_at_students on public.students;
create trigger set_updated_at_students
  before update on public.students
  for each row execute procedure public.handle_updated_at();

drop trigger if exists set_updated_at_grades on public.grades;
create trigger set_updated_at_grades
  before update on public.grades
  for each row execute procedure public.handle_updated_at();

drop trigger if exists set_updated_at_attendance on public.attendance;
create trigger set_updated_at_attendance
  before update on public.attendance
  for each row execute procedure public.handle_updated_at();

drop trigger if exists set_updated_at_teaching_journals on public.teaching_journals;
create trigger set_updated_at_teaching_journals
  before update on public.teaching_journals
  for each row execute procedure public.handle_updated_at();
