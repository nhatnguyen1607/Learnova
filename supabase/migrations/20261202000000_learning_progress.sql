create table public.lessons (
  id text primary key,
  subject text not null,
  title text not null
);

insert into public.lessons (id, subject, title) values
  ('dao-ham', 'Toán', 'Đạo hàm'),
  ('nem-xien', 'Vật lý', 'Ném xiên');

alter table public.lessons enable row level security;
grant select on public.lessons to anon, authenticated;
create policy "Published lessons are readable" on public.lessons
  for select to anon, authenticated using (true);

create table public.lesson_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_id text not null references public.lessons (id),
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

alter table public.lesson_progress enable row level security;
revoke all on public.lesson_progress from anon, authenticated;
grant select on public.lesson_progress to authenticated;
grant insert (user_id, lesson_id) on public.lesson_progress to authenticated;

create policy "Students can read their own progress" on public.lesson_progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Students can insert their own progress" on public.lesson_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
