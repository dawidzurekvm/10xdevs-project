-- migration: disable row level security policies for flashcards and analytics_events for development purposes
-- purpose: drop any existing policies and disable RLS on the affected tables for development purposes

do $$
declare
  r record;
begin
  for r in
    select policyname, tablename
    from pg_policies
    where schemaname = 'public'
      and tablename in ('flashcards', 'analytics_events')
  loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end;
$$;

alter table if exists public.flashcards disable row level security;
alter table if exists public.analytics_events disable row level security;

