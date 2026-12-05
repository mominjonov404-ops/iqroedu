-- IQRO initial schema. Apply through Supabase SQL editor or Supabase CLI.
create extension if not exists pgcrypto;

create or replace function public.is_iqro_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((auth.jwt() ->> 'email') = 'mominjonov404@gmail.com', false)
$$;
revoke all on function public.is_iqro_admin() from public;
grant execute on function public.is_iqro_admin() to authenticated;

create table if not exists public.iqro_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text,
  locale text not null default 'uz' check (locale in ('uz','ru')),
  is_blocked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.iqro_user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('student','super_admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.iqro_subjects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_uz text not null,
  name_ru text not null,
  description_uz text,
  description_ru text,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.iqro_courses (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid references public.iqro_subjects(id) on delete set null,
  slug text not null unique,
  title_uz text not null,
  title_ru text not null,
  description_uz text,
  description_ru text,
  level text,
  is_published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.iqro_lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.iqro_courses(id) on delete cascade,
  title_uz text not null,
  title_ru text not null,
  body_uz text,
  body_ru text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.iqro_tests (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid references public.iqro_subjects(id) on delete set null,
  course_id uuid references public.iqro_courses(id) on delete set null,
  title_uz text not null,
  title_ru text not null,
  origin text not null default 'editorial' check (origin in ('editorial','ai_generated','official_licensed')),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

create table if not exists public.iqro_questions (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references public.iqro_tests(id) on delete cascade,
  prompt_uz text not null,
  prompt_ru text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array'),
  correct_option integer not null check (correct_option >= 0),
  explanation_uz text,
  explanation_ru text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.iqro_test_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  test_id uuid not null references public.iqro_tests(id) on delete restrict,
  answers jsonb not null default '[]'::jsonb,
  score integer not null default 0,
  total integer not null default 0,
  completed_at timestamptz not null default now()
);

create table if not exists public.iqro_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_code text not null check (plan_code in ('first_month','monthly')),
  amount_uzs integer not null check (amount_uzs >= 0),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending','active','expired','cancelled')),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','rejected','refunded')),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table if not exists public.iqro_payment_methods (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  masked_number text not null,
  holder_name text,
  instructions_uz text,
  instructions_ru text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.iqro_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subscription_id uuid references public.iqro_subscriptions(id) on delete set null,
  payment_method_id uuid references public.iqro_payment_methods(id) on delete set null,
  amount_uzs integer not null check (amount_uzs >= 0),
  receipt_path text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  rejection_reason text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Ciphertext is server-only. Browser clients have no table grants or RLS policies.
create table if not exists public.iqro_ai_providers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  provider text not null,
  model text not null,
  base_url text,
  config jsonb not null default '{}'::jsonb,
  api_key_ciphertext text not null,
  api_key_iv text not null,
  api_key_tag text not null,
  is_active boolean not null default false,
  last_checked_at timestamptz,
  last_status text not null default 'untested',
  last_error_code text,
  daily_request_limit integer,
  monthly_budget_uzs integer,
  price_input_per_million numeric(12,4),
  price_output_per_million numeric(12,4),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.iqro_ai_service_assignments (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.iqro_ai_providers(id) on delete cascade,
  service_code text not null check (service_code in ('general_tutor','english','russian','essay','exam','other')),
  priority integer not null default 100,
  is_allowed_fallback boolean not null default false,
  created_at timestamptz not null default now(),
  unique(provider_id, service_code)
);

create table if not exists public.iqro_ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  provider_id uuid references public.iqro_ai_providers(id) on delete set null,
  service_code text not null,
  input_tokens integer,
  output_tokens integer,
  estimated_cost numeric(14,6),
  cost_is_estimated boolean not null default true,
  status text not null check (status in ('success','error','fallback','limited')),
  error_code text,
  created_at timestamptz not null default now()
);

create table if not exists public.iqro_essay_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  text_content text not null check (length(text_content) <= 30000),
  feedback jsonb,
  score numeric(5,2),
  status text not null default 'pending' check (status in ('pending','completed','failed')),
  created_at timestamptz not null default now()
);

create table if not exists public.iqro_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists iqro_courses_published_idx on public.iqro_courses(is_published, created_at desc);
create index if not exists iqro_lessons_course_idx on public.iqro_lessons(course_id, sort_order);
create index if not exists iqro_questions_test_idx on public.iqro_questions(test_id, sort_order);
create index if not exists iqro_attempts_user_idx on public.iqro_test_attempts(user_id, completed_at desc);
create index if not exists iqro_subscriptions_user_status_idx on public.iqro_subscriptions(user_id, status, ends_at desc);
create index if not exists iqro_payments_user_idx on public.iqro_payments(user_id, created_at desc);
create index if not exists iqro_ai_usage_provider_date_idx on public.iqro_ai_usage_logs(provider_id, created_at desc);
create index if not exists iqro_essays_user_date_idx on public.iqro_essay_submissions(user_id, created_at desc);
create index if not exists iqro_audit_logs_date_idx on public.iqro_audit_logs(created_at desc);

-- Trigger creates a profile and a student role after verified Auth account creation.
create or replace function public.iqro_handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.iqro_profiles(id,email,display_name) values(new.id, coalesce(new.email,''), coalesce(new.raw_user_meta_data->>'name','')) on conflict (id) do nothing;
  insert into public.iqro_user_roles(user_id, role) values(new.id,'student') on conflict (user_id) do nothing;
  return new;
end;
$$;
drop trigger if exists iqro_on_auth_user_created on auth.users;
create trigger iqro_on_auth_user_created after insert on auth.users for each row execute procedure public.iqro_handle_new_user();

alter table public.iqro_profiles enable row level security;
alter table public.iqro_user_roles enable row level security;
alter table public.iqro_subjects enable row level security;
alter table public.iqro_courses enable row level security;
alter table public.iqro_lessons enable row level security;
alter table public.iqro_tests enable row level security;
alter table public.iqro_questions enable row level security;
alter table public.iqro_test_attempts enable row level security;
alter table public.iqro_subscriptions enable row level security;
alter table public.iqro_payment_methods enable row level security;
alter table public.iqro_payments enable row level security;
alter table public.iqro_ai_providers enable row level security;
alter table public.iqro_ai_service_assignments enable row level security;
alter table public.iqro_ai_usage_logs enable row level security;
alter table public.iqro_essay_submissions enable row level security;
alter table public.iqro_audit_logs enable row level security;

create policy "profile owner select" on public.iqro_profiles for select to authenticated using (id = (select auth.uid()) or public.is_iqro_admin());
create policy "profile owner update safe fields" on public.iqro_profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "admin manage iqro_profiles" on public.iqro_profiles for all to authenticated using (public.is_iqro_admin()) with check (public.is_iqro_admin());
create policy "role owner read" on public.iqro_user_roles for select to authenticated using (user_id = (select auth.uid()) or public.is_iqro_admin());
create policy "admin manage roles" on public.iqro_user_roles for all to authenticated using (public.is_iqro_admin()) with check (public.is_iqro_admin());
create policy "public read published iqro_subjects" on public.iqro_subjects for select to anon, authenticated using (is_published or public.is_iqro_admin());
create policy "admin manage iqro_subjects" on public.iqro_subjects for all to authenticated using (public.is_iqro_admin()) with check (public.is_iqro_admin());
create policy "public read published iqro_courses" on public.iqro_courses for select to anon, authenticated using (is_published or public.is_iqro_admin());
create policy "admin manage iqro_courses" on public.iqro_courses for all to authenticated using (public.is_iqro_admin()) with check (public.is_iqro_admin());
create policy "public read published iqro_lessons" on public.iqro_lessons for select to anon, authenticated using (is_published or public.is_iqro_admin());
create policy "admin manage iqro_lessons" on public.iqro_lessons for all to authenticated using (public.is_iqro_admin()) with check (public.is_iqro_admin());
create policy "public read published iqro_tests" on public.iqro_tests for select to anon, authenticated using (is_published or public.is_iqro_admin());
create policy "admin manage iqro_tests" on public.iqro_tests for all to authenticated using (public.is_iqro_admin()) with check (public.is_iqro_admin());
create policy "read question for published test" on public.iqro_questions for select to authenticated using (exists (select 1 from public.iqro_tests t where t.id = test_id and t.is_published) or public.is_iqro_admin());
create policy "admin manage iqro_questions" on public.iqro_questions for all to authenticated using (public.is_iqro_admin()) with check (public.is_iqro_admin());
create policy "attempt owner read" on public.iqro_test_attempts for select to authenticated using (user_id = (select auth.uid()) or public.is_iqro_admin());
create policy "attempt owner create" on public.iqro_test_attempts for insert to authenticated with check (user_id = (select auth.uid()));
create policy "admin manage attempts" on public.iqro_test_attempts for all to authenticated using (public.is_iqro_admin()) with check (public.is_iqro_admin());
create policy "subscription owner read" on public.iqro_subscriptions for select to authenticated using (user_id = (select auth.uid()) or public.is_iqro_admin());
create policy "admin manage iqro_subscriptions" on public.iqro_subscriptions for all to authenticated using (public.is_iqro_admin()) with check (public.is_iqro_admin());
create policy "active payment methods read" on public.iqro_payment_methods for select to authenticated using (is_active or public.is_iqro_admin());
create policy "admin manage payment methods" on public.iqro_payment_methods for all to authenticated using (public.is_iqro_admin()) with check (public.is_iqro_admin());
create policy "payment owner read" on public.iqro_payments for select to authenticated using (user_id = (select auth.uid()) or public.is_iqro_admin());
create policy "payment owner submit" on public.iqro_payments for insert to authenticated with check (user_id = (select auth.uid()));
create policy "admin manage iqro_payments" on public.iqro_payments for all to authenticated using (public.is_iqro_admin()) with check (public.is_iqro_admin());
-- Explicitly no browser policy on iqro_ai_providers or assignments; APIs use server-only service access.
create policy "usage owner read" on public.iqro_ai_usage_logs for select to authenticated using (user_id = (select auth.uid()) or public.is_iqro_admin());
create policy "admin manage usage" on public.iqro_ai_usage_logs for all to authenticated using (public.is_iqro_admin()) with check (public.is_iqro_admin());
create policy "essay owner read" on public.iqro_essay_submissions for select to authenticated using (user_id = (select auth.uid()) or public.is_iqro_admin());
create policy "essay owner create" on public.iqro_essay_submissions for insert to authenticated with check (user_id = (select auth.uid()));
create policy "admin manage essays" on public.iqro_essay_submissions for all to authenticated using (public.is_iqro_admin()) with check (public.is_iqro_admin());
create policy "admin read audit" on public.iqro_audit_logs for select to authenticated using (public.is_iqro_admin());
create policy "admin insert audit" on public.iqro_audit_logs for insert to authenticated with check (public.is_iqro_admin());

-- The API-key ciphertext table and assignment table are inaccessible via client roles.
revoke all on public.iqro_ai_providers from anon, authenticated;
revoke all on public.iqro_ai_service_assignments from anon, authenticated;
grant select, insert, update, delete on public.iqro_ai_providers to service_role;
grant select, insert, update, delete on public.iqro_ai_service_assignments to service_role;

grant select on public.iqro_profiles to authenticated;
revoke update on public.iqro_profiles from authenticated;
grant update (display_name, locale) on public.iqro_profiles to authenticated;
grant select on public.iqro_user_roles to authenticated;
grant select on public.iqro_subjects, public.iqro_courses, public.iqro_lessons, public.iqro_tests, public.iqro_payment_methods to anon, authenticated;
revoke all on public.iqro_questions from anon, authenticated;
grant select (id, test_id, prompt_uz, prompt_ru, options, explanation_uz, explanation_ru, sort_order) on public.iqro_questions to authenticated;
grant select on public.iqro_subscriptions, public.iqro_payments, public.iqro_test_attempts, public.iqro_essay_submissions, public.iqro_ai_usage_logs to authenticated;
