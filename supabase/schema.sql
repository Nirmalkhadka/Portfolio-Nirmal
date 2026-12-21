-- Portfolio schema for Supabase (Postgres).
-- Run in the Supabase SQL editor, then run seed.sql.
-- Requires Supabase (uses the auth schema and the anon/authenticated roles).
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
-- contact_submissions: inserted by the site, read only by admins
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
-- analytics_events: page views and clicks, read only by admins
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
-- Admins: Supabase Auth users listed here can read the inbox and analytics
-- ---------------------------------------------------------------------------
create schema if not exists private;

create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
$$;

grant usage on schema private to anon, authenticated;
grant execute on function private.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Contact form rate limit, enforced in the database: 3 messages per
-- hashed IP per 10 minutes. Also pins status/created_at so anonymous inserts
-- can't forge them.
-- ---------------------------------------------------------------------------
create or replace function private.contact_submission_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.ip_hash is not null and (
    select count(*) from public.contact_submissions
    where ip_hash = new.ip_hash and created_at > now() - interval '10 minutes'
  ) >= 3 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  new.status := 'new';
  new.created_at := now();
  return new;
end;
$$;

drop trigger if exists contact_submissions_guard on public.contact_submissions;
create trigger contact_submissions_guard
  before insert on public.contact_submissions
  for each row execute function private.contact_submission_guard();

create or replace function private.analytics_event_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.created_at := now();
  return new;
end;
$$;

drop trigger if exists analytics_events_guard on public.analytics_events;
create trigger analytics_events_guard
  before insert on public.analytics_events
  for each row execute function private.analytics_event_guard();

-- ---------------------------------------------------------------------------
-- Row Level Security
--
-- The website server uses only the publishable (anon) key:
--   anon  -> read published projects/skills, insert contact + analytics rows
--   admin -> (signed-in user listed in admin_users) read/update everything
-- ---------------------------------------------------------------------------
alter table public.projects            enable row level security;
alter table public.skills              enable row level security;
alter table public.contact_submissions enable row level security;
alter table public.analytics_events    enable row level security;
alter table public.admin_users         enable row level security;

-- projects
drop policy if exists "Published projects are public" on public.projects;
create policy "Published projects are public"
  on public.projects for select to anon, authenticated
  using (is_published = true or (select private.is_admin()));

drop policy if exists "Admins manage projects" on public.projects;
create policy "Admins manage projects"
  on public.projects for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- skills
drop policy if exists "Published skills are public" on public.skills;
create policy "Published skills are public"
  on public.skills for select to anon, authenticated
  using (is_published = true or (select private.is_admin()));

drop policy if exists "Admins manage skills" on public.skills;
create policy "Admins manage skills"
  on public.skills for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- contact_submissions: anyone may insert a new message, only admins read/update
drop policy if exists "Anyone can send a message" on public.contact_submissions;
create policy "Anyone can send a message"
  on public.contact_submissions for insert to anon, authenticated
  with check (status = 'new');

drop policy if exists "Admins read messages" on public.contact_submissions;
create policy "Admins read messages"
  on public.contact_submissions for select to authenticated
  using ((select private.is_admin()));

drop policy if exists "Admins update messages" on public.contact_submissions;
create policy "Admins update messages"
  on public.contact_submissions for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

drop policy if exists "Admins delete messages" on public.contact_submissions;
create policy "Admins delete messages"
  on public.contact_submissions for delete to authenticated
  using ((select private.is_admin()));

-- analytics_events: anyone may insert, only admins read
drop policy if exists "Anyone can record an event" on public.analytics_events;
create policy "Anyone can record an event"
  on public.analytics_events for insert to anon, authenticated
  with check (true);

drop policy if exists "Admins read events" on public.analytics_events;
create policy "Admins read events"
  on public.analytics_events for select to authenticated
  using ((select private.is_admin()));

-- admin_users: a signed-in user can see whether they are an admin
drop policy if exists "Users see their own admin row" on public.admin_users;
create policy "Users see their own admin row"
  on public.admin_users for select to authenticated
  using (user_id = (select auth.uid()));

-- Table privileges: narrow anon to exactly what the site needs.
revoke all on public.contact_submissions from anon;
revoke all on public.analytics_events    from anon;
grant insert (name, email, company, opportunity, message, source_path, ip_hash, user_agent)
  on public.contact_submissions to anon;
grant insert (event_type, target, path, referrer, session_id, country, device)
  on public.analytics_events to anon;

revoke all on public.project_click_counts, public.daily_page_views, public.recruiter_signals from anon;
grant select on public.project_click_counts, public.daily_page_views, public.recruiter_signals to authenticated;
revoke all on public.admin_users from anon;
