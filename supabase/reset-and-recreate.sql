drop table if exists public.task_logs cascade;
drop table if exists public.tasks cascade;

create extension if not exists "pgcrypto";

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  tracking_type text not null check (tracking_type in ('daily', 'weekly', 'custom', 'x_days')),
  days_of_week integer[] null,
  custom_dates date[] null,
  start_date date null,
  end_date date null,
  x_days_interval integer null,
  created_at timestamptz not null default now()
);

create table public.task_logs (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  date date not null,
  status text not null check (status in ('done', 'not_done')),
  note text null,
  reason text null,
  created_at timestamptz not null default now(),
  constraint task_logs_task_id_date_key unique (task_id, date),
  constraint task_logs_reason_required check (
    (status = 'done' and reason is null)
    or (status = 'not_done' and reason is not null and length(trim(reason)) > 0)
  )
);

create index task_logs_task_id_idx on public.task_logs(task_id);
create index task_logs_date_idx on public.task_logs(date);

alter table public.tasks disable row level security;
alter table public.task_logs disable row level security;

grant usage on schema public to anon, authenticated;
grant all on table public.tasks to anon, authenticated;
grant all on table public.task_logs to anon, authenticated;

notify pgrst, 'reload schema';
