-- Core tables for interviews, their whiteboards and their reports.
--
-- The backend writes with the service role (which bypasses RLS). Signed-in
-- browsers only ever get read access to their own rows, so the public anon
-- key can't read or change anyone's data through the Supabase Data API.
--
-- Written to be safe on a database created from the old README SQL:
-- every statement is "if not exists" / "or replace".

create table if not exists public.interviews (
  id                 uuid primary key default gen_random_uuid(),
  interview_id       text unique not null,
  user_id            uuid references auth.users(id) on delete cascade,
  title              text,
  difficulty         text,
  problem_difficulty text,
  status             text,
  overall_score      numeric,
  started_at         timestamptz default now(),
  completed_at       timestamptz
);

create table if not exists public.reports (
  id               uuid primary key default gen_random_uuid(),
  interview_id     uuid references public.interviews(id) on delete cascade,
  summary          text,
  strengths        jsonb,
  weaknesses       jsonb,
  recommendations  jsonb,
  stage_breakdown  jsonb,
  transcript       jsonb,
  report           jsonb,
  created_at       timestamptz default now()
);

create table if not exists public.graphs (
  id           uuid primary key default gen_random_uuid(),
  interview_id uuid references public.interviews(id) on delete cascade,
  graph        jsonb,
  analysis     jsonb,
  created_at   timestamptz default now()
);

-- History lists a user's interviews newest first.
create index if not exists interviews_user_started_idx
  on public.interviews (user_id, started_at desc);

-- One report and one whiteboard per interview. Lets completion upsert
-- them, and makes a duplicate report impossible at the database level.
create unique index if not exists reports_interview_id_key
  on public.reports (interview_id);
create unique index if not exists graphs_interview_id_key
  on public.graphs (interview_id);

-- Row Level Security: owners can read their own rows; nobody but the
-- backend's service role can write.
alter table public.interviews enable row level security;
alter table public.reports enable row level security;
alter table public.graphs enable row level security;

revoke all on table public.interviews, public.reports, public.graphs from public, anon, authenticated;
grant select on table public.interviews, public.reports, public.graphs to authenticated;
grant all on table public.interviews, public.reports, public.graphs to service_role;

drop policy if exists "Read own interviews" on public.interviews;
create policy "Read own interviews"
  on public.interviews for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Read own reports" on public.reports;
create policy "Read own reports"
  on public.reports for select to authenticated
  using (exists (
    select 1 from public.interviews i
    where i.id = reports.interview_id and i.user_id = (select auth.uid())
  ));

drop policy if exists "Read own graphs" on public.graphs;
create policy "Read own graphs"
  on public.graphs for select to authenticated
  using (exists (
    select 1 from public.interviews i
    where i.id = graphs.interview_id and i.user_id = (select auth.uid())
  ));
