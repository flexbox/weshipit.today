-- HQ: audience numbers for /hq/metrics, one row per channel per refresh.
-- Rows come from the "Rafraîchir" button (source 'fetch') or are typed in by
-- hand (source 'manual'). The page shows the latest row per channel; the
-- history is there for a growth chart later.

create table public.audience_snapshots (
  id uuid primary key default gen_random_uuid(),
  channel text not null
    check (channel in ('newsletter', 'leads', 'youtube', 'bluesky', 'x', 'linkedin')),
  value integer not null check (value >= 0),
  -- false when the platform only shows a rounded number (1.13K, 20K).
  exact boolean not null default true,
  source text not null check (source in ('fetch', 'manual')),
  taken_at timestamptz not null default now()
);

create index audience_snapshots_channel_taken_at_idx
  on public.audience_snapshots (channel, taken_at desc);

-- Same as the other HQ tables: RLS on, no policies, only the secret key reads.
alter table public.audience_snapshots enable row level security;
