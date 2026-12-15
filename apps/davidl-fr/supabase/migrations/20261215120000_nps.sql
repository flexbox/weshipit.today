-- NPS answers, migrated off the Airtable `nps` table and its embed forms.
-- One table for both forms: /feedback-workshop (source 'workshop') and /feedback (source 'client').
-- Answers are nullable so rows imported from Airtable stay valid,
-- the insert policy below makes them required for every new submission.
create table if not exists public.nps (
  id           uuid primary key default gen_random_uuid(),
  airtable_id  text unique,                                    -- Airtable record id (recXXXX), null for new rows
  source       text not null check (source in ('workshop', 'client')),
  full_name    text not null check (char_length(full_name) <= 200),
  job_title    text check (char_length(job_title) <= 200),
  company      text check (char_length(company) <= 200),
  score        smallint check (score between 0 and 10),        -- How likely are you to recommend…?
  liked_most   text check (char_length(liked_most) <= 5000),
  liked_least  text check (char_length(liked_least) <= 5000),
  expectations text check (char_length(expectations) <= 5000), -- Do you feel more confident with your expectations?
  improvement  text check (char_length(improvement) <= 5000),  -- What is one change that would improve your experience?
  created_at   timestamptz not null default now()
);

alter table public.nps enable row level security;

revoke all on table public.nps from anon;
revoke all on table public.nps from authenticated;

-- Visitors answer without an account, so the public forms insert as anon.
-- Insert only: nobody but the service role reads the answers back, created_at stays server side.
grant insert (
  source, full_name, job_title, company, score,
  liked_most, liked_least, expectations, improvement
) on table public.nps to anon, authenticated;

create policy "Visitors submit the NPS form"
  on public.nps for insert
  to anon, authenticated
  with check (
    char_length(trim(full_name)) > 0
    and score is not null
    and char_length(trim(liked_most)) > 0
    and char_length(trim(liked_least)) > 0
    and char_length(trim(expectations)) > 0
    and char_length(trim(improvement)) > 0
  );
