import {
  ArrowPathIcon,
  PaperAirplaneIcon,
  PlusIcon,
} from '@heroicons/react/20/solid';
import { LinkButton } from '@weshipit/ui/button/link-button';
import { Input, Label } from '@weshipit/ui/field/field';
import { Surface } from '@weshipit/ui/surface/surface';
import { Text } from '@weshipit/ui/text/text';
import Link from 'next/link';
import {
  ActButton,
  ActForm,
} from '../../../../../components/hq/businesses/buttons';
import {
  Banners,
  formatDay,
} from '../../../../../components/hq/businesses/format';
import { HqShell } from '../../../../../components/hq/hq-shell';
import { MISSING_LABELS } from '../../../../../utils/hq/businesses/readiness';
import { loadBundles } from '../../../../../utils/hq/businesses/repository';
import {
  type BusinessView,
  GROUP_LABELS,
  GROUP_ORDER,
  viewOf,
} from '../../../../../utils/hq/businesses/week';
import { hqMetadata } from '../../../../../utils/hq/metadata';
import { requireOwner } from '../../../../../utils/hq/owner';
import { getHqAdmin } from '../../../../../utils/hq/supabase';

// Private, per request: never prerendered or cached.
export const dynamic = 'force-dynamic';

export const metadata = hqMetadata('Toutes les boîtes');

const RETURN_TO = '/hq/businesses/all';

/** The two scheduled jobs (apps/web/vercel.json), with a button each. */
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

/** What the row says after the name: the one thing worth knowing. */
function detailOf(view: BusinessView): string {
  const { business } = view.bundle;
  switch (view.group) {
    case 'preparing':
      return `Il manque : ${view.missing.map((piece) => MISSING_LABELS[piece]).join(', ')}`;
    case 'ready':
      return view.due || !view.dueAt
        ? 'Dans la session de cette semaine'
        : `Reportée au ${formatDay(view.dueAt)}`;
    case 'follow_up':
      return view.dueAt
        ? `${view.open?.kind === 'follow_up_2' ? 'Relance 2' : 'Relance 1'} le ${formatDay(view.dueAt)}`
        : '';
    case 'reminder':
      return view.dueAt ? `Rappel le ${formatDay(view.dueAt)}` : '';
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

/**
 * Every business, grouped by where it stands, including those still in
 * preparation with what they lack.
 */
export default async function HqBusinessesAll({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireOwner();
  const params = await searchParams;
  const now = new Date();
  const views = (await loadBundles(getHqAdmin())).map((bundle) =>
    viewOf(bundle, now),
  );

  return (
    <HqShell
      title="Toutes les boîtes"
      actions={
        <LinkButton href="/hq/businesses" variant="outline" size="lg">
          Cette semaine
        </LinkButton>
      }
    >
      <Banners params={params} />
      {views.length === 0 && (
        <Text variant="c1" className="max-w-2xl">
          Aucune boîte pour l’instant. La veille du lundi les ajoute ici ; tu
          peux aussi en ajouter une à la main ci-dessous.
        </Text>
      )}

      {GROUP_ORDER.map((group) => {
        const rows = views.filter((view) => view.group === group);
        if (rows.length === 0) return null;
        return (
          <section key={group} className="mt-10 first-of-type:mt-0">
            <Text as="h2" variant="h6">
              {GROUP_LABELS[group]}{' '}
              <span className="font-normal text-slate-500 dark:text-slate-400">
                {rows.length}
              </span>
            </Text>
            <ul className="-mx-3 mt-3 space-y-1">
              {rows.map((view) => {
                const { business } = view.bundle;
                const detail = detailOf(view);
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
                        {detail}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <div className="mt-14 grid gap-4 lg:grid-cols-2">
        <Surface as="section" radius="2xl">
          <Text as="h2" variant="h6">
            Ajouter une boîte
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
    </HqShell>
  );
}
