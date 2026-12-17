-- HQ: when the Monday task was last started from HQ ("Lancer la veille"), so
-- a second click, or a second tab, can't start the same run twice. HQ takes
-- the launch with one UPDATE that only passes when the last one is old.
-- To undo: supabase/rollbacks/20261217120000_hq_monday_task_launch.down.sql.

alter table public.business_task_heartbeat
  add column launched_at timestamptz not null default '-infinity';
