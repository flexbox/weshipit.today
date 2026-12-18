-- HQ: the page, on claude.ai, of the run started with "Lancer la veille", so
-- the Businesses screen can link to it for as long as the launch is held.
-- Kept here and not in HQ's own address, which the analytics record.
-- To undo: supabase/rollbacks/20261217130000_hq_monday_task_launch_link.down.sql.

alter table public.business_task_heartbeat
  add column launch_session_url text;
