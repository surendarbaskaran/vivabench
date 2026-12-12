-- VivaBench Production Schema for Supabase Postgres
-- Run this entire script in Supabase Dashboard -> SQL Editor -> New Query (safe to re-run!)

create extension if not exists "pgcrypto";

-- 1. User Profiles & Credit Ledger
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  plan_type text not null default 'free' check (plan_type in ('free', 'exam-pass', 'pro-monthly')),
  credits_remaining integer not null default 2 check (credits_remaining >= 0),
  billing_customer_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Completed Oral Exam Attempts (B2C Practice)
create table if not exists public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  exam_slug text not null,
  exam_title text not null,
  scenario_title text not null,
  mode text not null default 'diagnostic' check (mode in ('diagnostic', 'full')),
  duration_seconds integer not null default 0,
  overall_score numeric not null,
  max_score numeric not null,
  percentage integer not null,
  verdict text not null,
  transcript_json jsonb not null default '[]'::jsonb,
  evaluation_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_exam_attempts_user_created
  on public.exam_attempts (user_id, created_at desc);

-- 3. Saved Uploaded Documents (Thesis PDFs, Word Docs, Research Papers, CVs)
create table if not exists public.saved_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  exam_slug text not null,
  file_name text not null,
  extracted_text text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_saved_documents_user
  on public.saved_documents (user_id, created_at desc);

-- 4. Payment Webhook Events (Razorpay / Dodo Payments / Paddle / LemonSqueezy)
create table if not exists public.billing_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  event_id text not null unique,
  user_id uuid references public.profiles (id) on delete set null,
  plan_type text,
  credits_added integer default 0,
  amount_cents integer default 0,
  status text not null default 'processed',
  payload_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 5. Custom 1-to-N Plain Persona Panels & Shareable Evaluations (B2B + B2C)
create table if not exists public.custom_panels (
  id text primary key,
  creator_user_id uuid references public.profiles (id) on delete set null,
  creator_email text,
  organization_name text,
  title text not null,
  topic_brief text not null,
  language text not null default 'English',
  speech_locale text not null default 'en-US',
  duration_minutes integer not null default 10,
  panel_mode text not null default 'practice' check (panel_mode in ('practice', 'evaluation')),
  voice_only_lock boolean not null default false,
  hide_score_from_candidate boolean not null default false,
  document_context text,
  panelists_json jsonb not null default '[]'::jsonb,
  rubric_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_custom_panels_creator
  on public.custom_panels (creator_user_id, created_at desc);

-- 6. Candidate Submissions for Shareable Evaluation Links (/assess/[id])
create table if not exists public.assessment_submissions (
  id uuid primary key default gen_random_uuid(),
  panel_id text not null references public.custom_panels (id) on delete cascade,
  candidate_name text not null,
  candidate_email text not null,
  consent_accepted boolean not null default true,
  duration_seconds integer not null default 0,
  tab_switch_count integer not null default 0,
  overall_score numeric not null default 0,
  max_score numeric not null default 100,
  percentage integer not null default 0,
  verdict text not null default 'Borderline',
  decision text not null default 'pending' check (decision in ('pending', 'shortlisted', 'rejected')),
  executive_summary text,
  transcript_json jsonb not null default '[]'::jsonb,
  evaluation_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_assessment_submissions_panel
  on public.assessment_submissions (panel_id, created_at desc);

-- 7. First-Party User Behaviour & Funnel Analytics
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  user_id uuid references public.profiles (id) on delete set null,
  event_name text not null,
  page_path text,
  exam_slug text,
  device_type text,
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_events_name_created
  on public.analytics_events (event_name, created_at desc);

-- Automatic profile creation when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, plan_type, credits_remaining)
  values (new.id, coalesce(new.email, ''), 'free', 2)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Row-Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.saved_documents enable row level security;
alter table public.billing_events enable row level security;
alter table public.custom_panels enable row level security;
alter table public.assessment_submissions enable row level security;
alter table public.analytics_events enable row level security;

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users read own attempts" on public.exam_attempts;
create policy "Users read own attempts"
  on public.exam_attempts for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert own attempts" on public.exam_attempts;
create policy "Users insert own attempts"
  on public.exam_attempts for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own documents" on public.saved_documents;
create policy "Users manage own documents"
  on public.saved_documents for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Anyone can read shared panels" on public.custom_panels;
create policy "Anyone can read shared panels"
  on public.custom_panels for select
  using (true);

drop policy if exists "Creators manage own panels" on public.custom_panels;
create policy "Creators manage own panels"
  on public.custom_panels for all
  using (auth.uid() = creator_user_id)
  with check (auth.uid() = creator_user_id);

drop policy if exists "Creators view panel submissions" on public.assessment_submissions;
create policy "Creators view panel submissions"
  on public.assessment_submissions for select
  using (
    exists (
      select 1 from public.custom_panels cp
      where cp.id = panel_id and cp.creator_user_id = auth.uid()
    )
  );
