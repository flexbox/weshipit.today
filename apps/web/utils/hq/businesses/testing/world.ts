import fc from 'fast-check';
import { runFreshnessCheck } from '../freshness-runner';
import type { HunterClient } from '../hunter';
import {
  type Business,
  type BusinessAction,
  type BusinessActivity,
  type BusinessContact,
  BUSINESS_STATUSES,
  type BusinessStatus,
  DAY_MS,
  type JobPosting,
} from '../model';
import {
  bookCall,
  BusinessError,
  changeStatus,
  disqualify,
  findContactEmail,
  findDecisionMakers,
  markCustomer,
  markDone,
  markReplied,
  optOutContact,
  reopen,
  saveDraft,
  saveNote,
  setBusinessAction,
  setPrimaryContact,
  snooze,
  syncAll,
  syncBusiness,
  upsertBusiness,
  upsertContact,
  upsertJobPosting,
} from '../repository';
import { type BusinessBundle, openAction } from '../sync';
import { FakeDb } from './fake-db';

/**
 * A small world for the invariant specs: two businesses, four people, a few
 * posting URLs, and every call the owner, the Monday task and the scheduled
 * jobs can make on them. A test is a list of commands; `runWorld` plays it
 * against the in-memory database and hands the state before and after each
 * command to the invariants. Not imported by the app.
 *
 * Every name and address here is made up.
 */

export const START = new Date('2026-03-02T09:00:00.000Z');

export const DOMAINS = ['alpha.example', 'beta.example'] as const;

export const PEOPLE = [
  { first: 'Ada', last: 'Stone' },
  { first: 'Ben', last: 'Rivers' },
  { first: 'Cleo', last: 'Marsh' },
  { first: 'Dan', last: 'Frost' },
] as const;

/** Shared by both businesses, so two contacts can claim the same profile. */
export const PROFILES = [
  'https://www.linkedin.com/in/profile-one',
  'https://www.linkedin.com/in/profile-two',
] as const;

/** Per business, except the last one, which both can claim. */
export const postingUrl = (business: number, index: number) =>
  [
    `https://jobs.example/${DOMAINS[business]}/react-native`,
    `https://www.linkedin.com/jobs/view/${business + 1}000`,
    'https://jobs.example/shared/mobile-lead',
  ][index];
export const POSTING_URLS = 3;

type OnBusiness<Name extends string, More = unknown> = {
  op: Name;
  business: number;
} & More;

export type Command =
  | { op: 'advance'; ms: number }
  | { op: 'syncAll' }
  /** The daily check, with what each page answers. */
  | { op: 'freshness'; pages: ('live' | 'gone' | 'blocked' | 'down')[] }
  | OnBusiness<'upsertBusiness', { name: string }>
  | OnBusiness<
      'upsertJobPosting',
      { url: number; seen: 'live' | 'expired'; actor: 'task' | 'owner' }
    >
  | OnBusiness<
      'upsertContact',
      {
        person: number;
        email: boolean;
        profile: number | null;
        isPrimary: boolean | undefined;
        upperCase: boolean;
        source: 'web' | 'manual';
      }
    >
  | OnBusiness<'setBusinessAction', { subject: boolean; text: number }>
  | OnBusiness<'markDone'>
  | OnBusiness<'saveDraft', { subject: 'none' | 'custom'; text: number }>
  | OnBusiness<'snooze', { weeks: 1 | 2 | 4 }>
  | OnBusiness<'markReplied'>
  | OnBusiness<'bookCall'>
  | OnBusiness<'markCustomer'>
  | OnBusiness<'reopen'>
  | OnBusiness<'syncBusiness'>
  | OnBusiness<'disqualify'>
  | OnBusiness<'changeStatus', { to: BusinessStatus }>
  /** `form`: like the page, which only shows the date field in discussion. */
  | OnBusiness<'saveNote', { remindInDays: number | null; form: boolean }>
  | OnBusiness<'optOut', { contact: number }>
  | OnBusiness<'setPrimary', { contact: number }>
  | OnBusiness<
      'findEmail',
      { contact: number; found: boolean; score: number; valid: boolean }
    >
  | OnBusiness<'findDecisionMakers', { people: number }>;

export type CommandName = Command['op'];

/** Calls the Monday task can make through the MCP server. */
export const TASK_OPS: CommandName[] = [
  'upsertBusiness',
  'upsertJobPosting',
  'upsertContact',
  'setBusinessAction',
  'findEmail',
  'findDecisionMakers',
];

/** Calls that end with `syncBusiness` or `syncAll` when they succeed. */
export const SYNCING_OPS: CommandName[] = [
  'syncAll',
  'freshness',
  'upsertJobPosting',
  'upsertContact',
  'markDone',
  'markReplied',
  'bookCall',
  'markCustomer',
  'reopen',
  'syncBusiness',
  'disqualify',
  'changeStatus',
  'saveNote',
  'optOut',
  'setPrimary',
];

const business = fc.nat({ max: DOMAINS.length - 1 });

const ADVANCES = [
  0,
  400,
  60 * 60 * 1000,
  DAY_MS,
  6 * DAY_MS,
  8 * DAY_MS,
  15 * DAY_MS,
  22 * DAY_MS,
  61 * DAY_MS,
  91 * DAY_MS,
];

const on = <Name extends CommandName, More extends Record<string, unknown>>(
  op: Name,
  more: { [K in keyof More]: fc.Arbitrary<More[K]> } = {} as never,
) => fc.record({ business, op: fc.constant(op), ...more });

export const COMMAND_ARBITRARIES: Record<CommandName, fc.Arbitrary<Command>> = {
  advance: fc.record({
    ms: fc.constantFrom(...ADVANCES),
    op: fc.constant('advance' as const),
  }),
  bookCall: on('bookCall'),
  changeStatus: on('changeStatus', {
    to: fc.constantFrom(...BUSINESS_STATUSES),
  }),
  disqualify: on('disqualify'),
  findDecisionMakers: on('findDecisionMakers', {
    people: fc.nat({ max: 3 }),
  }),
  findEmail: on('findEmail', {
    contact: fc.nat({ max: 2 }),
    found: fc.boolean(),
    score: fc.constantFrom(40, 95),
    valid: fc.boolean(),
  }),
  freshness: fc.record({
    op: fc.constant('freshness' as const),
    pages: fc.array(fc.constantFrom('live', 'gone', 'blocked', 'down'), {
      maxLength: POSTING_URLS,
      minLength: POSTING_URLS,
    }),
  }),
  markCustomer: on('markCustomer'),
  markDone: on('markDone'),
  markReplied: on('markReplied'),
  optOut: on('optOut', { contact: fc.nat({ max: 2 }) }),
  reopen: on('reopen'),
  saveDraft: on('saveDraft', {
    subject: fc.constantFrom('none', 'custom'),
    text: fc.nat({ max: 1 }),
  }),
  saveNote: on('saveNote', {
    form: fc.constant(true),
    remindInDays: fc.constantFrom(null, 0, 3, 30),
  }),
  setBusinessAction: on('setBusinessAction', {
    subject: fc.boolean(),
    text: fc.nat({ max: 1 }),
  }),
  setPrimary: on('setPrimary', { contact: fc.nat({ max: 2 }) }),
  snooze: on('snooze', { weeks: fc.constantFrom(1, 2, 4) }),
  syncAll: fc.constant({ op: 'syncAll' as const }),
  syncBusiness: on('syncBusiness'),
  upsertBusiness: on('upsertBusiness', {
    name: fc.constantFrom('Alpha', 'Alpha Mobile'),
  }),
  upsertContact: on('upsertContact', {
    email: fc.boolean(),
    isPrimary: fc.constantFrom(undefined, true, false),
    person: fc.nat({ max: PEOPLE.length - 1 }),
    profile: fc.constantFrom(null, 0, 1),
    source: fc.constantFrom('web', 'manual'),
    upperCase: fc.boolean(),
  }),
  upsertJobPosting: on('upsertJobPosting', {
    actor: fc.constantFrom('task', 'owner'),
    seen: fc.constantFrom('live', 'expired'),
    url: fc.nat({ max: POSTING_URLS - 1 }),
  }),
} as Record<CommandName, fc.Arbitrary<Command>>;

/** What the Monday task writes for a business that ends up ready. */
const prepared = (index: number): Command[] => [
  { business: index, name: 'Alpha', op: 'upsertBusiness' },
  {
    actor: 'task',
    business: index,
    op: 'upsertJobPosting',
    seen: 'live',
    url: 0,
  },
  {
    business: index,
    email: index === 0,
    isPrimary: undefined,
    op: 'upsertContact',
    person: index,
    profile: index,
    source: 'web',
    upperCase: false,
  },
  { business: index, op: 'setBusinessAction', subject: true, text: 0 },
];

/** The owner sends the first message, then both follow-ups. */
const followedUp = (index: number): Command[] => [
  { business: index, op: 'markDone' },
  { ms: 8 * DAY_MS, op: 'advance' },
  { business: index, op: 'markDone' },
  { ms: 15 * DAY_MS, op: 'advance' },
  { business: index, op: 'markDone' },
];

/**
 * A list of commands. Most lists start from businesses the Monday task
 * prepared, so the walk reaches follow-ups and closed businesses; shrinking
 * can still drop any of those first steps. The calls that move a business
 * forward come up more often than the others.
 */
export function commands(
  options: { without?: CommandName[]; maxLength?: number } = {},
): fc.Arbitrary<Command[]> {
  const names = (Object.keys(COMMAND_ARBITRARIES) as CommandName[]).filter(
    (name) => !options.without?.includes(name),
  );
  const heavy: CommandName[] = ['advance', 'markDone', 'upsertContact'];
  const setUp = [...prepared(0), ...prepared(1)];
  return fc
    .tuple(
      fc.oneof(
        { arbitrary: fc.constant(setUp), weight: 3 },
        { arbitrary: fc.constant([...setUp, ...followedUp(0)]), weight: 2 },
        { arbitrary: fc.subarray(setUp), weight: 1 },
      ),
      fc.array(
        fc.oneof(
          ...names.map((name) => ({
            arbitrary: COMMAND_ARBITRARIES[name],
            weight: heavy.includes(name) ? 4 : 1,
          })),
        ),
        { maxLength: options.maxLength ?? 40, size: 'max' },
      ),
    )
    .map(([first, rest]) => [...first, ...rest]);
}

export interface State {
  bundles: BusinessBundle[];
  activities: BusinessActivity[];
  usage: {
    business_id: string | null;
    credits: number;
    endpoint: string;
    created_at: string;
  }[];
}

export interface HunterCall {
  kind: 'findEmail' | 'verifyEmail' | 'searchDomain';
  /** The business the call was about, as HQ knew it then. */
  businessId: string | null;
  businessStatus: string | null;
  contactOptedOut: boolean | null;
  at: Date;
}

export interface Step {
  index: number;
  command: Command;
  /** The business the command was about, null when it has none yet. */
  businessId: string | null;
  now: Date;
  before: State;
  after: State;
  /** What the call threw; a `BusinessError` is a refusal, not a bug. */
  error: unknown;
  /** False when the command had nothing to act on and nothing was called. */
  ran: boolean;
  hunterCalls: HunterCall[];
}

export function readState(db: FakeDb): State {
  const postings = db.rows<JobPosting>('business_job_postings');
  const contacts = db.rows<BusinessContact>('business_contacts');
  const actions = db.rows<BusinessAction>('business_actions');
  return {
    activities: db.rows<BusinessActivity>('business_activities'),
    bundles: db.rows<Business>('businesses').map((row) => ({
      actions: actions.filter((action) => action.business_id === row.id),
      business: row,
      contacts: contacts.filter((contact) => contact.business_id === row.id),
      postings: postings.filter((posting) => posting.business_id === row.id),
    })),
    usage: db.rows('hunter_usage'),
  };
}

export const bundleOf = (state: State, id: string | null) =>
  state.bundles.find((bundle) => bundle.business.id === id) ?? null;

const DRAFTS = [
  'Bonjour, votre offre React Native est en ligne depuis peu.\n\nDavid — weshipit.today',
  'Bonjour, je peux renforcer votre équipe mobile.\n\nDavid — weshipit.today',
];

const pageFor = (kind: 'live' | 'gone' | 'blocked' | 'down') => {
  if (kind === 'down') throw new TypeError('fetch failed');
  const status = { blocked: 403, gone: 404, live: 200 }[kind];
  return new Response('<html><body>Développeur mobile</body></html>', {
    headers: { 'content-type': 'text/html' },
    status,
  });
};

export interface World {
  db: FakeDb;
  clock: { now: Date };
  steps: Step[];
}

/**
 * Plays the commands in order. `afterStep` sees each step once it is done
 * and can stop the run by returning a message, which `runWorld` returns.
 */
export async function runWorld(
  list: readonly Command[],
  afterStep?: (step: Step, world: World) => string | null,
  setUp?: (world: World) => void,
): Promise<{ world: World; violation: string | null }> {
  const clock = { now: new Date(START) };
  const db = new FakeDb({ now: () => clock.now });
  const client = db.client;
  const world: World = { clock, db, steps: [] };
  setUp?.(world);

  for (const [index, command] of list.entries()) {
    const now = new Date(clock.now);
    // `upsertBusiness` and `logActivity` read the system clock.
    jest.setSystemTime(now);
    const before = readState(db);
    const found =
      'business' in command
        ? (before.bundles.find(
            (bundle) => bundle.business.domain === DOMAINS[command.business],
          ) ?? null)
        : null;
    const id = found?.business.id ?? null;
    const contactAt = (position: number) =>
      found && found.contacts.length
        ? found.contacts[position % found.contacts.length]
        : null;
    const hunterCalls: HunterCall[] = [];
    let error: unknown = null;
    let ran = true;

    const hunterFor = (
      command: Extract<Command, { op: 'findEmail' | 'findDecisionMakers' }>,
    ): HunterClient => {
      const about = (kind: HunterCall['kind'], contact = false) => {
        const current = bundleOf(readState(db), id);
        hunterCalls.push({
          at: now,
          businessId: id,
          businessStatus: current?.business.status ?? null,
          contactOptedOut:
            contact && command.op === 'findEmail'
              ? (current?.contacts.find(
                  (row) => row.id === contactAt(command.contact)?.id,
                )?.opted_out ?? null)
              : null,
          kind,
        });
      };
      return {
        account: async () => ({
          resetDate: null,
          searchesRemaining: null,
          verificationsRemaining: null,
        }),
        findEmail: async ({ domain, firstName }) => {
          about('findEmail', true);
          return command.op === 'findEmail' && command.found
            ? {
                credits: 1,
                email: `${firstName.toLowerCase()}@${domain}`,
                found: true,
                score: command.score,
                verification: null,
              }
            : { claimed: false, credits: 0, found: false };
        },
        searchDomain: async ({ domain, limit }) => {
          about('searchDomain');
          const people =
            command.op === 'findDecisionMakers'
              ? PEOPLE.slice(0, Math.min(command.people, limit)).map(
                  (person, position) => ({
                    confidence: 96 - position * 30,
                    email: `${person.first.toLowerCase()}@${domain}`,
                    firstName: person.first,
                    lastName: person.last,
                    linkedin: position === 0 ? PROFILES[0] : null,
                    position: position === 0 ? 'CTO' : 'Engineering Manager',
                    sources: [`https://${domain}/team`],
                    verification: null,
                  }),
                )
              : [];
          return { credits: people.length, people };
        },
        verifyEmail: async () => {
          about('verifyEmail', true);
          return command.op === 'findEmail'
            ? {
                credits: 0.5,
                done: true,
                score: command.valid ? 97 : 10,
                status: command.valid ? 'valid' : 'invalid',
              }
            : { credits: 0, done: false };
        },
      };
    };

    try {
      switch (command.op) {
        case 'advance':
          clock.now = new Date(clock.now.getTime() + command.ms);
          break;
        case 'syncAll':
          await syncAll(client, now);
          break;
        case 'freshness':
          await runFreshnessCheck(client, {
            fetchImpl: (async (input: RequestInfo | URL) => {
              const url = String(input);
              const position = [0, 1, 2].find((candidate) =>
                DOMAINS.some(
                  (_domain, owner) => postingUrl(owner, candidate) === url,
                ),
              );
              return pageFor(command.pages[position ?? 0]);
            }) as typeof fetch,
            now,
            sameHostDelayMs: 0,
          });
          break;
        case 'upsertBusiness':
          await upsertBusiness(
            client,
            {
              domain: DOMAINS[command.business],
              name: command.business === 0 ? command.name : 'Beta',
            },
            'task',
          );
          break;
        default: {
          if (!id || !found) {
            ran = false;
            break;
          }
          const open = openAction(found.actions);
          switch (command.op) {
            case 'upsertJobPosting':
              await upsertJobPosting(
                client,
                {
                  business_id: id,
                  seen: command.seen,
                  source: 'other',
                  title: 'Développeur React Native',
                  url: postingUrl(command.business, command.url),
                },
                command.actor,
                now,
              );
              break;
            case 'upsertContact': {
              const person = PEOPLE[command.person];
              const spell = (value: string) =>
                command.upperCase ? value.toUpperCase() : value;
              await upsertContact(
                client,
                {
                  business_id: id,
                  email: command.email
                    ? `${person.first.toLowerCase()}@${DOMAINS[command.business]}`
                    : undefined,
                  first_name: spell(person.first),
                  is_primary: command.isPrimary,
                  last_name: spell(person.last),
                  linkedin_url:
                    command.profile === null
                      ? undefined
                      : PROFILES[command.profile],
                  source_url: `https://${DOMAINS[command.business]}/team`,
                  title: 'CTO',
                },
                command.source,
                now,
              );
              break;
            }
            case 'setBusinessAction':
              await setBusinessAction(
                client,
                {
                  business_id: id,
                  draft_body: DRAFTS[command.text],
                  draft_subject: command.subject
                    ? 'Renfort React Native'
                    : null,
                  signal: 'Offre en ligne depuis 12 jours',
                },
                now,
              );
              break;
            case 'markDone':
              if (!open) ran = false;
              else await markDone(client, id, open.id, now);
              break;
            case 'saveDraft':
              if (!open) ran = false;
              else {
                await saveDraft(
                  client,
                  id,
                  open.id,
                  {
                    body: DRAFTS[command.text],
                    subject:
                      command.subject === 'none'
                        ? null
                        : 'Objet écrit à la main',
                  },
                  now,
                );
              }
              break;
            case 'snooze':
              if (!open) ran = false;
              else await snooze(client, id, open.id, command.weeks, now);
              break;
            case 'markReplied':
              await markReplied(client, id, now);
              break;
            case 'bookCall':
              await bookCall(client, id, now);
              break;
            case 'markCustomer':
              await markCustomer(client, id, now);
              break;
            case 'reopen':
              await reopen(client, id, now);
              break;
            case 'syncBusiness':
              await syncBusiness(client, id, now);
              break;
            case 'disqualify':
              await disqualify(client, id, 'Hors cible', now);
              break;
            case 'changeStatus':
              await changeStatus(client, id, command.to, now);
              break;
            case 'saveNote':
              await saveNote(
                client,
                id,
                {
                  note: 'Rappeler après le salon',
                  remindAt:
                    command.remindInDays === null ||
                    (command.form && found.business.status !== 'in_discussion')
                      ? null
                      : new Date(now.getTime() + command.remindInDays * DAY_MS)
                          .toISOString()
                          .slice(0, 10),
                },
                now,
              );
              break;
            case 'optOut': {
              const contact = contactAt(command.contact);
              if (!contact) ran = false;
              else await optOutContact(client, contact.id, now);
              break;
            }
            case 'setPrimary': {
              const contact = contactAt(command.contact);
              if (!contact) ran = false;
              else await setPrimaryContact(client, contact.id, now);
              break;
            }
            case 'findEmail': {
              const contact = contactAt(command.contact);
              if (!contact) ran = false;
              else {
                await findContactEmail(client, contact.id, 'task', {
                  hunter: hunterFor(command),
                  now,
                });
              }
              break;
            }
            case 'findDecisionMakers':
              await findDecisionMakers(client, id, 'task', {
                hunter: hunterFor(command),
                now,
              });
              break;
          }
        }
      }
    } catch (caught) {
      error = caught;
    }

    const after = readState(db);
    const step: Step = {
      after,
      before,
      businessId:
        id ??
        ('business' in command
          ? (after.bundles.find(
              (bundle) => bundle.business.domain === DOMAINS[command.business],
            )?.business.id ?? null)
          : null),
      command,
      error,
      hunterCalls,
      index,
      now,
      ran,
    };
    world.steps.push(step);
    const violation = afterStep?.(step, world) ?? null;
    if (violation) {
      return {
        violation: `step ${index} (${JSON.stringify(command)}): ${violation}`,
        world,
      };
    }
  }
  return { violation: null, world };
}

export const isRefusal = (error: unknown) => error instanceof BusinessError;

/** Only `Date` is faked, so `await` and fast-check keep working. */
export function freezeDateOnly() {
  jest.useFakeTimers({
    doNotFake: [
      'hrtime',
      'nextTick',
      'performance',
      'queueMicrotask',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'requestIdleCallback',
      'cancelIdleCallback',
      'setImmediate',
      'clearImmediate',
      'setInterval',
      'clearInterval',
      'setTimeout',
      'clearTimeout',
    ],
    now: START,
  });
}
