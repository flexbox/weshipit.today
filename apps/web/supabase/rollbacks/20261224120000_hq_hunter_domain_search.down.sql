-- Undoes 20261224120000_hq_hunter_domain_search.sql. Run it by hand (psql, or
-- the SQL editor of the weshipit-hq project), then delete the migration's row:
--   delete from supabase_migrations.schema_migrations where version = '20261224120000';
--
-- The history lines and the usage rows of decision-maker searches are
-- deleted first, or the old checks would refuse them. The contacts Hunter
-- found stay.

delete from public.business_activities
  where type in ('contacts_found', 'contacts_not_found');
delete from public.hunter_usage where endpoint = 'domain-search';

drop index if exists public.hunter_usage_business_endpoint_idx;

alter table public.hunter_usage
  drop constraint hunter_usage_endpoint_check,
  add constraint hunter_usage_endpoint_check
    check (endpoint in ('email-finder', 'email-verifier'));

alter table public.business_activities
  drop constraint business_activities_type_check,
  add constraint business_activities_type_check
    check (type in (
      'posting_detected', 'posting_expired', 'posting_revived',
      'email_found', 'email_not_found',
      'message_sent', 'replied', 'call_booked',
      'status_changed', 'snoozed', 'note'
    ));
