begin;
insert into public.lessons (id, subject, title) values
  ('ve-do-thi', 'Toán', 'Vẽ và khảo sát đồ thị'),
  ('hinh-khong-gian', 'Toán', 'Hình học không gian 3D'),
  ('vector', 'Toán', 'Vectơ và phép toán vectơ'),
  ('mach-dien-3d', 'Vật lý', 'Mạch điện 3D và định luật Ôm'),
  ('luc-tu-ban-tay', 'Vật lý', 'Lực từ và quy tắc bàn tay'),
  ('mat-phang-nghieng', 'Vật lý', 'Chuyển động trên mặt phẳng nghiêng'),
  ('con-lac-lo-xo', 'Vật lý', 'Dao động con lắc lò xo'),
  ('phan-ung-hoa-hoc', 'Hóa học', 'Thư viện phản ứng hóa học'),
  ('hoa-huu-co', 'Hóa học', 'Hóa học hữu cơ'),
  ('khai-niem-hoa-hoc', 'Hóa học', 'Khái niệm nền tảng Hóa học')
on conflict (id) do nothing;

create table public.study_preferences (
  user_id uuid primary key references auth.users on delete cascade,
  weekly_goal integer not null default 3 check (weekly_goal between 1 and 14),
  last_lesson_id text references public.lessons on delete set null,
  last_item_id text check (length(last_item_id) <= 80),
  last_viewed_at timestamptz,
  updated_at timestamptz not null default now()
);
create table public.study_lesson_views (
  user_id uuid references auth.users on delete cascade,
  lesson_id text references public.lessons on delete cascade,
  last_item_id text check (length(last_item_id) <= 80),
  last_viewed_at timestamptz not null,
  view_count bigint not null default 1,
  primary key (user_id, lesson_id)
);
create table public.study_activity_days (
  user_id uuid references auth.users on delete cascade,
  activity_date date not null,
  primary key (user_id, activity_date)
);

alter table public.study_preferences enable row level security;
alter table public.study_lesson_views enable row level security;
alter table public.study_activity_days enable row level security;
revoke all on public.study_preferences, public.study_lesson_views, public.study_activity_days from anon, authenticated;
grant select, insert, update on public.study_preferences, public.study_lesson_views to authenticated;
grant select, insert on public.study_activity_days to authenticated;
create policy own_preferences on public.study_preferences for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy own_views on public.study_lesson_views for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy read_own_days on public.study_activity_days for select to authenticated
  using ((select auth.uid()) = user_id);
create policy insert_own_days on public.study_activity_days for insert to authenticated
  with check ((select auth.uid()) = user_id);

create function public.record_study_view(p_lesson text, p_item text, p_viewed_at timestamptz)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  actor uuid := auth.uid();
  seen_at timestamptz := least(now(), greatest(now() - interval '1 hour', coalesce(p_viewed_at, now())));
begin
  if actor is null then raise exception 'Authentication required'; end if;
  insert into public.study_lesson_views as views (user_id, lesson_id, last_item_id, last_viewed_at)
  values (actor, p_lesson, p_item, seen_at)
  on conflict (user_id, lesson_id) do update
  set last_item_id = excluded.last_item_id, last_viewed_at = excluded.last_viewed_at,
      view_count = views.view_count + 1
  where excluded.last_viewed_at >= views.last_viewed_at;

  insert into public.study_preferences as preferences (user_id, last_lesson_id, last_item_id, last_viewed_at)
  values (actor, p_lesson, p_item, seen_at)
  on conflict (user_id) do update
  set last_lesson_id = excluded.last_lesson_id, last_item_id = excluded.last_item_id,
      last_viewed_at = excluded.last_viewed_at, updated_at = now()
  where preferences.last_viewed_at is null or excluded.last_viewed_at >= preferences.last_viewed_at;

  insert into public.study_activity_days (user_id, activity_date)
  values (actor, (now() at time zone 'Asia/Ho_Chi_Minh')::date)
  on conflict do nothing;
end;
$$;
revoke all on function public.record_study_view(text, text, timestamptz) from public, anon;
grant execute on function public.record_study_view(text, text, timestamptz) to authenticated;

create function public.record_completion_day() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.study_activity_days (user_id, activity_date)
  values (new.user_id, (new.completed_at at time zone 'Asia/Ho_Chi_Minh')::date)
  on conflict do nothing;
  return new;
end;
$$;
revoke all on function public.record_completion_day() from public, anon;
grant execute on function public.record_completion_day() to authenticated;
create trigger lesson_completion_day after insert on public.lesson_progress
for each row execute function public.record_completion_day();
commit;
