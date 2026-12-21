import {
  ArrowPathIcon,
  MagnifyingGlassIcon,
  PaperAirplaneIcon,
  PlusIcon,
} from '@heroicons/react/20/solid';
import { Input, Label } from '@weshipit/ui/field/field';
import { Surface } from '@weshipit/ui/surface/surface';
import { Text } from '@weshipit/ui/text/text';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { BetBanner } from '../../../../components/hq/businesses/bet-banner';
import { BusinessCard } from '../../../../components/hq/businesses/business-card';
import {
  ActButton,
  ActForm,
} from '../../../../components/hq/businesses/buttons';
import {
  Banner,
  Banners,
  formatDay,
  timeFormat,
} from '../../../../components/hq/businesses/format';
import { HqShell } from '../../../../components/hq/hq-shell';
import { betCounters } from '../../../../utils/hq/businesses/bet';
import { sessionUrlFrom } from '../../../../utils/hq/businesses/monday-task';
import { MISSING_LABELS } from '../../../../utils/hq/businesses/readiness';
import { taskSilence } from '../../../../utils/hq/businesses/reminder';
import {
  getHunterBudget,
  heldTaskLaunch,
  loadBundles,
  taskLastCallAt,
} from '../../../../utils/hq/businesses/repository';
import {
  type BusinessView,
  GROUP_LABELS,
  weekView,
} from '../../../../utils/hq/businesses/week';
import { hqMetadata } from '../../../../utils/hq/metadata';
import { requireOwner } from '../../../../utils/hq/owner';
import { getHqAdmin } from '../../../../utils/hq/supabase';

// Private, per request: never prerendered or cached.
export const dynamic = 'force-dynamic';

export const metadata = hqMetadata('Entreprises');

const RETURN_TO = '/hq/businesses';

/** The two jobs HQ runs on a schedule (apps/web/vercel.json). */
const SCHEDULED_JOBS = [
  {
    button: 'Lancer le contrôle',
    detail:
      'Chaque jour à 6 h. Ouvre chaque offre d’emploi et marque celles qui ont disparu. Peut durer une minute.',
    icon: <ArrowPathIcon className="size-4 shrink-0" aria-hidden="true" />,
    intent: 'run_freshness',
    name: 'Contrôle des offres',
    pendingLabel: 'Contrôle en cours…',
  },
  {
    button: 'Envoyer le rappel',
    detail:
      'Chaque lundi à 9 h. Envoie sur Slack ce qui attend dans la session.',
    icon: <PaperAirplaneIcon className="size-4 shrink-0" aria-hidden="true" />,
    intent: 'run_reminder',
    name: 'Rappel du lundi',
    pendingLabel: 'Envoi…',
  },
];

const count = (value: number) => (
  <span className="font-normal text-slate-500 dark:text-slate-400">
    {value}
  </span>
);

/** One of the two halves of the screen: the session, then the rest. */
function Part({
  children,
  title,
  total,
}: {
  title: string;
  total: number;
  children: ReactNode;
}) {
  return (
    <section className="mt-16">
      <Text as="h2" variant="h5">
        {title} {count(total)}
      </Text>
      {children}
    </section>
  );
}

/** A group inside a half; hidden when it is empty. */
function Group({
  children,
  title,
  total,
}: {
  title: string;
  total: number;
  children: ReactNode;
}) {
  if (total === 0) return null;
  return (
    <section className="mt-8">
      <Text as="h3" variant="h6">
        {title} {count(total)}
      </Text>
      {children}
    </section>
  );
}

/** What a row says after the name: the one thing worth knowing. */
function detailOf(view: BusinessView): string {
  const { business } = view.bundle;
  const on = view.dueAt ? ` le ${formatDay(view.dueAt)}` : '';
  switch (view.group) {
    case 'ready':
      return `Premier message${on}`;
    case 'follow_up':
      return `${view.open?.kind === 'follow_up_2' ? 'Relance 2' : 'Relance 1'}${on}`;
    case 'reminder':
      return `Rappel${on}`;
    case 'preparing':
      return `Il manque : ${view.missing.map((piece) => MISSING_LABELS[piece]).join(', ')}`;
    case 'waiting':
      return 'Deux relances envoyées';
    case 'disqualified':
      return business.disqualified_reason ?? '';
    case 'in_discussion':
      return business.note ?? '';
    default:
      return '';
  }
}

/** Businesses as lines: name, who to talk to, where it stands. */
function Rows({ views }: { views: BusinessView[] }) {
  return (
    <ul className="-mx-3 mt-3 space-y-1">
      {views.map((view) => {
        const { business } = view.bundle;
        return (
          <li key={business.id}>
            <Link
              href={`/hq/businesses/${business.id}`}
              className="grid gap-x-6 gap-y-1 rounded-lg px-3 py-2.5 text-sm hover:bg-slate-950/5 sm:grid-cols-[minmax(0,14rem)_minmax(0,12rem)_minmax(0,1fr)] dark:hover:bg-white/5"
            >
              <span className="truncate font-medium text-slate-900 dark:text-white">
                {business.name}
              </span>
              <span className="truncate text-slate-500 dark:text-slate-400">
                {view.primary
                  ? `${view.primary.first_name} ${view.primary.last_name}`
                  : business.domain}
              </span>
              <span className="wrap-anywhere text-slate-500 sm:truncate dark:text-slate-400">
                {detailOf(view)}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The Businesses screen. On top, the Monday session: follow-ups first (they
 * are owed), then reminders, then the businesses ready for a first message,
 * the freshest signal first. Under it, every other business as a line,
 * including those still in preparation with what they lack.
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

  const [bundles, activitiesResult, budget, lastCall, launch] =
    await Promise.all([
      loadBundles(db),
      db
        .from('business_activities')
        .select('business_id, type, created_at, detail')
        .in('type', ['message_sent', 'replied', 'call_booked']),
      getHunterBudget(db, { now }),
      taskLastCallAt(db),
      heldTaskLaunch(db, now),
    ]);
  if (activitiesResult.error) throw activitiesResult.error;

  const week = weekView(bundles, now);
  const bet = betCounters({
    activities: activitiesResult.data,
    businesses: bundles.map((bundle) => bundle.business),
    now,
  });
  const silence = taskSilence(lastCall, now);
  // Only a page on claude.ai is ever linked, whatever the database holds.
  const runUrl = sessionUrlFrom(launch?.sessionUrl);
  const shipmailReady = Boolean(
    process.env.SHIPMAIL_API_KEY && process.env.SHIPMAIL_PROSPECTING_MAILBOX_ID,
  );
  const inSession =
    week.followUps.length + week.reminders.length + week.ready.length;
  const cards = (views: BusinessView[]) => (
    <div className="mt-4 space-y-6">
      {views.map((view) => (
        <BusinessCard
          key={view.bundle.business.id}
          view={view}
          now={now}
          returnTo={RETURN_TO}
          shipmailReady={shipmailReady}
        />
      ))}
    </div>
  );

  return (
    <HqShell
      title="Entreprises"
      actions={
        <ActForm returnTo={RETURN_TO}>
          <ActButton
            intent="run_search"
            size="lg"
            icon={
              <MagnifyingGlassIcon
                className="size-4 shrink-0"
                aria-hidden="true"
              />
            }
            pendingLabel="Lancement…"
          >
            Lancer la veille
          </ActButton>
        </ActForm>
      }
    >
      <Banners params={params} />
      {launch && (
        // Clock times, not "il y a 3 min": a tab left open stays true.
        <Banner tone="notice">
          {runUrl ? (
            <>
              Veille lancée à {timeFormat.format(launch.launchedAt)}. Elle prend
              quelques minutes : recharge la page pour voir ce qu’elle a trouvé.{' '}
              <a
                href={runUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline"
              >
                Suivre sur claude.ai
              </a>
            </>
          ) : (
            <>
              Lancement de la veille demandé à{' '}
              {timeFormat.format(launch.launchedAt)}, sans lien pour la suivre.
              Vérifie sur claude.ai qu’elle tourne. Nouveau lancement possible à{' '}
              {timeFormat.format(launch.freeAt)}.
            </>
          )}
        </Banner>
      )}
      {silence && <Banner tone="error">{silence}</Banner>}
      <BetBanner bet={bet} />

      <Part title="Cette semaine" total={inSession}>
        {inSession === 0 && (
          <Text variant="c1" className="mt-4 max-w-2xl">
            Rien à traiter aujourd’hui. La veille écrit ici les entreprises
            prêtes à contacter : elle tourne seule le lundi à 8 h, et « Lancer
            la veille » la démarre tout de suite. Les relances reviennent à leur
            date.
          </Text>
        )}
        <Group title="Relances à faire" total={week.followUps.length}>
          {cards(week.followUps)}
        </Group>
        <Group title="Rappels" total={week.reminders.length}>
          {cards(week.reminders)}
        </Group>
        <Group title="Prêtes à contacter" total={week.ready.length}>
          {cards(week.ready)}
        </Group>
      </Part>

      {bundles.length > inSession && (
        <Part title="Les autres entreprises" total={bundles.length - inSession}>
          <Group title="Plus tard" total={week.later.length}>
            <Rows views={week.later} />
          </Group>
          {week.rest.map(({ group, views }) => (
            <Group key={group} title={GROUP_LABELS[group]} total={views.length}>
              <Rows views={views} />
            </Group>
          ))}
        </Part>
      )}

      <div className="mt-16 grid gap-4 lg:grid-cols-2">
        <Surface as="section" radius="2xl">
          <Text as="h2" variant="h6">
            Ajouter une entreprise
          </Text>
          <ActForm returnTo={RETURN_TO} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="add-name">Nom</Label>
                <Input
                  id="add-name"
                  name="name"
                  required
                  maxLength={160}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="add-domain">Site web</Label>
                <Input
                  id="add-domain"
                  name="domain"
                  required
                  placeholder="example.com"
                  className="mt-2"
                />
              </div>
            </div>
            <ActButton
              intent="add_business"
              icon={<PlusIcon className="size-4 shrink-0" aria-hidden="true" />}
            >
              Ajouter
            </ActButton>
          </ActForm>
        </Surface>

        <Surface as="section" radius="2xl">
          <Text as="h2" variant="h6">
            Automatismes
          </Text>
          <Text variant="small" tone="muted" className="mt-1">
            Ils tournent seuls. Lance-les ici pour vérifier qu’ils marchent.
          </Text>
          <ActForm returnTo={RETURN_TO} className="mt-5 space-y-5">
            {SCHEDULED_JOBS.map((job) => (
              <div
                key={job.intent}
                className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3"
              >
                <div className="min-w-0 flex-1 basis-56">
                  <Text as="h3" variant="c2">
                    {job.name}
                  </Text>
                  <Text variant="small" tone="muted" className="mt-1">
                    {job.detail}
                  </Text>
                </div>
                <ActButton
                  intent={job.intent}
                  icon={job.icon}
                  pendingLabel={job.pendingLabel}
                  className="shrink-0"
                >
                  {job.button}
                </ActButton>
              </div>
            ))}
          </ActForm>
        </Surface>
      </div>

      <p className="mt-8 text-sm text-slate-500 dark:text-slate-400">
        {budget.configured
          ? `Hunter : ${budget.used}/${budget.budget} crédits ce mois-ci`
          : 'Hunter : non configuré'}
      </p>
    </HqShell>
  );
}
