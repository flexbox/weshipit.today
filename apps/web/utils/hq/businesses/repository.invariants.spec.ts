/** @jest-environment node */
import fc from 'fast-check';
import { betCounters } from './bet';
import { type Business, type BusinessContact, DAY_MS } from './model';
import {
  type BusinessError,
  changeStatus,
  type Db,
  disqualify,
  loadBundle,
  markCustomer,
  markDone,
  markReplied,
  optOutContact,
  reopen,
  saveDraft,
  saveNote,
  setBusinessAction,
  setPrimaryContact,
  syncAll,
  syncBusiness,
  upsertBusiness,
  upsertContact,
  upsertJobPosting,
} from './repository';
import { type BusinessBundle, openAction, primaryContact } from './sync';
import { FakeDb } from './testing/fake-db';
import {
  BUDGET,
  HELD,
  INVARIANTS,
  type InvariantName,
  REFUTED,
} from './testing/invariants';
import {
  COMMAND_ARBITRARIES,
  commands,
  freezeDateOnly,
  readState,
  runWorld,
  START,
} from './testing/world';
import { viewOf } from './week';

// Exhaustive loops take seconds, and more when every project runs at once:
// the default of 5 s per test and per hook is too tight for them.
jest.setTimeout(60_000);

/**
 * The rules of the Businesses state machine, checked on generated sequences
 * of calls (the owner's buttons, the Monday task's tools, the daily jobs,
 * with time passing) against the in-memory database of `testing/fake-db.ts`.
 *
 * Nothing in this file is a proof: a generated sequence that finds nothing
 * says the rule held on the sequences tried. The rules a sequence breaks
 * are at the bottom, each with its shortest reproduction.
 *
 * To search longer: INVARIANT_RUNS=5000 npx jest repository.invariants
 */

const RUNS = Number(process.env.INVARIANT_RUNS ?? 400);
const SEED = 20261225;

beforeAll(() => {
  freezeDateOnly();
  process.env.HUNTER_MONTHLY_CREDIT_BUDGET = String(BUDGET);
  // Refusals of the database are part of the runs; keep the output quiet.
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterAll(() => {
  jest.useRealTimers();
  delete process.env.HUNTER_MONTHLY_CREDIT_BUDGET;
});

describe(`after every call of ${RUNS} generated sequences`, () => {
  const broken = new Map<InvariantName, string>();
  const seen = { calls: 0, refusals: 0, statuses: new Set<string>() };

  beforeAll(async () => {
    for (const list of fc.sample(commands(), { numRuns: RUNS, seed: SEED })) {
      await runWorld(list, (step) => {
        seen.calls += 1;
        if (step.error) seen.refusals += 1;
        for (const bundle of step.after.bundles) {
          seen.statuses.add(bundle.business.status);
        }
        for (const name of HELD) {
          if (broken.has(name)) continue;
          const message = INVARIANTS[name](step);
          if (message) {
            broken.set(
              name,
              `${message}\nafter ${JSON.stringify(list.slice(0, step.index + 1))}`,
            );
          }
        }
        return null;
      });
    }
  });

  it('the sequences reach every status, and refusals too', () => {
    expect([...seen.statuses].sort()).toEqual([
      'contacted',
      'customer',
      'disqualified',
      'in_discussion',
      'no_reply',
      'prospect',
    ]);
    expect(seen.calls).toBeGreaterThan(RUNS * 10);
    expect(seen.refusals).toBeGreaterThan(0);
  });

  it.each(HELD)('%s', (name) => {
    expect(broken.get(name)).toBeUndefined();
  });
});

describe('a call of the Monday task made twice', () => {
  const taskCall = fc.oneof(
    ...(
      [
        'upsertBusiness',
        'upsertJobPosting',
        'upsertContact',
        'setBusinessAction',
      ] as const
    ).map((name) => COMMAND_ARBITRARIES[name]),
  );

  it('changes nothing the second time: no duplicate, no new line in the history', async () => {
    let compared = 0;
    await fc.assert(
      fc.asyncProperty(
        commands({ maxLength: 15 }),
        taskCall,
        async (before, call) => {
          const { world } = await runWorld([...before, call, call]);
          const [first, second] = world.steps.slice(-2);
          // A call that was refused, or had no business to act on, proves nothing.
          if (!first.ran || first.error) return;
          compared += 1;
          expect(second.error).toBeNull();
          expect(second.after).toEqual(first.after);
        },
      ),
      { numRuns: 200, seed: SEED },
    );
    expect(compared).toBeGreaterThan(100);
  });
});

describe('"a failed line of history never blocks a click" (repository.ts:152)', () => {
  it('gives the same businesses, contacts, postings and actions with and without a history', async () => {
    for (const list of fc.sample(commands(), { numRuns: 60, seed: SEED + 1 })) {
      const withHistory = await runWorld(list);
      const without = await runWorld(list, undefined, (world) => {
        world.db.onWrite = (write) =>
          write.table === 'business_activities'
            ? { code: '57014', message: 'canceling statement due to timeout' }
            : null;
      });
      const last = (run: typeof withHistory) => {
        const { bundles, usage } = readState(run.world.db);
        return { bundles, usage };
      };
      expect(last(without)).toEqual(last(withHistory));
      expect(without.world.steps.map((step) => Boolean(step.error))).toEqual(
        withHistory.world.steps.map((step) => Boolean(step.error)),
      );
      expect(readState(without.world.db).activities).toEqual([]);
    }
  });
});

/* ------------------------------------------------------------------ */
/* Scenes for the reproductions below                                   */
/* ------------------------------------------------------------------ */

const day = (days: number) => new Date(START.getTime() + days * DAY_MS);

const BODY =
  'Bonjour, votre offre React Native est en ligne.\n\nDavid — weshipit.today';

interface Scene {
  db: FakeDb;
  client: Db;
  /** Moves the clock of the database and of `new Date()`. */
  at(moment: Date): Date;
  businessId: string;
  ada: BusinessContact;
  bundle(): Promise<BusinessBundle>;
  business(): Promise<Business>;
  addContact(
    first: string,
    more?: { email?: string; linkedin_url?: string; is_primary?: boolean },
  ): Promise<BusinessContact>;
}

/** A business as the Monday task leaves it: ready, with a draft for Ada. */
async function readyBusiness(): Promise<Scene> {
  const clock = { now: START };
  const db = new FakeDb({ now: () => clock.now });
  const client = db.client;
  const at = (moment: Date) => {
    clock.now = moment;
    jest.setSystemTime(moment);
    return moment;
  };
  at(START);
  const { business } = await upsertBusiness(client, {
    domain: 'alpha.example',
    name: 'Alpha',
  });
  const businessId = business.id;
  await upsertJobPosting(
    client,
    {
      business_id: businessId,
      seen: 'live',
      source: 'other',
      title: 'Développeur React Native',
      url: 'https://jobs.example/alpha/react-native',
    },
    'task',
    START,
  );
  const addContact: Scene['addContact'] = async (first, more = {}) =>
    (
      await upsertContact(
        client,
        {
          business_id: businessId,
          first_name: first,
          last_name: 'Stone',
          source_url: 'https://alpha.example/team',
          ...more,
        },
        'web',
        clock.now,
      )
    ).contact;
  const ada = await addContact('Ada', { email: 'ada@alpha.example' });
  await setBusinessAction(
    client,
    {
      business_id: businessId,
      draft_body: BODY,
      draft_subject: 'Renfort React Native',
      signal: 'Offre en ligne depuis 12 jours',
    },
    START,
  );
  const bundle = async () =>
    (await loadBundle(client, businessId)) as BusinessBundle;
  return {
    ada,
    addContact,
    at,
    bundle,
    business: async () => (await bundle()).business,
    businessId,
    client,
    db,
  };
}

const openOf = async (scene: Scene) =>
  openAction((await scene.bundle()).actions);

/** Marks the open action done at `moment`. */
async function done(scene: Scene, moment: Date) {
  const open = await openOf(scene);
  if (!open) throw new Error('nothing open');
  await markDone(scene.client, scene.businessId, open.id, scene.at(moment));
}

/** First message on day 0, follow-ups on days 8 and 23. */
async function followedUpTwice(scene: Scene) {
  await done(scene, day(0));
  await done(scene, day(8));
  await done(scene, day(23));
}

describe('the list of refuted rules', () => {
  it('is the one this file reproduces', () => {
    expect([...REFUTED].sort()).toEqual([
      'a business with contacts keeps a primary one',
      'a contacted business with nothing open is waiting for the 14 days',
      'a draft HQ wrote greets the contact it is addressed to',
      'a follow-up answers a first message marked done',
      'a refused call changes nothing',
      'an open LinkedIn message has no subject',
      'disqualified_reason is set exactly when disqualified',
      'follow-up 2 only after follow-up 1 of the same round',
      'no open message targets an opted-out contact',
      'remind_at is only kept in discussion',
      'the Monday task never changes a business set aside',
      'the status menu lands on the status picked',
    ]);
  });
});

/**
 * Each `it.failing` states the rule and fails today on the shortest
 * sequence found. When the code is fixed the test turns red: make it a
 * plain `it`, and move the rule from REFUTED to the generated runs.
 */
describe('counterexamples', () => {
  /**
   * REFUTED: 'the status menu lands on the status picked'.
   * `changeStatus` keeps the old `contacted_at` (repository.ts:1170), so the
   * sync that ends the same call still sees two follow-ups and 14 days of
   * silence, and closes the business again.
   * Reachable from the page of a business without reply or a customer:
   * "Changer le statut" → "Contactée". Impact: the menu does nothing but add
   * two lines to the history; a new round needs "Rouvrir" first.
   */
  it.failing(
    '"Contactée" picked by hand on a business closed without reply stays',
    async () => {
      const scene = await readyBusiness();
      await followedUpTwice(scene);
      await syncAll(scene.client, scene.at(day(40)));
      expect((await scene.business()).status).toBe('no_reply');

      await changeStatus(
        scene.client,
        scene.businessId,
        'contacted',
        scene.at(day(41)),
      );

      expect((await scene.business()).status).toBe('contacted');
    },
  );

  /**
   * REFUTED: 'a refused call changes nothing'.
   * `upsertContact` demotes the primary contact, then inserts; when the
   * insert breaks the unique index on LinkedIn profiles the call answers a
   * refusal and the demotion stays (repository.ts:427-446, 473-478).
   * Reachable from the Monday task (upsert_business_contact with
   * is_primary) and from the contact form of the page. Impact: the business
   * has no primary contact; a contacted one loses its follow-up at the next
   * sync and is never closed (see the next reproduction).
   */
  it.failing(
    'a contact refused for a LinkedIn profile already taken leaves the primary contact alone',
    async () => {
      const scene = await readyBusiness();
      const profile = 'https://www.linkedin.com/in/shared-profile';
      await scene.addContact('Ben', { linkedin_url: profile });

      const refusal = await scene
        .addContact('Cleo', { is_primary: true, linkedin_url: profile })
        .catch((error: BusinessError) => error);

      expect((refusal as BusinessError).name).toBe('BusinessError');
      expect(primaryContact((await scene.bundle()).contacts)?.first_name).toBe(
        'Ada',
      );
    },
  );

  /**
   * REFUTED: 'a business with contacts keeps a primary one'.
   * `is_primary: false` on the only primary contact is applied as asked
   * (repository.ts:417-418, 463). Reachable from the Monday task only: the
   * form of the page never sends `is_primary`. Impact: as above.
   */
  it.failing(
    'the Monday task cannot leave a business without a primary contact',
    async () => {
      const scene = await readyBusiness();

      await scene.addContact('Ada', { is_primary: false });

      expect(primaryContact((await scene.bundle()).contacts)).not.toBeNull();
    },
  );

  /**
   * REFUTED: 'a contacted business with nothing open is waiting for the 14
   * days'. A primary contact without email or LinkedIn gives no next action
   * at all (next-action.ts:100-101), before the test that closes a round.
   * Reachable from the page of a contacted business: "Rendre principal" on
   * a contact with neither. Impact: the follow-up is cancelled, the
   * business leaves the Monday session, shows as "waiting" on the board and
   * is never closed as "no reply", so it never counts in the bet either.
   */
  it.failing(
    'a contacted business is followed up or closed, whoever its primary contact is',
    async () => {
      const scene = await readyBusiness();
      await done(scene, day(0));
      const ben = await scene.addContact('Ben');

      await setPrimaryContact(scene.client, ben.id, scene.at(day(1)));
      await syncAll(scene.client, scene.at(day(400)));

      const bundle = await scene.bundle();
      expect(viewOf(bundle, day(400)).group).not.toBe('waiting');
    },
  );

  /**
   * REFUTED: 'no open message targets an opted-out contact'.
   * The draft of a spotted business is kept when its contact can no longer
   * be reached, without a look at who it was written for (sync.ts:142-144).
   * Needs the Monday task to demote the contact first (is_primary: false),
   * then the owner to click "Ne plus contacter". Impact: low, the draft
   * cannot be marked done (repository.ts:959), but it stays open with the
   * name of someone who said no.
   */
  it.failing(
    '"Ne plus contacter" cancels the draft written for that contact',
    async () => {
      const scene = await readyBusiness();
      await scene.addContact('Ada', { is_primary: false });

      await optOutContact(scene.client, scene.ada.id, scene.at(day(1)));

      expect(await openOf(scene)).toBeNull();
    },
  );

  /**
   * REFUTED: 'a draft HQ wrote greets the contact it is addressed to'.
   * HQ recognises its own follow-up text by rebuilding it with the first
   * name of the primary contact of today (sync.ts:196-216). Once the
   * primary contact changes, the old text no longer matches, counts as
   * written by hand and is kept, while the target is updated.
   * Reachable from the page: "Rendre principal" on another contact while a
   * follow-up is open. Impact: a draft that says "Bonjour Ada," addressed
   * to Ben, ready to send.
   */
  it.failing(
    'HQ’s own follow-up follows a change of primary contact',
    async () => {
      const scene = await readyBusiness();
      await done(scene, day(0));
      const ben = await scene.addContact('Ben', { email: 'ben@alpha.example' });

      await setPrimaryContact(scene.client, ben.id, scene.at(day(1)));

      const open = await openOf(scene);
      expect(open?.contact_id).toBe(ben.id);
      expect(open?.draft_body).toMatch(/^Bonjour Ben,/);
    },
  );

  /**
   * REFUTED: "a draft … edited by hand is never replaced" (sync.ts:210-211).
   * Only the body says whether a follow-up is still HQ's own text; a
   * subject edited over an untouched body is put back by the next sync.
   * Reachable from the session: edit the subject of a follow-up, click
   * "Enregistrer", come back the next day (the daily job syncs). Impact:
   * the edit is lost without a word.
   */
  it.failing('a subject edited by hand survives the daily sync', async () => {
    const scene = await readyBusiness();
    await done(scene, day(0));
    const open = await openOf(scene);
    await saveDraft(
      scene.client,
      scene.businessId,
      open?.id ?? '',
      { body: open?.draft_body ?? '', subject: 'Un objet écrit à la main' },
      scene.at(day(1)),
    );

    await syncAll(scene.client, scene.at(day(2)));

    expect((await openOf(scene))?.draft_subject).toBe(
      'Un objet écrit à la main',
    );
  });

  /**
   * REFUTED: 'an open LinkedIn message has no subject'
   * (repository.ts:526 writes null for one). The sync that moves a draft
   * from email to LinkedIn changes the channel and nothing else
   * (sync.ts:182-184). Reachable from the page or the Monday task: a new
   * primary contact with LinkedIn only. Impact: none seen, the screens hide
   * the subject of a LinkedIn message; the column just isn't what
   * `setBusinessAction` promises.
   */
  it.failing(
    'a draft that moves to LinkedIn loses its email subject',
    async () => {
      const scene = await readyBusiness();

      await scene.addContact('Cleo', {
        is_primary: true,
        linkedin_url: 'https://www.linkedin.com/in/cleo-stone',
      });

      const open = await openOf(scene);
      expect(open?.channel).toBe('linkedin');
      expect(open?.draft_subject).toBeNull();
    },
  );

  /**
   * REFUTED: 'disqualified_reason is set exactly when disqualified'.
   * `markCustomer` leaves the reason in place (repository.ts:1091); the
   * database only checks the other direction. Reachable from the page of a
   * business set aside: "Changer le statut" → "Cliente". Impact: a stale
   * reason on a customer, shown nowhere today.
   */
  it.failing(
    'a business that is no longer set aside has no reason left',
    async () => {
      const scene = await readyBusiness();
      await disqualify(
        scene.client,
        scene.businessId,
        'Hors cible',
        scene.at(day(1)),
      );

      await markCustomer(scene.client, scene.businessId, scene.at(day(2)));

      expect((await scene.business()).disqualified_reason).toBeNull();
    },
  );

  /**
   * REFUTED: 'remind_at is only kept in discussion'.
   * `changeStatus` does not clear the date (repository.ts:1165-1174), when
   * `markCustomer`, `disqualify` and `reopen` do. Reachable from the page:
   * a business in discussion with a reminder, "Changer le statut" →
   * "Contactée", then "A répondu" weeks later. Impact: the old reminder
   * comes back, due at once, for a date picked in another conversation.
   */
  it.failing(
    'a reminder date does not outlive the discussion it was set in',
    async () => {
      const scene = await readyBusiness();
      await done(scene, day(0));
      await markReplied(scene.client, scene.businessId, scene.at(day(3)));
      await saveNote(
        scene.client,
        scene.businessId,
        { note: null, remindAt: '2026-03-20' },
        scene.at(day(3)),
      );

      await changeStatus(
        scene.client,
        scene.businessId,
        'contacted',
        scene.at(day(4)),
      );
      expect((await scene.business()).remind_at).toBeNull();
    },
  );

  it('…and comes back as a reminder already late when the business replies again', async () => {
    const scene = await readyBusiness();
    await done(scene, day(0));
    await markReplied(scene.client, scene.businessId, scene.at(day(3)));
    await saveNote(
      scene.client,
      scene.businessId,
      { note: null, remindAt: '2026-03-20' },
      scene.at(day(3)),
    );
    await changeStatus(
      scene.client,
      scene.businessId,
      'contacted',
      scene.at(day(4)),
    );

    await markReplied(scene.client, scene.businessId, scene.at(day(90)));

    const open = await openOf(scene);
    expect(open?.kind).toBe('reminder');
    expect(new Date(open?.due_at ?? 0).getTime()).toBeLessThan(
      day(90).getTime(),
    );
  });

  /**
   * REFUTED: 'a follow-up answers a first message marked done'.
   * "Contactée" picked by hand starts the round now and plans a follow-up
   * (repository.ts:1170), with HQ's text: "Je reviens vers vous au sujet de
   * mon message de la semaine dernière", subject "Re: …".
   * Reachable from the page of a spotted business; it is what the menu is
   * for when the message left outside HQ. Impact: the draft the task wrote
   * is cancelled, no message is in the history, and the bet does not count
   * the business as contacted (bet.ts:98-102).
   */
  it.failing(
    'a business contacted by hand counts as contacted in the bet',
    async () => {
      const scene = await readyBusiness();

      await changeStatus(
        scene.client,
        scene.businessId,
        'contacted',
        scene.at(day(1)),
      );

      const { activities, bundles } = readState(scene.db);
      expect((await openOf(scene))?.kind).toBe('follow_up_1');
      expect(
        betCounters({
          activities,
          businesses: bundles.map((bundle) => bundle.business),
          now: day(1),
        }).contacted,
      ).toBe(1);
    },
  );

  /**
   * REFUTED: 'follow-up 2 only after follow-up 1 of the same round'.
   * A round counts the messages marked done up to one second before
   * `contacted_at` (sync.ts:76). A follow-up done within that second
   * belongs to the round before, and is counted in the new one.
   * Needs three calls inside one second: not reachable by hand, only by a
   * script on the actions route. Impact: the new round starts at its second
   * follow-up.
   */
  it.failing(
    'a new round starts with follow-up 1, however fast it starts',
    async () => {
      const scene = await readyBusiness();
      await done(scene, day(0));
      await done(scene, day(8));

      await changeStatus(
        scene.client,
        scene.businessId,
        'prospect',
        scene.at(day(8)),
      );
      await changeStatus(
        scene.client,
        scene.businessId,
        'contacted',
        scene.at(new Date(day(8).getTime() + 400)),
      );

      expect((await openOf(scene))?.kind).toBe('follow_up_1');
    },
  );

  /**
   * REFUTED: "a business only shows in the Monday session once the
   * research is done" (readiness.ts:11-14) is a rule of the screens only.
   * `markDone` checks the contact and the body (repository.ts:957-965), not
   * what `missingPieces` lists: here the only posting has expired, the
   * business is back "en préparation" with no "Fait" button, and the call
   * passes all the same.
   * Reachable by a hand-made request, or by a card left open in a tab while
   * the posting expires. Impact: a business contacted, and counted in the
   * bet, on a reason that no longer holds.
   */
  it.failing(
    'a first message is only marked done while the business is ready',
    async () => {
      const scene = await readyBusiness();
      await upsertJobPosting(
        scene.client,
        {
          business_id: scene.businessId,
          seen: 'expired',
          source: 'other',
          title: 'Développeur React Native',
          url: 'https://jobs.example/alpha/react-native',
        },
        'task',
        scene.at(day(2)),
      );
      expect(viewOf(await scene.bundle(), day(2)).group).toBe('preparing');

      await expect(done(scene, day(2))).rejects.toThrow();
    },
  );

  /**
   * REFUTED: 'the Monday task never changes a business set aside'.
   * The task is told to leave it ("Écartée ou contact opposé : ignorée",
   * docs/hq/businesses-journal.md:140; mcp-server.ts:52). Only
   * `setBusinessAction` and the two Hunter calls check the status.
   * `upsertBusiness`, `upsertJobPosting` and `upsertContact` write, and
   * `upsert_business` says "écartée" in its answer after having written
   * (mcp-server.ts:268-271).
   * Reachable by the Monday task only, when it does not follow its
   * instructions. Impact: a business the owner set aside is renamed, gets
   * postings and contacts, and its primary contact is replaced.
   */
  it.failing(
    'a business set aside is left as it is by the calls of the Monday task',
    async () => {
      const scene = await readyBusiness();
      await disqualify(
        scene.client,
        scene.businessId,
        'pas de mobile',
        scene.at(day(1)),
      );
      const before = await scene.bundle();
      scene.at(day(3));

      await upsertBusiness(scene.client, {
        domain: 'alpha.example',
        headcount: 40,
        name: 'Alpha SAS',
      });
      await upsertJobPosting(
        scene.client,
        {
          business_id: scene.businessId,
          seen: 'live',
          source: 'other',
          title: 'Lead React Native',
          url: 'https://jobs.example/alpha/lead',
        },
        'task',
        day(3),
      );
      await scene.addContact('Ben', {
        email: 'ben@alpha.example',
        is_primary: true,
      });

      expect(await scene.bundle()).toEqual(before);
    },
  );

  /**
   * A consequence of the same hole, on the rule "a contact who opted out
   * blocks every next step" (journal R2): the task names another primary
   * contact, and "Rouvrir", refused until then (repository.ts:1117), passes.
   * The contact who opted out is not written to: the business comes back
   * with the new one. Stated as it behaves today; whether the owner wants
   * it is theirs to say.
   */
  it('…and after an opt-out, a new primary contact from the task lets "Rouvrir" pass', async () => {
    const scene = await readyBusiness();
    await optOutContact(scene.client, scene.ada.id, scene.at(day(1)));
    await expect(
      reopen(scene.client, scene.businessId, scene.at(day(2))),
    ).rejects.toThrow();

    await scene.addContact('Ben', {
      email: 'ben@alpha.example',
      is_primary: true,
    });
    await reopen(scene.client, scene.businessId, scene.at(day(3)));

    const bundle = await scene.bundle();
    expect(bundle.business.status).toBe('prospect');
    expect(primaryContact(bundle.contacts)?.first_name).toBe('Ben');
    expect(
      bundle.contacts.find((contact) => contact.first_name === 'Ada'),
    ).toMatchObject({ is_primary: false, opted_out: true });
  });
});

/* ------------------------------------------------------------------ */
/* A call cut off between two writes                                    */
/* ------------------------------------------------------------------ */

/**
 * "A write that failed halfway is repaired by computing it again"
 * (next-action.ts:15-17, sync.ts:17-21). Each call below is run once whole,
 * then once per write it makes, with that write refused by the database.
 * The daily `syncAll` then runs. The rule holds when the business ends up
 * as before the call, or as after the whole call.
 */
describe('a call cut off between two writes, then the daily sync', () => {
  interface Cut {
    name: string;
    build(scene: Scene): Promise<void>;
    act(scene: Scene): Promise<unknown>;
  }

  const CUTS: Cut[] = [
    {
      act: (scene) => done(scene, day(1)),
      build: async () => undefined,
      name: 'markDone, first message',
    },
    {
      act: (scene) => done(scene, day(8)),
      build: (scene) => done(scene, day(0)),
      name: 'markDone, follow-up 1',
    },
    {
      act: (scene) =>
        disqualify(
          scene.client,
          scene.businessId,
          'Hors cible',
          scene.at(day(1)),
        ),
      build: async () => undefined,
      name: 'disqualify',
    },
    {
      act: (scene) =>
        markReplied(scene.client, scene.businessId, scene.at(day(2))),
      build: (scene) => done(scene, day(0)),
      name: 'markReplied',
    },
    {
      act: (scene) =>
        markCustomer(scene.client, scene.businessId, scene.at(day(2))),
      build: (scene) => done(scene, day(0)),
      name: 'markCustomer',
    },
    {
      act: (scene) => reopen(scene.client, scene.businessId, scene.at(day(2))),
      build: (scene) =>
        disqualify(
          scene.client,
          scene.businessId,
          'Hors cible',
          scene.at(day(1)),
        ),
      name: 'reopen',
    },
    {
      act: (scene) =>
        changeStatus(
          scene.client,
          scene.businessId,
          'contacted',
          scene.at(day(1)),
        ),
      build: async () => undefined,
      name: 'changeStatus to contacted',
    },
    {
      act: (scene) =>
        optOutContact(scene.client, scene.ada.id, scene.at(day(1))),
      build: async () => undefined,
      name: 'optOutContact, primary contact',
    },
    {
      act: async (scene) => {
        const ben = (await scene.bundle()).contacts.find(
          (contact) => contact.first_name === 'Ben',
        );
        await setPrimaryContact(scene.client, ben?.id ?? '', scene.at(day(1)));
      },
      build: async (scene) => {
        await scene.addContact('Ben', { email: 'ben@alpha.example' });
      },
      name: 'setPrimaryContact',
    },
    {
      act: (scene) =>
        scene.addContact('Ben', {
          email: 'ben@alpha.example',
          is_primary: true,
        }),
      build: async () => undefined,
      name: 'upsertContact, new primary contact',
    },
  ];

  /** What a business amounts to, without ids and dates. */
  const shape = async (scene: Scene) => {
    const { actions, business, contacts } = await scene.bundle();
    const name = (id: string | null) =>
      contacts.find((contact) => contact.id === id)?.first_name ?? null;
    return {
      actions: actions
        .map((action) => ({
          for: name(action.contact_id),
          kind: action.kind,
          state: action.done_at
            ? 'done'
            : action.cancelled_at
              ? 'cancelled'
              : 'open',
        }))
        .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))),
      contacted: business.contacted_at !== null,
      contacts: contacts
        .map((contact) => ({
          name: contact.first_name,
          optedOut: contact.opted_out,
          primary: contact.is_primary,
        }))
        .sort((a, b) => a.name.localeCompare(b.name)),
      reason: business.disqualified_reason,
      status: business.status,
    };
  };

  const REFUSED = { code: '08006', message: 'connection failure' };

  /** Runs every cut and lists the ones the daily sync does not settle. */
  async function unsettled(): Promise<string[]> {
    const found: string[] = [];
    for (const cut of CUTS) {
      const untouched = await readyBusiness();
      await cut.build(untouched);
      await syncAll(untouched.client, untouched.at(day(9)));
      const rolledBack = JSON.stringify(await shape(untouched));

      const whole = await readyBusiness();
      await cut.build(whole);
      whole.db.writes.length = 0;
      await cut.act(whole);
      const writes = [...whole.db.writes];
      await syncAll(whole.client, whole.at(day(9)));
      const finished = JSON.stringify(await shape(whole));

      for (const [position, write] of writes.entries()) {
        // A failed line of history never stops a call: not a cut.
        if (write.table === 'business_activities') continue;
        const scene = await readyBusiness();
        await cut.build(scene);
        let count = 0;
        scene.db.onWrite = () => {
          count += 1;
          return count === position + 1 ? REFUSED : null;
        };
        await cut.act(scene).catch(() => undefined);
        scene.db.onWrite = null;
        await syncAll(scene.client, scene.at(day(9)));
        const settled = JSON.stringify(await shape(scene));
        if (settled !== rolledBack && settled !== finished) {
          found.push(
            `${cut.name}: cut at write ${position + 1} of ${writes.length} (${write.op} ${write.table})`,
          );
        }
      }
    }
    return found;
  }

  /**
   * REFUTED. Not reachable on demand: it takes a database error between
   * two writes of one request. The eight cuts in the snapshot below are
   * never repaired. They are of five kinds:
   * - the first message marked done, the business still "spotted": it goes
   *   back to "en préparation", and the Monday task writes it a new first
   *   message;
   * - a business closed (set aside, customer, primary contact opted out),
   *   its open action not cancelled: `syncAll` only reads active businesses
   *   (repository.ts:230), so the action stays open for good;
   * - a contact opted out, the business not set aside: the business stays
   *   active with nobody to write to;
   * - a business reopened, its cancelled draft not brought back;
   * - the primary contact demoted, the new one not written: the business
   *   has contacts and no primary one.
   */
  it.failing('every cut is rolled back or finished', async () => {
    expect(await unsettled()).toEqual([]);
  });

  it('the cuts that stay broken today', async () => {
    expect(await unsettled()).toMatchInlineSnapshot(`
      Array [
        "markDone, first message: cut at write 2 of 5 (update businesses)",
        "disqualify: cut at write 3 of 3 (update business_actions)",
        "markCustomer: cut at write 3 of 3 (update business_actions)",
        "reopen: cut at write 3 of 3 (update business_actions)",
        "optOutContact, primary contact: cut at write 2 of 4 (update businesses)",
        "optOutContact, primary contact: cut at write 4 of 4 (update business_actions)",
        "setPrimaryContact: cut at write 2 of 3 (update business_contacts)",
        "upsertContact, new primary contact: cut at write 2 of 3 (insert business_contacts)",
      ]
    `);
  });
});

describe('ids the route lets through and PostgreSQL refuses', () => {
  /**
   * REFUTED: "an id the route accepted is one the database can look up".
   * `uuid` in schemas.ts:64-66 is 36 characters among hex digits and
   * dashes, so 36 dashes pass. PostgreSQL then refuses the comparison
   * (22P02) and the caller gets a raw error instead of "Entreprise
   * introuvable". Only by a hand-made request. Impact: a generic error
   * message.
   */
  it.failing(
    'an unknown id is "not found", never a database error',
    async () => {
      const scene = await readyBusiness();
      await expect(
        loadBundle(scene.client, '-'.repeat(36)),
      ).resolves.toBeNull();
    },
  );

  it('a well-formed unknown id is "not found"', async () => {
    const scene = await readyBusiness();
    await expect(
      loadBundle(scene.client, '00000000-0000-4000-8000-999999999999'),
    ).resolves.toBeNull();
    await expect(
      syncBusiness(scene.client, '00000000-0000-4000-8000-999999999999'),
    ).resolves.toBeUndefined();
  });
});
