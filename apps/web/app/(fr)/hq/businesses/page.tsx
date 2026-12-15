import { LinkButton } from '@weshipit/ui/button/link-button';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { BetBanner } from '../../../../components/hq/businesses/bet-banner';
import { BusinessCard } from '../../../../components/hq/businesses/business-card';
import { Banner, Banners } from '../../../../components/hq/businesses/format';
import { HqShell } from '../../../../components/hq/hq-shell';
import { betCounters } from '../../../../utils/hq/businesses/bet';
import { taskSilence } from '../../../../utils/hq/businesses/reminder';
import {
  getHunterBudget,
  loadBundles,
  taskLastCallAt,
} from '../../../../utils/hq/businesses/repository';
import {
  type BusinessView,
  weekView,
} from '../../../../utils/hq/businesses/week';
import { hqMetadata } from '../../../../utils/hq/metadata';
import { requireOwner } from '../../../../utils/hq/owner';
import { getHqAdmin } from '../../../../utils/hq/supabase';

// Private, per request: never prerendered or cached.
export const dynamic = 'force-dynamic';

export const metadata = hqMetadata('Businesses');

const RETURN_TO = '/hq/businesses';

function Section({
  children,
  count,
  title,
}: {
  title: string;
  count: number;
  children: ReactNode;
}) {
  if (count === 0) return null;
  return (
    <section className="mb-12">
      <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
        {title}{' '}
        <span className="font-normal text-slate-500 dark:text-slate-400">
          {count}
        </span>
      </h2>
      <div className="space-y-6">{children}</div>
    </section>
  );
}

/**
 * "Cette semaine": the Monday session. Follow-ups first (they are owed),
 * then reminders, then the businesses ready for a first message, the
 * freshest signal on top. Nothing unfinished shows here.
 */
export default async function HqBusinesses({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireOwner();
  const params = await searchParams;
  const now = new Date();
  const db = getHqAdmin();

  const [bundles, activitiesResult, budget, lastCall] = await Promise.all([
    loadBundles(db),
    db
      .from('business_activities')
      .select('business_id, type, created_at, detail')
      .in('type', ['message_sent', 'replied', 'call_booked']),
    getHunterBudget(db, { now }),
    taskLastCallAt(db),
  ]);
  if (activitiesResult.error) throw activitiesResult.error;

  const week = weekView(bundles, now);
  const bet = betCounters({
    activities: activitiesResult.data,
    businesses: bundles.map((bundle) => bundle.business),
    now,
  });
  const silence = taskSilence(lastCall, now);
  const shipmailReady = Boolean(
    process.env.SHIPMAIL_API_KEY && process.env.SHIPMAIL_PROSPECTING_MAILBOX_ID,
  );
  const total =
    week.followUps.length + week.reminders.length + week.ready.length;
  const cards = (views: BusinessView[]) =>
    views.map((view) => (
      <BusinessCard
        key={view.bundle.business.id}
        view={view}
        now={now}
        returnTo={RETURN_TO}
        shipmailReady={shipmailReady}
      />
    ));

  return (
    <HqShell
      title="Cette semaine"
      actions={
        <LinkButton href="/hq/businesses/all" variant="outline" size="lg">
          Toutes les boîtes
        </LinkButton>
      }
    >
      <Banners params={params} />
      {silence && <Banner tone="error">{silence}</Banner>}
      <BetBanner bet={bet} />

      {total === 0 && (
        <p className="mb-12 text-sm text-slate-500 dark:text-slate-400">
          Rien à traiter aujourd’hui. La veille du lundi écrit ici les boîtes
          prêtes à contacter, et les relances reviennent à leur date.
        </p>
      )}
      <Section title="Relances à faire" count={week.followUps.length}>
        {cards(week.followUps)}
      </Section>
      <Section title="Rappels" count={week.reminders.length}>
        {cards(week.reminders)}
      </Section>
      <Section title="Prêtes à contacter" count={week.ready.length}>
        {cards(week.ready)}
      </Section>

      <p className="text-sm text-slate-500 dark:text-slate-400">
        {week.later.length} plus tard · {week.preparing.length} en préparation
        {' · '}
        <Link href="/hq/businesses/all" className="hover:underline">
          Tout voir
        </Link>
        {' · '}
        {budget.configured
          ? `Hunter : ${budget.used}/${budget.budget} crédits ce mois-ci`
          : 'Hunter : non configuré'}
      </p>
    </HqShell>
  );
}
