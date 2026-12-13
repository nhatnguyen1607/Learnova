begin;

create table public.forest_game_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision integer not null default 1 check (revision > 0),
  state jsonb not null check (
    jsonb_typeof(state) = 'object' and state -> 'schema' = '1'::jsonb and octet_length(state::text) <= 96000
  ),
  updated_at timestamptz not null default now()
);

alter table public.forest_game_saves enable row level security;
revoke all on public.forest_game_saves from anon, authenticated;
grant select, insert, update on public.forest_game_saves to authenticated;

create policy forest_read_own on public.forest_game_saves
  for select to authenticated using ((select auth.uid()) = user_id);
create policy forest_insert_own on public.forest_game_saves
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy forest_update_own on public.forest_game_saves
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

commit;
