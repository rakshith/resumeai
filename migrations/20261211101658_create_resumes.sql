-- Resumes built from scratch. The whole resume is one JSON document (`data`),
-- rendered by any template (`template_id`), so new templates need no schema change.
create table public.resumes (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  title text not null default 'Untitled resume' check (char_length(title) between 1 and 120),
  template_id text not null default 'classic' check (char_length(template_id) between 1 and 64),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 262144),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index resumes_owner_updated_idx on public.resumes (owner_id, updated_at desc);

-- Keep updated_at current on every edit.
create function public.resumes_touch_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger resumes_touch_updated_at
before update on public.resumes
for each row execute function public.resumes_touch_updated_at();

-- Owner-only access.
alter table public.resumes enable row level security;

create policy "resumes_own_select" on public.resumes for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "resumes_own_insert" on public.resumes for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "resumes_own_update" on public.resumes for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "resumes_own_delete" on public.resumes for delete to authenticated
  using ((select auth.uid()) = owner_id);

grant select, insert, delete on public.resumes to authenticated;
grant update (title, template_id, data) on public.resumes to authenticated;
