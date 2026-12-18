-- Undoes 20261217130000_hq_monday_task_launch_link.sql.
-- Run it by hand (psql, or the SQL editor of the weshipit-hq project),
-- then delete the migration's row:
--   delete from supabase_migrations.schema_migrations where version = '20261217130000';
--
-- Only the link to the last run started from HQ is lost.

alter table public.business_task_heartbeat
  drop column if exists launch_session_url;
