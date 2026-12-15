-- Undoes migrations/20261214120000_hq_businesses.sql. Run it by hand:
--   psql "$DATABASE_URL" -f supabase/rollbacks/20261214120000_hq_businesses.down.sql
-- then delete the migration's row:
--   delete from supabase_migrations.schema_migrations where version = '20261214120000';
--
-- It drops the businesses data for good. `leads`, `lead_magnets` and the
-- other HQ tables are not touched.

drop table if exists public.business_task_heartbeat;
drop table if exists public.hunter_usage;
drop table if exists public.business_activities;
drop table if exists public.business_actions;
drop table if exists public.business_contacts;
drop table if exists public.business_job_postings;
drop table if exists public.businesses;
