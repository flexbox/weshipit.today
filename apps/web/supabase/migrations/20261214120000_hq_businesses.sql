-- HQ: businesses prospected from the Monday watch, their job postings, the
-- people to contact and what to do next for each.
-- See docs/hq/businesses-spec-fonctionnelle.html.
--
-- Nothing here touches `leads` (newsletter signups) or `lead_magnets`.
-- To undo: supabase/rollbacks/20261214120000_hq_businesses.down.sql.
--
-- Same as the other HQ tables: row level security is on with no policies, so
-- only the secret key reads and writes.

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  -- Identity and dedup key: the registrable domain, lowercase, no scheme.
  domain text unique not null
    check (domain ~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$'),
  name text not null,
  headcount integer check (headcount > 0),
  city text,
  remote_friendly boolean,
  -- A React Native app in production, with the page that proves it.
  rn_confirmed boolean not null default false,
  rn_evidence_url text,
  last_funding_amount_eur bigint check (last_funding_amount_eur > 0),
  last_funding_date date,
  last_funding_source_url text,
  status text not null default 'prospect'
    check (status in ('prospect', 'contacted', 'in_discussion', 'customer', 'no_reply', 'disqualified')),
  disqualified_reason text,
  -- When the first message of the current round was marked done. The two
  -- follow-ups are due 7 and 21 days after it. Null again when a business
  -- without a reply comes back on a new signal.
  contacted_at timestamptz,
  -- Free note and optional reminder for a business in discussion.
  note text,
  remind_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (not rn_confirmed or rn_evidence_url is not null),
  check (status <> 'disqualified' or disqualified_reason is not null)
);

create index businesses_status_idx on public.businesses (status);

create table public.business_job_postings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  url text unique not null,
  title text not null,
  source text not null check (source in ('wttj', 'reactnative-jobs', 'linkedin', 'other')),
  -- unverifiable: the daily check can't read the page (LinkedIn, a site
  -- that blocks it). Only the Monday task can vouch for it, through
  -- last_seen_at.
  status text not null default 'live' check (status in ('live', 'expired', 'unverifiable')),
  expired_reason text
    check (expired_reason in ('not_found', 'valid_through', 'filled', 'redirected', 'unreachable')),
  valid_through timestamptz,
  -- Consecutive network or server errors; two in a row expire the posting.
  check_failures integer not null default 0,
  first_seen_at timestamptz not null default now(),
  -- Last time the Monday task saw it live.
  last_seen_at timestamptz not null default now(),
  -- Last run of the daily check on it.
  last_checked_at timestamptz
);

create index business_job_postings_business_idx on public.business_job_postings (business_id);
create index business_job_postings_status_idx on public.business_job_postings (status, last_checked_at);

create table public.business_contacts (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  first_name text not null,
  last_name text not null,
  title text,
  is_primary boolean not null default false,
  email citext,
  email_status text not null default 'none'
    check (email_status in ('verified', 'found_unverified', 'not_found', 'none')),
  hunter_score integer check (hunter_score between 0 and 100),
  -- Last Hunter lookup, whatever it returned: no new lookup for 90 days
  -- after a not_found.
  hunter_checked_at timestamptz,
  -- A profile URL found by a public web search or typed in. Never scraped.
  linkedin_url text,
  -- GDPR: where the name and title were found, and when.
  source text not null check (source in ('web', 'hunter', 'manual')),
  source_url text not null,
  source_fetched_at timestamptz not null default now(),
  -- The person asked not to be contacted: no action, no Hunter lookup.
  opted_out boolean not null default false,
  created_at timestamptz not null default now(),
  check ((email is null) = (email_status in ('not_found', 'none')))
);

create unique index business_contacts_name_idx
  on public.business_contacts (business_id, lower(first_name), lower(last_name));
create unique index business_contacts_linkedin_idx
  on public.business_contacts (linkedin_url) where linkedin_url is not null;
-- One primary contact per business.
create unique index business_contacts_primary_idx
  on public.business_contacts (business_id) where is_primary;

create table public.business_actions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  contact_id uuid references public.business_contacts on delete set null,
  kind text not null check (kind in ('first_message', 'follow_up_1', 'follow_up_2', 'reminder')),
  channel text check (channel in ('email', 'linkedin')),
  -- One sentence: why now.
  signal text,
  draft_subject text,
  draft_body text,
  due_at timestamptz not null default now(),
  snoozed_until timestamptz,
  done_at timestamptz,
  -- Closed without being done: the business replied, was disqualified…
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((kind = 'reminder') = (channel is null))
);

-- One open action per business.
create unique index business_actions_open_idx
  on public.business_actions (business_id)
  where done_at is null and cancelled_at is null;
create index business_actions_business_idx on public.business_actions (business_id);

create table public.business_activities (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses on delete cascade,
  type text not null
    check (type in (
      'posting_detected', 'posting_expired', 'posting_revived',
      'email_found', 'email_not_found',
      'message_sent', 'replied', 'call_booked',
      'status_changed', 'snoozed', 'note'
    )),
  -- Who did it: the owner in the UI, the Monday task, or HQ itself.
  actor text not null check (actor in ('owner', 'task', 'system')),
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index business_activities_business_idx
  on public.business_activities (business_id, created_at desc);
create index business_activities_type_idx
  on public.business_activities (type, created_at);

-- One row per Hunter call, to follow the monthly credit budget when the
-- Account endpoint can't be read.
create table public.hunter_usage (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null check (endpoint in ('email-finder', 'email-verifier')),
  business_id uuid references public.businesses on delete set null,
  credits numeric(4, 1) not null check (credits >= 0),
  created_at timestamptz not null default now()
);

create index hunter_usage_created_at_idx on public.hunter_usage (created_at);

-- Last time the Monday task called HQ, so the Monday reminder can say when
-- the watch didn't run. A single row, like login_cooldown.
create table public.business_task_heartbeat (
  id boolean primary key default true check (id),
  last_call_at timestamptz not null default '-infinity'
);

insert into public.business_task_heartbeat default values;

alter table public.businesses enable row level security;
alter table public.business_job_postings enable row level security;
alter table public.business_contacts enable row level security;
alter table public.business_actions enable row level security;
alter table public.business_activities enable row level security;
alter table public.hunter_usage enable row level security;
alter table public.business_task_heartbeat enable row level security;
