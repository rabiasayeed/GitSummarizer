-- GitSummarizer Supabase PostgreSQL schema / migration.
-- Safe to run more than once. Run in Supabase SQL Editor.

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  created_at timestamptz not null default now()
);

-- Preserve compatibility with the earlier table created during setup.
create table if not exists public.repository_summaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  repo_url text not null,
  repo_name text,
  owner text,
  repo text,
  commit_sha text,
  repository jsonb,
  diffs jsonb not null default '[]'::jsonb,
  summary text,
  summary_data jsonb,
  features jsonb not null default '[]'::jsonb,
  prerequisites jsonb not null default '[]'::jsonb,
  release_notes jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.repository_summaries add column if not exists repo_name text;
alter table public.repository_summaries add column if not exists owner text;
alter table public.repository_summaries add column if not exists repo text;
alter table public.repository_summaries add column if not exists commit_sha text;
alter table public.repository_summaries add column if not exists repository jsonb;
alter table public.repository_summaries add column if not exists diffs jsonb not null default '[]'::jsonb;
alter table public.repository_summaries add column if not exists summary_data jsonb;
alter table public.repository_summaries add column if not exists features jsonb not null default '[]'::jsonb;
alter table public.repository_summaries add column if not exists prerequisites jsonb not null default '[]'::jsonb;
alter table public.repository_summaries add column if not exists release_notes jsonb not null default '[]'::jsonb;

-- Add the profile foreign key when the existing table does not already have it.
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.repository_summaries'::regclass
      and conname = 'repository_summaries_user_id_fkey'
  ) then
    alter table public.repository_summaries
      add constraint repository_summaries_user_id_fkey
      foreign key (user_id) references public.users(id) on delete cascade;
  end if;
end $$;

-- If summary was originally TEXT, keep it untouched and store the structured AI
-- response in summary_data. This avoids a destructive type conversion.
create index if not exists repository_summaries_user_id_idx on public.repository_summaries(user_id);
create index if not exists repository_summaries_created_at_idx on public.repository_summaries(created_at desc);

alter table public.users enable row level security;
alter table public.repository_summaries enable row level security;

-- The application accesses data through its backend secret key. That key must
-- never be exposed to the browser. No public table policies are needed.
