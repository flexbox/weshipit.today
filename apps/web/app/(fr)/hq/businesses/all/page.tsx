import { Input, Label } from '@weshipit/ui/field/field';
import { LinkButton } from '@weshipit/ui/button/link-button';
import Link from 'next/link';
import {
  ACT_URL,
  ActButton,
  ActFields,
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
        <p className="mb-10 text-sm text-slate-500 dark:text-slate-400">
          Aucune boîte pour l’instant. La veille du lundi les ajoute ici ; tu
          peux aussi en ajouter une à la main ci-dessous.
        </p>
      )}

      {GROUP_ORDER.map((group) => {
        const rows = views.filter((view) => view.group === group);
        if (rows.length === 0) return null;
        return (
          <section key={group} className="mb-10">
            <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">
              {GROUP_LABELS[group]}{' '}
              <span className="font-normal text-slate-500 dark:text-slate-400">
                {rows.length}
              </span>
            </h2>
            <ul className="-mx-3 space-y-1">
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
                      <span className="truncate text-slate-500 dark:text-slate-400">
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

      <section className="max-w-xl">
        <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">
          Ajouter une boîte
        </h2>
        <form method="post" action={ACT_URL} className="space-y-4">
          <ActFields returnTo={RETURN_TO} />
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
          <ActButton intent="add_business">Ajouter</ActButton>
        </form>
      </section>
    </HqShell>
  );
}
