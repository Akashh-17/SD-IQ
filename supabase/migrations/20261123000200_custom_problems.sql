-- AI-generated practice problems, private to the user who created them.
-- Only the backend's service role writes validated packs; browsers can read
-- their own brief metadata but never the rubric or reference architecture.

create table if not exists public.custom_problems (
  id         text primary key check (id ~ '^custom_[0-9a-f]{32}$'),
  user_id    uuid not null references auth.users(id) on delete cascade,
  topic      text not null check (char_length(trim(topic)) between 3 and 120),
  slug       text not null,
  knowledge  jsonb not null check (jsonb_typeof(knowledge) = 'object'),
  created_at timestamptz not null default now(),
  unique (user_id, slug)
);

create index if not exists custom_problems_user_created_idx
  on public.custom_problems (user_id, created_at desc);

alter table public.custom_problems enable row level security;
revoke all on table public.custom_problems from public, anon, authenticated;
grant select (id, user_id, topic, slug, created_at)
  on table public.custom_problems to authenticated;
grant all on table public.custom_problems to service_role;

drop policy if exists "Read own custom problems" on public.custom_problems;
create policy "Read own custom problems"
  on public.custom_problems for select to authenticated
  using ((select auth.uid()) = user_id);
