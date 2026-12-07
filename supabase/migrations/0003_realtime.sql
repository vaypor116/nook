-- ============================================================================
-- Nook MVP — 0003_realtime.sql
-- Enable Supabase Realtime Postgres Changes on collaborative tables
-- ============================================================================

do $$
declare
  tbl text;
  tables text[] := array['contributions', 'joint_posts', 'reactions', 'nook_members'];
begin
  foreach tbl in array tables loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    exception
      when duplicate_object then null;
    end;
  end loop;
end $$;
