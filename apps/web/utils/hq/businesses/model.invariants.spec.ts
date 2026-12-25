/** @jest-environment node */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  BOARD_COLUMN_LABELS,
  BOARD_COLUMNS,
  CLOSED_GROUPS,
  CLOSED_LABELS,
} from './board';
import {
  ACTION_KINDS,
  ACTIVITY_ACTORS,
  ACTIVITY_TYPES,
  ANGLE_LABELS,
  ANGLES,
  BUSINESS_STATUSES,
  CHANNELS,
  CONTACT_SOURCES,
  EMAIL_STATUSES,
  EXPIRED_REASON_LABELS,
  EXPIRED_REASONS,
  POSTING_SOURCES,
  POSTING_STATUSES,
  STATUS_LABELS,
} from './model';
import { FakeDb } from './testing/fake-db';

// Exhaustive loops take seconds, and more when every project runs at once:
// the default of 5 s per test and per hook is too tight for them.
jest.setTimeout(60_000);

/**
 * Two sources of truth that must agree: the lists of `model.ts` (which the
 * zod schemas and the screens are built from) and the CHECK constraints of
 * the migrations. A value in one and not in the other is either a write the
 * database refuses, or a row the code has no label for. Each list is
 * finite, so comparing them member by member is a proof for the files as
 * they stand.
 */

const MIGRATIONS = join(__dirname, '../../../supabase/migrations');
const SQL = readdirSync(MIGRATIONS)
  .filter((name) => name.endsWith('.sql'))
  .sort()
  .map((name) => readFileSync(join(MIGRATIONS, name), 'utf8'))
  .join('\n');

/** The body of `create table public.<name> ( … );`. */
function tableSql(name: string): string {
  const start = SQL.indexOf(`create table public.${name} (`);
  if (start === -1) throw new Error(`no table ${name}`);
  return SQL.slice(start, SQL.indexOf('\n);', start));
}

const values = (list: string) =>
  [...list.matchAll(/'([^']*)'/g)].map((match) => match[1]).sort();

/** `check (<column> in ('a', 'b'))` in the text given; the last one wins. */
function allowed(sql: string, column: string): string[] {
  const matches = [
    ...sql.matchAll(
      new RegExp(`check\\s*\\(\\s*${column} in \\(([^)]*)\\)`, 'g'),
    ),
  ];
  if (matches.length === 0) throw new Error(`no check on ${column}`);
  return values(matches[matches.length - 1][1]);
}

const sorted = (list: readonly string[]) => [...list].sort();

describe('model.ts and the CHECK constraints list the same values', () => {
  it.each([
    [
      'businesses.status',
      BUSINESS_STATUSES,
      allowed(tableSql('businesses'), 'status'),
    ],
    [
      'business_job_postings.source',
      POSTING_SOURCES,
      allowed(tableSql('business_job_postings'), 'source'),
    ],
    [
      'business_job_postings.status',
      POSTING_STATUSES,
      allowed(tableSql('business_job_postings'), 'status'),
    ],
    [
      'business_job_postings.expired_reason',
      EXPIRED_REASONS,
      allowed(tableSql('business_job_postings'), 'expired_reason'),
    ],
    [
      'business_contacts.email_status',
      EMAIL_STATUSES,
      allowed(tableSql('business_contacts'), 'email_status'),
    ],
    [
      'business_contacts.source',
      CONTACT_SOURCES,
      allowed(tableSql('business_contacts'), 'source'),
    ],
    [
      'business_actions.kind',
      ACTION_KINDS,
      allowed(tableSql('business_actions'), 'kind'),
    ],
    [
      'business_actions.channel',
      CHANNELS,
      allowed(tableSql('business_actions'), 'channel'),
    ],
    // Redefined by 20261224120000_hq_hunter_domain_search.sql: the last one counts.
    ['business_activities.type', ACTIVITY_TYPES, allowed(SQL, 'type')],
    [
      'business_activities.actor',
      ACTIVITY_ACTORS,
      allowed(tableSql('business_activities'), 'actor'),
    ],
  ])('%s', (_column, fromModel, fromSql) => {
    expect(sorted(fromModel)).toEqual(fromSql);
  });

  it('the email statuses without an address are the two the CHECK names', () => {
    // check ((email is null) = (email_status in ('not_found', 'none')))
    const match = /\(email is null\) = \(email_status in \(([^)]*)\)\)/.exec(
      SQL,
    );
    expect(values(match?.[1] ?? '')).toEqual(['none', 'not_found']);
    // next-action.ts:61-62 treats the other two as "has an email".
    expect(
      sorted(
        EMAIL_STATUSES.filter(
          (status) => !['none', 'not_found'].includes(status),
        ),
      ),
    ).toEqual(['found_unverified', 'verified']);
  });

  it('the domain pattern of schemas.ts is the one of the CHECK, character for character', () => {
    const fromSql = /check \(domain ~ '([^']+)'\)/.exec(SQL)?.[1];
    const source = readFileSync(join(__dirname, 'schemas.ts'), 'utf8');
    const fromSchema = /const DOMAIN =\s*\/(.+)\/;/.exec(source)?.[1];
    expect(fromSql).toBeDefined();
    // Both dialects read this pattern alike: classes, groups, ?, +, anchors.
    expect(fromSchema).toBe(fromSql);
  });
});

describe('every member has a label', () => {
  it.each([
    ['STATUS_LABELS', STATUS_LABELS, BUSINESS_STATUSES],
    ['EXPIRED_REASON_LABELS', EXPIRED_REASON_LABELS, EXPIRED_REASONS],
    ['ANGLE_LABELS', ANGLE_LABELS, ANGLES],
    ['BOARD_COLUMN_LABELS', BOARD_COLUMN_LABELS, BOARD_COLUMNS],
    ['CLOSED_LABELS', CLOSED_LABELS, CLOSED_GROUPS],
  ])('%s', (_name, labels, members) => {
    expect(sorted(Object.keys(labels))).toEqual(sorted(members));
    expect(
      Object.values(labels).every((label) => label.trim().length > 0),
    ).toBe(true);
  });
});

/**
 * The in-memory database of the invariant specs has to refuse what
 * PostgreSQL refuses, or the specs built on it prove nothing.
 */
describe('the in-memory database enforces the same lists', () => {
  const business = (db: FakeDb, more: Record<string, unknown> = {}) =>
    db.insert('businesses', [
      { domain: 'alpha.example', name: 'Alpha', ...more },
    ])[0].id;
  const contact = {
    first_name: 'Ada',
    last_name: 'Stone',
    source: 'web',
    source_url: 'https://alpha.example/team',
  };

  const cases: [
    string,
    readonly string[],
    (db: FakeDb, value: string) => void,
  ][] = [
    [
      'businesses.status',
      BUSINESS_STATUSES,
      (db, status) =>
        business(db, { disqualified_reason: 'Hors cible', status }),
    ],
    [
      'business_job_postings.source',
      POSTING_SOURCES,
      (db, source) =>
        db.insert('business_job_postings', [
          {
            business_id: business(db),
            source,
            title: 'Offre',
            url: 'https://jobs.example/1',
          },
        ]),
    ],
    [
      'business_job_postings.status',
      POSTING_STATUSES,
      (db, status) =>
        db.insert('business_job_postings', [
          {
            business_id: business(db),
            source: 'other',
            status,
            title: 'Offre',
            url: 'https://jobs.example/1',
          },
        ]),
    ],
    [
      'business_job_postings.expired_reason',
      EXPIRED_REASONS,
      (db, reason) =>
        db.insert('business_job_postings', [
          {
            business_id: business(db),
            expired_reason: reason,
            source: 'other',
            title: 'Offre',
            url: 'https://jobs.example/1',
          },
        ]),
    ],
    [
      'business_contacts.source',
      CONTACT_SOURCES,
      (db, source) =>
        db.insert('business_contacts', [
          { ...contact, business_id: business(db), source },
        ]),
    ],
    [
      'business_actions.kind',
      ACTION_KINDS,
      (db, kind) =>
        db.insert('business_actions', [
          {
            business_id: business(db),
            channel: kind === 'reminder' ? null : 'email',
            kind,
          },
        ]),
    ],
    [
      'business_actions.channel',
      CHANNELS,
      (db, channel) =>
        db.insert('business_actions', [
          { business_id: business(db), channel, kind: 'first_message' },
        ]),
    ],
    [
      'business_activities.type',
      ACTIVITY_TYPES,
      (db, type) =>
        db.insert('business_activities', [
          { actor: 'owner', business_id: business(db), type },
        ]),
    ],
    [
      'business_activities.actor',
      ACTIVITY_ACTORS,
      (db, actor) =>
        db.insert('business_activities', [
          { actor, business_id: business(db), type: 'note' },
        ]),
    ],
  ];

  it.each(cases)('%s', (_column, members, write) => {
    for (const member of members)
      expect(() => write(new FakeDb(), member)).not.toThrow();
    expect(() => write(new FakeDb(), 'not-in-the-list')).toThrow(
      /check constraint/,
    );
  });

  it('refuses a second open action, a second primary contact, a twin name, a shared profile, a twin URL and a twin domain', () => {
    const db = new FakeDb();
    const id = business(db);
    const duplicate = /duplicate key/;
    db.insert('business_actions', [
      { business_id: id, channel: 'email', kind: 'first_message' },
    ]);
    expect(() =>
      db.insert('business_actions', [
        { business_id: id, channel: 'email', kind: 'follow_up_1' },
      ]),
    ).toThrow(duplicate);
    // A done or cancelled action is outside the partial index.
    db.insert('business_actions', [
      {
        business_id: id,
        channel: 'email',
        done_at: '2026-03-02T09:00:00Z',
        kind: 'follow_up_1',
      },
    ]);

    db.insert('business_contacts', [
      {
        ...contact,
        business_id: id,
        is_primary: true,
        linkedin_url: 'https://www.linkedin.com/in/ada',
      },
    ]);
    expect(() =>
      db.insert('business_contacts', [
        { ...contact, business_id: id, first_name: 'Ben', is_primary: true },
      ]),
    ).toThrow(duplicate);
    expect(() =>
      db.insert('business_contacts', [
        { ...contact, business_id: id, first_name: 'ADA', last_name: 'stone' },
      ]),
    ).toThrow(duplicate);
    expect(() =>
      db.insert('business_contacts', [
        {
          ...contact,
          business_id: id,
          first_name: 'Cleo',
          linkedin_url: 'https://www.linkedin.com/in/ada',
        },
      ]),
    ).toThrow(duplicate);

    db.insert('business_job_postings', [
      {
        business_id: id,
        source: 'other',
        title: 'Offre',
        url: 'https://jobs.example/1',
      },
    ]);
    expect(() =>
      db.insert('business_job_postings', [
        {
          business_id: id,
          source: 'other',
          title: 'Offre',
          url: 'https://jobs.example/1',
        },
      ]),
    ).toThrow(duplicate);
    expect(() => business(db)).toThrow(duplicate);
  });

  it('refuses the rows the other CHECK constraints refuse', () => {
    const check = /check constraint/;
    expect(() => business(new FakeDb(), { status: 'disqualified' })).toThrow(
      check,
    );
    expect(() => business(new FakeDb(), { rn_confirmed: true })).toThrow(check);
    expect(() => business(new FakeDb(), { headcount: 0 })).toThrow(check);
    expect(() => business(new FakeDb(), { domain: 'Alpha.example' })).toThrow(
      check,
    );
    const db = new FakeDb();
    const id = business(db);
    expect(() =>
      db.insert('business_actions', [
        { business_id: id, channel: 'email', kind: 'reminder' },
      ]),
    ).toThrow(check);
    expect(() =>
      db.insert('business_actions', [
        { business_id: id, channel: null, kind: 'follow_up_1' },
      ]),
    ).toThrow(check);
    expect(() =>
      db.insert('business_contacts', [
        { ...contact, business_id: id, email: 'ada@alpha.example' },
      ]),
    ).toThrow(check);
    expect(() =>
      db.insert('business_contacts', [
        { ...contact, business_id: id, email_status: 'verified' },
      ]),
    ).toThrow(check);
    expect(() =>
      db.insert('business_contacts', [
        { ...contact, business_id: id, hunter_score: 101 },
      ]),
    ).toThrow(check);
    expect(() =>
      db.insert('business_contacts', [
        { ...contact, business_id: '00000000-0000-4000-8000-999999999999' },
      ]),
    ).toThrow(/foreign key/);
  });
});
