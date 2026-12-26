import {
  MagnifyingGlassIcon,
  PlusIcon,
  UserGroupIcon,
} from '@heroicons/react/20/solid';
import { Badge } from '@weshipit/ui/badge/badge';
import { Input, Label, Textarea } from '@weshipit/ui/field/field';
import { Text } from '@weshipit/ui/text/text';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import {
  BusinessCard,
  DisqualifyForm,
} from '../../../../../components/hq/businesses/business-card';
import {
  ActButton,
  ActForm,
  Disclosure,
} from '../../../../../components/hq/businesses/buttons';
import {
  activityLabel,
  actorLabel,
  Banners,
  BusinessIcon,
  dateTimeFormat,
  ExternalLink,
  formatDay,
  GroupBadge,
  hostOf,
  UNVERIFIABLE_NOTE,
} from '../../../../../components/hq/businesses/format';
import { StatusMenu } from '../../../../../components/hq/businesses/status-menu';
import { HqShell } from '../../../../../components/hq/hq-shell';
import {
  DRAFT_MAX,
  type EmailStatus,
  EXPIRED_REASON_LABELS,
  type ExpiredReason,
  MAX_CONTACTS_PER_BUSINESS,
} from '../../../../../utils/hq/businesses/model';
import { contactChannel } from '../../../../../utils/hq/businesses/next-action';
import {
  MISSING_LABELS,
  postingAgeDays,
} from '../../../../../utils/hq/businesses/readiness';
import {
  getHunterBudget,
  loadBundle,
} from '../../../../../utils/hq/businesses/repository';
import { viewOf } from '../../../../../utils/hq/businesses/week';
import { hqMetadata } from '../../../../../utils/hq/metadata';
import { requireOwner } from '../../../../../utils/hq/owner';
import { getHqAdmin } from '../../../../../utils/hq/supabase';

// Private, per request: never prerendered or cached.
export const dynamic = 'force-dynamic';

interface BusinessPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/**
 * The business of the page, or a 404. Checks the owner first, so the name
 * never reaches the head of a signed-out request. `cache()` shares one read
 * between `generateMetadata` and the page.
 */
const loadBusiness = cache(async (id: string) => {
  await requireOwner();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const bundle = await loadBundle(getHqAdmin(), id);
  if (!bundle) notFound();
  return bundle;
});

export async function generateMetadata({
  params,
}: BusinessPageProps): Promise<Metadata> {
  const { id } = await params;
  return hqMetadata((await loadBusiness(id)).business.name);
}

function Block({
  children,
  className = '',
  title,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`min-w-0 ${className}`}>
      <Text as="h2" variant="h6">
        {title}
      </Text>
      <div className="mt-4">{children}</div>
    </section>
  );
}

const muted = 'text-slate-500 dark:text-slate-400';
const plusIcon = <PlusIcon className="size-4 shrink-0" aria-hidden="true" />;

const POSTING_BADGES: Record<
  string,
  { label: string; variant: 'green' | 'gray-light' | 'yellow' }
> = {
  expired: { label: 'Expirée', variant: 'gray-light' },
  live: { label: 'En ligne', variant: 'green' },
  unverifiable: { label: 'Non vérifiable', variant: 'yellow' },
};

const EMAIL_LABELS: Record<string, string> = {
  found_unverified: 'non vérifié',
  none: 'pas encore cherché',
  not_found: 'introuvable',
  verified: 'vérifié',
};

/** Everything about one business: where it stands, and its history. */
export default async function HqBusiness({
  params,
  searchParams,
}: BusinessPageProps) {
  const { id } = await params;
  const bundle = await loadBusiness(id);
  const query = await searchParams;
  const now = new Date();
  const db = getHqAdmin();
  const { business } = bundle;
  const view = viewOf(bundle, now);
  const returnTo = `/hq/businesses/${business.id}`;
  const status = business.status;

  const [activitiesResult, budget] = await Promise.all([
    db
      .from('business_activities')
      .select('id, type, actor, detail, created_at')
      .eq('business_id', business.id)
      .order('created_at', { ascending: false })
      .limit(60),
    getHunterBudget(db, { now }),
  ]);
  if (activitiesResult.error) throw activitiesResult.error;

  const primary = view.primary;
  const channel = contactChannel(
    primary && {
      emailStatus: primary.email_status as EmailStatus,
      hasLinkedin: Boolean(primary.linkedin_url),
      optedOut: primary.opted_out,
    },
  );
  const facts = [
    business.headcount ? `${business.headcount} personnes` : null,
    business.city,
    business.remote_friendly ? 'télétravail possible' : null,
  ].filter(Boolean);
  const shipmailReady = Boolean(
    process.env.SHIPMAIL_API_KEY && process.env.SHIPMAIL_PROSPECTING_MAILBOX_ID,
  );

  // What leads the page: the open action, or the form to write the first one.
  const canPrepare = status === 'prospect' && !view.open && channel;
  const hasLead = Boolean(view.open || canPrepare);

  return (
    <HqShell
      title={business.name}
      back={{ href: '/hq/businesses', label: 'Entreprises' }}
    >
      <Banners params={query} />

      <div className="space-y-3 text-sm">
        <div className="flex flex-wrap items-center gap-3">
          <GroupBadge group={view.group} status={status} />
          <span className="inline-flex items-center gap-2">
            <BusinessIcon domain={business.domain} />
            <ExternalLink href={`https://${business.domain}`}>
              {business.domain}
            </ExternalLink>
          </span>
          {facts.length > 0 && (
            <span className={muted}>{facts.join(' · ')}</span>
          )}
        </div>
        {status === 'disqualified' && (
          <p className="text-slate-900 dark:text-white">
            Écartée : {business.disqualified_reason}
          </p>
        )}
        {view.group === 'preparing' && (
          <p className="text-slate-900 dark:text-white">
            Il manque :{' '}
            {view.missing.map((piece) => MISSING_LABELS[piece]).join(', ')}.
          </p>
        )}
        {business.rn_confirmed && business.rn_evidence_url && (
          <p className={muted}>
            React Native en production :{' '}
            <ExternalLink href={business.rn_evidence_url}>
              {hostOf(business.rn_evidence_url)}
            </ExternalLink>
          </p>
        )}
        {business.last_funding_source_url && (
          <p className={muted}>
            Levée de fonds
            {business.last_funding_amount_eur
              ? ` de ${new Intl.NumberFormat('fr-FR', { currency: 'EUR', maximumFractionDigits: 0, notation: 'compact', style: 'currency' }).format(business.last_funding_amount_eur)}`
              : ''}
            {business.last_funding_date
              ? ` le ${formatDay(business.last_funding_date)}`
              : ''}
            {' : '}
            <ExternalLink href={business.last_funding_source_url}>
              {hostOf(business.last_funding_source_url)}
            </ExternalLink>
          </p>
        )}

        <div className="flex flex-wrap items-start gap-2 pt-2 empty:hidden">
          {status !== 'prospect' && (
            <ActForm
              returnTo={returnTo}
              businessId={business.id}
              className="flex flex-wrap gap-2"
            >
              {(status === 'contacted' || status === 'no_reply') && (
                <ActButton intent="replied">A répondu</ActButton>
              )}
              {['contacted', 'no_reply', 'in_discussion', 'customer'].includes(
                status,
              ) && <ActButton intent="call">Appel obtenu</ActButton>}
              {status === 'in_discussion' && (
                <ActButton intent="customer">Devenue cliente</ActButton>
              )}
              {[
                'disqualified',
                'no_reply',
                'customer',
                'in_discussion',
              ].includes(status) && (
                <ActButton intent="reopen">
                  Rouvrir (retour à « repérée »)
                </ActButton>
              )}
            </ActForm>
          )}
          <StatusMenu
            returnTo={returnTo}
            businessId={business.id}
            status={status}
          />
          {status !== 'disqualified' && !view.open && (
            <DisqualifyForm
              returnTo={returnTo}
              businessId={business.id}
              size="md"
            />
          )}
        </div>
      </div>

      {/* One column on a phone, in reading order: the action, who and which
          postings, then the note and the history. With room, contacts and
          postings sit beside the rest. */}
      <div
        className={`mt-12 grid gap-y-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-x-12 ${
          hasLead ? 'lg:grid-rows-[auto_auto_1fr]' : 'lg:grid-rows-[auto_1fr]'
        }`}
      >
        {view.open && (
          <Block title="Prochaine action" className="lg:col-start-1">
            <BusinessCard
              view={view}
              now={now}
              returnTo={returnTo}
              shipmailReady={shipmailReady}
              hideIdentity
            />
          </Block>
        )}

        {canPrepare && (
          <Block title="Préparer le premier message" className="lg:col-start-1">
            <ActForm
              returnTo={returnTo}
              businessId={business.id}
              className="max-w-2xl space-y-4"
            >
              <div>
                <Label htmlFor="action-signal">Pourquoi maintenant</Label>
                <Input
                  id="action-signal"
                  name="signal"
                  required
                  maxLength={DRAFT_MAX.signal}
                  placeholder="Offre React Native en ligne depuis 12 jours"
                  className="mt-2"
                />
              </div>
              {channel === 'email' && (
                <div>
                  <Label htmlFor="action-subject">Objet</Label>
                  <Input
                    id="action-subject"
                    name="subject"
                    required
                    maxLength={DRAFT_MAX.subject}
                    className="mt-2"
                  />
                </div>
              )}
              <div>
                <Label htmlFor="action-body">
                  Message ({channel === 'email' ? 'email' : 'LinkedIn'})
                </Label>
                <Textarea
                  id="action-body"
                  name="body"
                  required
                  rows={8}
                  maxLength={DRAFT_MAX.body}
                  className="mt-2 resize-y"
                />
              </div>
              <ActButton intent="set_action" variant="primary">
                Enregistrer le brouillon
              </ActButton>
            </ActForm>
          </Block>
        )}

        <aside
          className={`space-y-12 lg:col-start-2 lg:row-start-1 ${
            hasLead ? 'lg:row-span-3' : 'lg:row-span-2'
          }`}
        >
          <Block title="Contacts">
            {bundle.contacts.length === 0 && (
              <p className={`text-sm ${muted}`}>Aucun contact enregistré.</p>
            )}
            <ul className="space-y-6 text-sm">
              {bundle.contacts.map((contact) => (
                <li key={contact.id} className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-slate-900 dark:text-white">
                      {contact.first_name} {contact.last_name}
                    </span>
                    {contact.is_primary && (
                      <Badge size="sm" variant="blue">
                        Principal
                      </Badge>
                    )}
                    {contact.opted_out && (
                      <Badge size="sm" variant="red">
                        Refuse d’être contacté
                      </Badge>
                    )}
                  </div>
                  <div className={`space-y-1 ${muted}`}>
                    {contact.title && <p>{contact.title}</p>}
                    <p>
                      <span className="break-all">{contact.email ?? '—'}</span>{' '}
                      (
                      {EMAIL_LABELS[contact.email_status] ??
                        contact.email_status}
                      {contact.hunter_score !== null
                        ? `, score Hunter ${contact.hunter_score}`
                        : ''}
                      )
                    </p>
                    {contact.linkedin_url && (
                      <p>
                        <ExternalLink href={contact.linkedin_url}>
                          Profil LinkedIn
                        </ExternalLink>
                      </p>
                    )}
                    <p>
                      Source :{' '}
                      <ExternalLink href={contact.source_url}>
                        {hostOf(contact.source_url)}
                      </ExternalLink>
                      {`, le ${formatDay(contact.source_fetched_at)}`}
                    </p>
                  </div>
                  {!contact.opted_out && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {(!contact.is_primary ||
                        (!contact.email && status !== 'disqualified')) && (
                        <ActForm
                          returnTo={returnTo}
                          contactId={contact.id}
                          className="flex flex-wrap gap-2"
                        >
                          {contact.is_primary &&
                            !contact.email &&
                            status !== 'disqualified' && (
                              <ActButton
                                intent="find_email"
                                size="sm"
                                pendingLabel="Recherche…"
                                icon={
                                  <MagnifyingGlassIcon
                                    className="size-4 shrink-0"
                                    aria-hidden="true"
                                  />
                                }
                              >
                                Trouver l’email
                              </ActButton>
                            )}
                          {!contact.is_primary && (
                            <ActButton intent="primary" size="sm">
                              Rendre principal
                            </ActButton>
                          )}
                        </ActForm>
                      )}
                      <ActForm
                        returnTo={returnTo}
                        contactId={contact.id}
                        confirm={`Ne plus contacter ${contact.first_name} ${contact.last_name} ? HQ ne proposera plus aucun message pour cette personne. C’est définitif.`}
                      >
                        <ActButton intent="opt_out" size="sm" tone="danger">
                          Ne plus contacter
                        </ActButton>
                      </ActForm>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            {budget.configured &&
              status !== 'disqualified' &&
              bundle.contacts.length < MAX_CONTACTS_PER_BUSINESS && (
                <ActForm
                  returnTo={returnTo}
                  businessId={bundle.business.id}
                  className="mt-5"
                >
                  <ActButton
                    intent="find_decision_makers"
                    size="sm"
                    pendingLabel="Recherche…"
                    icon={
                      <UserGroupIcon
                        className="size-4 shrink-0"
                        aria-hidden="true"
                      />
                    }
                  >
                    Trouver les décideurs
                  </ActButton>
                </ActForm>
              )}
            <p className={`mt-5 text-sm ${muted}`}>
              {budget.configured
                ? `Hunter : ${budget.used}/${budget.budget} crédits ce mois-ci. « Trouver les décideurs » coûte 1 crédit par personne trouvée, 2 au plus.`
                : 'Hunter : non configuré.'}
            </p>
            {bundle.contacts.length < MAX_CONTACTS_PER_BUSINESS && (
              <Disclosure
                label="Ajouter un contact"
                icon={plusIcon}
                className="mt-4"
              >
                <ActForm
                  returnTo={returnTo}
                  businessId={business.id}
                  className="space-y-4"
                >
                  <div>
                    <Label htmlFor="contact-first">Prénom</Label>
                    <Input
                      id="contact-first"
                      name="first_name"
                      required
                      maxLength={80}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contact-last">Nom</Label>
                    <Input
                      id="contact-last"
                      name="last_name"
                      required
                      maxLength={80}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contact-title">Poste</Label>
                    <Input
                      id="contact-title"
                      name="title"
                      maxLength={160}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contact-source">
                      Page où son nom et son poste sont écrits
                    </Label>
                    <Input
                      id="contact-source"
                      name="source_url"
                      type="url"
                      required
                      placeholder="https://example.com/equipe"
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contact-linkedin">Profil LinkedIn</Label>
                    <Input
                      id="contact-linkedin"
                      name="linkedin_url"
                      type="url"
                      placeholder="https://www.linkedin.com/in/…"
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contact-email">Email</Label>
                    <Input
                      id="contact-email"
                      name="email"
                      type="email"
                      className="mt-2"
                    />
                  </div>
                  <ActButton intent="add_contact" icon={plusIcon}>
                    Ajouter
                  </ActButton>
                </ActForm>
              </Disclosure>
            )}
          </Block>

          <Block title="Offres">
            {bundle.postings.length === 0 && (
              <p className={`text-sm ${muted}`}>Aucune offre enregistrée.</p>
            )}
            <ul className="space-y-4 text-sm">
              {bundle.postings.map((posting) => {
                const badge =
                  POSTING_BADGES[posting.status] ?? POSTING_BADGES.live;
                return (
                  <li key={posting.id} className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <ExternalLink href={posting.url}>
                        {posting.title}
                      </ExternalLink>
                      <Badge size="sm" variant={badge.variant}>
                        {badge.label}
                      </Badge>
                    </div>
                    <p className={muted}>
                      {hostOf(posting.url)} · repérée le{' '}
                      {formatDay(posting.first_seen_at)} (
                      {postingAgeDays(posting, now)} j)
                      {posting.expired_reason
                        ? ` · ${EXPIRED_REASON_LABELS[posting.expired_reason as ExpiredReason] ?? posting.expired_reason}`
                        : ''}
                      {posting.last_checked_at
                        ? ` · vérifiée le ${formatDay(posting.last_checked_at)}`
                        : ''}
                    </p>
                  </li>
                );
              })}
            </ul>
            {bundle.postings.some(
              (posting) => posting.status === 'unverifiable',
            ) && <p className={`mt-4 text-sm ${muted}`}>{UNVERIFIABLE_NOTE}</p>}
            {status !== 'disqualified' && (
              <>
                <ActForm
                  returnTo={returnTo}
                  businessId={business.id}
                  className="mt-5"
                >
                  <ActButton
                    intent="find_postings"
                    size="sm"
                    pendingLabel="Recherche…"
                    icon={
                      <MagnifyingGlassIcon
                        className="size-4 shrink-0"
                        aria-hidden="true"
                      />
                    }
                  >
                    Trouver les offres
                  </ActButton>
                </ActForm>
                <p className={`mt-5 text-sm ${muted}`}>
                  HQ lit le site de l’entreprise, sa page carrières et Welcome
                  to the Jungle, et garde les offres React Native ou mobiles.
                </p>
              </>
            )}
            <Disclosure
              label="Ajouter une offre"
              icon={plusIcon}
              className="mt-4"
            >
              <ActForm
                returnTo={returnTo}
                businessId={business.id}
                className="space-y-4"
              >
                <div>
                  <Label htmlFor="posting-title">Intitulé</Label>
                  <Input
                    id="posting-title"
                    name="title"
                    required
                    maxLength={300}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="posting-url">URL de l’offre</Label>
                  <Input
                    id="posting-url"
                    name="url"
                    type="url"
                    required
                    className="mt-2"
                  />
                </div>
                <ActButton intent="add_posting" icon={plusIcon}>
                  Ajouter
                </ActButton>
              </ActForm>
            </Disclosure>
          </Block>
        </aside>

        <Block title="Note et rappel" className="lg:col-start-1">
          <ActForm
            returnTo={returnTo}
            businessId={business.id}
            className="max-w-2xl space-y-4"
          >
            <div>
              <Label htmlFor="business-note">Note</Label>
              <Textarea
                id="business-note"
                name="note"
                rows={3}
                maxLength={2000}
                defaultValue={business.note ?? ''}
                className="mt-2 resize-y"
              />
            </div>
            {status === 'in_discussion' ? (
              <div>
                <Label htmlFor="business-remind">Me le rappeler le</Label>
                <Input
                  id="business-remind"
                  name="remind_at"
                  type="date"
                  defaultValue={business.remind_at ?? ''}
                  className="mt-2 w-48"
                />
              </div>
            ) : null}
            <ActButton intent="note">Enregistrer</ActButton>
          </ActForm>
        </Block>

        <Block title="Historique" className="lg:col-start-1">
          {activitiesResult.data.length === 0 ? (
            <p className={`text-sm ${muted}`}>Rien pour l’instant.</p>
          ) : (
            <ol className="space-y-2.5 text-sm">
              {activitiesResult.data.map((activity) => (
                <li
                  key={activity.id}
                  className="grid gap-x-4 sm:grid-cols-[9rem_4rem_minmax(0,1fr)]"
                >
                  <time
                    dateTime={activity.created_at}
                    className={`tabular-nums ${muted}`}
                  >
                    {dateTimeFormat.format(new Date(activity.created_at))}
                  </time>
                  <span className={muted}>{actorLabel(activity.actor)}</span>
                  <span className="wrap-anywhere text-slate-900 dark:text-white">
                    {activityLabel(activity.type, activity.detail)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </Block>
      </div>
    </HqShell>
  );
}
