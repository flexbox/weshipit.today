-- HQ: one sign-in email a minute at most. /api/hq/login sends the link through
-- Shipmail, outside Supabase's mailer limit, and each new link voids the
-- previous one. Without this, anyone who knows the owner's address could flood
-- that inbox and keep the owner from signing in.

create table public.login_cooldown (
  id boolean primary key default true check (id),
  last_sent_at timestamptz not null default '-infinity'
);

insert into public.login_cooldown default values;

-- Same as the other HQ tables: RLS on, no policies, only the secret key reads.
alter table public.login_cooldown enable row level security;

-- Atomic claim: true (and the clock restarts) when the last link is older
-- than the cooldown, false otherwise. Two requests at once can't both win.
create function public.claim_login_slot(cooldown_seconds integer default 60)
returns boolean
language sql
security definer
set search_path = ''
as $$
  with claimed as (
    update public.login_cooldown
    set last_sent_at = now()
    where id
      and last_sent_at < now() - make_interval(secs => cooldown_seconds)
    returning 1
  )
  select exists (select 1 from claimed);
$$;

revoke execute on function public.claim_login_slot(integer) from public, anon, authenticated;
grant execute on function public.claim_login_slot(integer) to service_role;
