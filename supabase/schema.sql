-- VivaBench Production Schema for Supabase Postgres
-- Run this entire script once in Supabase Dashboard -> SQL Editor -> New Query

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

-- 2. Completed Oral Exam Attempts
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

-- 3. Saved Uploaded Documents (Thesis PDFs, Research Papers, CVs)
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

-- 4. Payment Webhook Events (LemonSqueezy / Paddle / Stripe idempotency)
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

-- Profiles: users can read their own profile (mutations happen via trusted server routes)
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile"
  on public.profiles for select
  using (auth.uid() = id);

-- Exam Attempts: users can read and insert their own attempts
drop policy if exists "Users read own attempts" on public.exam_attempts;
create policy "Users read own attempts"
  on public.exam_attempts for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert own attempts" on public.exam_attempts;
create policy "Users insert own attempts"
  on public.exam_attempts for insert
  with check (auth.uid() = user_id);

-- Saved Documents: users manage their own uploaded documents
drop policy if exists "Users manage own documents" on public.saved_documents;
create policy "Users manage own documents"
  on public.saved_documents for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
