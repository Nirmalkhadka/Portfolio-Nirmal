-- Portfolio schema for Supabase (Postgres).
-- Run in the Supabase SQL editor, then run seed.sql.
-- Safe to re-run: objects are created only if missing.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- projects: edited in the Supabase table editor, read by the site
-- ---------------------------------------------------------------------------
create table if not exists public.projects (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title        text not null check (char_length(title) between 1 and 120),
  summary      text not null check (char_length(summary) between 1 and 400),
  stack        text[] not null default '{}',
  category     text not null default 'product' check (category in ('product', 'quality')),
  year         int  not null check (year between 2015 and 2100),
  role         text,
  repo_url     text check (repo_url is null or repo_url ~ '^https://'),
  live_url     text check (live_url is null or live_url ~ '^https://'),
  featured     boolean not null default false,
  sort_order   int not null default 100,
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists projects_published_order_idx
  on public.projects (is_published, sort_order);

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- skills
-- ---------------------------------------------------------------------------
create table if not exists public.skills (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 1 and 60),
  group_name   text not null check (char_length(group_name) between 1 and 60),
  sort_order   int not null default 100,
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  unique (group_name, name)
);

create index if not exists skills_published_order_idx
  on public.skills (is_published, sort_order);

-- ---------------------------------------------------------------------------
-- contact_submissions: written only by the server (secret key)
-- ---------------------------------------------------------------------------
create table if not exists public.contact_submissions (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 1 and 120),
  email        text not null check (char_length(email) between 3 and 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  company      text check (company is null or char_length(company) <= 160),
  opportunity  text not null default 'full_time'
               check (opportunity in ('full_time', 'contract', 'freelance', 'internship', 'other')),
  message      text not null check (char_length(message) between 10 and 5000),
  source_path  text,
  ip_hash      text,
  user_agent   text,
  status       text not null default 'new' check (status in ('new', 'read', 'replied', 'archived')),
  created_at   timestamptz not null default now()
);

create index if not exists contact_submissions_created_idx
  on public.contact_submissions (created_at desc);
create index if not exists contact_submissions_ip_created_idx
  on public.contact_submissions (ip_hash, created_at desc);

-- ---------------------------------------------------------------------------
-- analytics_events: page views and clicks, written only by the server
-- ---------------------------------------------------------------------------
create table if not exists public.analytics_events (
  id          bigint generated always as identity primary key,
  event_type  text not null
              check (event_type in ('page_view', 'project_click', 'cv_download', 'contact_click', 'outbound_click')),
  target      text check (target is null or char_length(target) <= 200),
  path        text check (path is null or char_length(path) <= 300),
  referrer    text check (referrer is null or char_length(referrer) <= 500),
  session_id  text check (session_id is null or char_length(session_id) <= 64),
  country     text check (country is null or char_length(country) <= 8),
  device      text check (device is null or device in ('mobile', 'desktop')),
  created_at  timestamptz not null default now()
);

create index if not exists analytics_events_type_created_idx
  on public.analytics_events (event_type, created_at desc);
create index if not exists analytics_events_target_idx
  on public.analytics_events (target) where event_type = 'project_click';

-- Reporting views. security_invoker makes them obey the caller's RLS, so the
-- public key can't read analytics through them.
create or replace view public.project_click_counts
with (security_invoker = true) as
  select target as project_slug,
         count(*)                                                    as clicks,
         count(*) filter (where created_at > now() - interval '30 days') as clicks_30d,
         max(created_at)                                             as last_click_at
  from public.analytics_events
  where event_type = 'project_click'
  group by target
  order by clicks desc;

create or replace view public.daily_page_views
with (security_invoker = true) as
  select date_trunc('day', created_at)::date as day,
         count(*)                             as views,
         count(distinct session_id)           as sessions
  from public.analytics_events
  where event_type = 'page_view'
  group by 1
  order by 1 desc;

create or replace view public.recruiter_signals
with (security_invoker = true) as
  select event_type, count(*) as total,
         count(*) filter (where created_at > now() - interval '7 days') as last_7d
  from public.analytics_events
  where event_type in ('cv_download', 'contact_click')
  group by event_type;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.projects            enable row level security;
alter table public.skills              enable row level security;
alter table public.contact_submissions enable row level security;
alter table public.analytics_events    enable row level security;

drop policy if exists "Published projects are public" on public.projects;
create policy "Published projects are public"
  on public.projects for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists "Published skills are public" on public.skills;
create policy "Published skills are public"
  on public.skills for select
  to anon, authenticated
  using (is_published = true);

-- contact_submissions and analytics_events: no policies on purpose.
-- With RLS on and no policy, anon/authenticated can't read or write them.
-- The Next.js server writes with the secret (service_role) key, which bypasses RLS.

revoke all on public.contact_submissions from anon, authenticated;
revoke all on public.analytics_events    from anon, authenticated;
revoke all on public.project_click_counts, public.daily_page_views, public.recruiter_signals
  from anon, authenticated;
