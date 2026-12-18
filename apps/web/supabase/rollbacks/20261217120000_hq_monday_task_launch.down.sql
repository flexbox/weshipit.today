-- Undoes migrations/20261217120000_hq_monday_task_launch.sql. Run it by hand:
--   psql "$DATABASE_URL" -f supabase/rollbacks/20261217120000_hq_monday_task_launch.down.sql
-- then delete the migration's row:
--   delete from supabase_migrations.schema_migrations where version = '20261217120000';
--
-- Only the date of the last launch from HQ is lost.

alter table public.business_task_heartbeat drop column if exists launched_at;
