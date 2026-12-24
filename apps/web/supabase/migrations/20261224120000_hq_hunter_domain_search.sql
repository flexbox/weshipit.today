-- HQ: Hunter finds a business's decision-makers (Domain Search filtered by
-- job title), from the business page or the Monday task. Each search is
-- recorded in hunter_usage, also when it found nobody, so a business is
-- searched at most once every 90 days; and it leaves a line in the history.
-- To undo: supabase/rollbacks/20261224120000_hq_hunter_domain_search.down.sql.

alter table public.hunter_usage
  drop constraint hunter_usage_endpoint_check,
  add constraint hunter_usage_endpoint_check
    check (endpoint in ('email-finder', 'email-verifier', 'domain-search'));

create index hunter_usage_business_endpoint_idx
  on public.hunter_usage (business_id, endpoint, created_at desc);

alter table public.business_activities
  drop constraint business_activities_type_check,
  add constraint business_activities_type_check
    check (type in (
      'posting_detected', 'posting_expired', 'posting_revived',
      'email_found', 'email_not_found',
      'contacts_found', 'contacts_not_found',
      'message_sent', 'replied', 'call_booked',
      'status_changed', 'snoozed', 'note'
    ));
