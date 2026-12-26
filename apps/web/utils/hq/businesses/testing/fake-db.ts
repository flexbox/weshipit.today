import type { Db } from '../repository';

/**
 * An in-memory stand-in for the part of the Supabase client `repository.ts`
 * uses, for the invariant specs. Not imported by the app.
 *
 * It keeps what the migrations of `apps/web/supabase/migrations` promise:
 * defaults, NOT NULL, CHECK constraints, foreign keys, and the unique
 * indexes, partial ones included. A write that breaks one fails with the
 * PostgreSQL error code and changes nothing, like one statement would.
 *
 * What it does not model, so nothing here proves anything about it:
 * - two requests at once (every call runs to the end before the next);
 * - `lower()` on names follows JavaScript, not the collation of PostgreSQL;
 * - row level security, and the size limits of the columns.
 *
 * Timestamps come back as PostgREST writes them (`+00:00`, fraction trimmed)
 * because the code compares some of them as strings.
 */

export interface PgError {
  code: string;
  message: string;
}

type Row = Record<string, unknown>;
type Kind =
  | 'boolean'
  | 'date'
  | 'integer'
  | 'jsonb'
  | 'numeric'
  | 'text'
  | 'timestamptz'
  | 'uuid';

interface Column {
  kind: Kind;
  notNull?: boolean;
  /** `now` and `uuid` are filled in by the database. */
  fallback?: 'now' | 'uuid' | { value: unknown };
}

interface Table {
  columns: Record<string, Column>;
  /** Named like the constraint; false means the row is refused. */
  checks: Record<string, (row: Row) => boolean>;
  /** The indexed value, or null when the row is outside a partial index. */
  uniques: Record<string, (row: Row) => string | null>;
  /** Foreign keys: column → table. */
  references: Record<string, string>;
}

const id: Column = { fallback: 'uuid', kind: 'uuid', notNull: true };
const createdAt: Column = {
  fallback: 'now',
  kind: 'timestamptz',
  notNull: true,
};
const text: Column = { kind: 'text' };
const requiredText: Column = { kind: 'text', notNull: true };
const moment: Column = { kind: 'timestamptz' };
const businessId: Column = { kind: 'uuid', notNull: true };

/** SQL `x in (…)`: true for NULL, as a CHECK passes on unknown. */
const oneOf = (value: unknown, allowed: readonly string[]) =>
  value === null || allowed.includes(value as string);

const lower = (value: unknown) => String(value).toLowerCase();

const DOMAIN_CHECK =
  /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

/** 20261214120000_hq_businesses.sql and the three migrations after it. */
const SCHEMA: Record<string, Table> = {
  business_actions: {
    checks: {
      business_actions_channel_check: (row) =>
        oneOf(row.channel, ['email', 'linkedin']),
      business_actions_check: (row) =>
        (row.kind === 'reminder') === (row.channel === null),
      business_actions_kind_check: (row) =>
        oneOf(row.kind, [
          'first_message',
          'follow_up_1',
          'follow_up_2',
          'reminder',
        ]),
    },
    columns: {
      business_id: businessId,
      cancelled_at: moment,
      channel: text,
      contact_id: { kind: 'uuid' },
      created_at: createdAt,
      done_at: moment,
      draft_body: text,
      draft_subject: text,
      due_at: createdAt,
      id,
      kind: requiredText,
      signal: text,
      snoozed_until: moment,
      updated_at: createdAt,
    },
    references: {
      business_id: 'businesses',
      contact_id: 'business_contacts',
    },
    uniques: {
      business_actions_open_idx: (row) =>
        row.done_at === null && row.cancelled_at === null
          ? String(row.business_id)
          : null,
    },
  },
  business_activities: {
    checks: {
      business_activities_actor_check: (row) =>
        oneOf(row.actor, ['owner', 'task', 'system']),
      business_activities_type_check: (row) =>
        oneOf(row.type, [
          'posting_detected',
          'posting_expired',
          'posting_revived',
          'email_found',
          'email_not_found',
          'contacts_found',
          'contacts_not_found',
          'message_sent',
          'replied',
          'call_booked',
          'status_changed',
          'snoozed',
          'note',
        ]),
    },
    columns: {
      actor: requiredText,
      business_id: businessId,
      created_at: createdAt,
      detail: { fallback: { value: {} }, kind: 'jsonb', notNull: true },
      id,
      type: requiredText,
    },
    references: { business_id: 'businesses' },
    uniques: {},
  },
  business_contacts: {
    checks: {
      business_contacts_check: (row) =>
        (row.email === null) ===
        ['not_found', 'none'].includes(row.email_status as string),
      business_contacts_email_status_check: (row) =>
        oneOf(row.email_status, [
          'verified',
          'found_unverified',
          'not_found',
          'none',
        ]),
      business_contacts_hunter_score_check: (row) =>
        row.hunter_score === null ||
        ((row.hunter_score as number) >= 0 &&
          (row.hunter_score as number) <= 100),
      business_contacts_source_check: (row) =>
        oneOf(row.source, ['web', 'hunter', 'manual']),
    },
    columns: {
      business_id: businessId,
      created_at: createdAt,
      email: text,
      email_status: {
        fallback: { value: 'none' },
        kind: 'text',
        notNull: true,
      },
      first_name: requiredText,
      hunter_checked_at: moment,
      hunter_score: { kind: 'integer' },
      id,
      is_primary: {
        fallback: { value: false },
        kind: 'boolean',
        notNull: true,
      },
      last_name: requiredText,
      linkedin_url: text,
      opted_out: { fallback: { value: false }, kind: 'boolean', notNull: true },
      source: requiredText,
      source_fetched_at: createdAt,
      source_url: requiredText,
      title: text,
    },
    references: { business_id: 'businesses' },
    uniques: {
      business_contacts_linkedin_idx: (row) =>
        row.linkedin_url === null ? null : String(row.linkedin_url),
      business_contacts_name_idx: (row) =>
        JSON.stringify([
          row.business_id,
          lower(row.first_name),
          lower(row.last_name),
        ]),
      business_contacts_primary_idx: (row) =>
        row.is_primary ? String(row.business_id) : null,
    },
  },
  business_job_postings: {
    checks: {
      business_job_postings_expired_reason_check: (row) =>
        oneOf(row.expired_reason, [
          'not_found',
          'valid_through',
          'filled',
          'redirected',
          'unreachable',
        ]),
      business_job_postings_source_check: (row) =>
        oneOf(row.source, ['wttj', 'reactnative-jobs', 'linkedin', 'other']),
      business_job_postings_status_check: (row) =>
        oneOf(row.status, ['live', 'expired', 'unverifiable']),
    },
    columns: {
      business_id: businessId,
      check_failures: {
        fallback: { value: 0 },
        kind: 'integer',
        notNull: true,
      },
      expired_reason: text,
      first_seen_at: createdAt,
      id,
      last_checked_at: moment,
      last_seen_at: createdAt,
      source: requiredText,
      status: { fallback: { value: 'live' }, kind: 'text', notNull: true },
      title: requiredText,
      url: requiredText,
      valid_through: moment,
    },
    references: { business_id: 'businesses' },
    uniques: { business_job_postings_url_key: (row) => String(row.url) },
  },
  business_task_heartbeat: {
    checks: { business_task_heartbeat_id_check: (row) => row.id === true },
    columns: {
      id: { fallback: { value: true }, kind: 'boolean', notNull: true },
      last_call_at: {
        fallback: { value: '-infinity' },
        kind: 'timestamptz',
        notNull: true,
      },
      launch_session_url: text,
      launched_at: {
        fallback: { value: '-infinity' },
        kind: 'timestamptz',
        notNull: true,
      },
    },
    references: {},
    uniques: { business_task_heartbeat_pkey: (row) => String(row.id) },
  },
  businesses: {
    checks: {
      businesses_check: (row) =>
        !row.rn_confirmed || row.rn_evidence_url !== null,
      businesses_check1: (row) =>
        row.status !== 'disqualified' || row.disqualified_reason !== null,
      businesses_domain_check: (row) => DOMAIN_CHECK.test(String(row.domain)),
      businesses_headcount_check: (row) =>
        row.headcount === null || (row.headcount as number) > 0,
      businesses_last_funding_amount_eur_check: (row) =>
        row.last_funding_amount_eur === null ||
        (row.last_funding_amount_eur as number) > 0,
      businesses_status_check: (row) =>
        oneOf(row.status, [
          'prospect',
          'contacted',
          'in_discussion',
          'customer',
          'no_reply',
          'disqualified',
        ]),
    },
    columns: {
      city: text,
      contacted_at: moment,
      created_at: createdAt,
      disqualified_reason: text,
      domain: requiredText,
      headcount: { kind: 'integer' },
      id,
      last_funding_amount_eur: { kind: 'integer' },
      last_funding_date: { kind: 'date' },
      last_funding_source_url: text,
      name: requiredText,
      note: text,
      remind_at: { kind: 'date' },
      remote_friendly: { kind: 'boolean' },
      rn_confirmed: {
        fallback: { value: false },
        kind: 'boolean',
        notNull: true,
      },
      rn_evidence_url: text,
      status: { fallback: { value: 'prospect' }, kind: 'text', notNull: true },
      updated_at: createdAt,
    },
    references: {},
    uniques: { businesses_domain_key: (row) => String(row.domain) },
  },
  hunter_usage: {
    checks: {
      hunter_usage_credits_check: (row) => (row.credits as number) >= 0,
      hunter_usage_endpoint_check: (row) =>
        oneOf(row.endpoint, [
          'email-finder',
          'email-verifier',
          'domain-search',
        ]),
    },
    columns: {
      business_id: { kind: 'uuid' },
      created_at: createdAt,
      credits: { kind: 'numeric', notNull: true },
      endpoint: requiredText,
      id,
    },
    references: { business_id: 'businesses' },
    uniques: {},
  },
};

class Refused extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A timestamptz as PostgREST prints it; '-infinity' is kept. */
export function pgTimestamp(value: unknown): string {
  if (value === '-infinity' || value === 'infinity') return value;
  const date = new Date(value as string);
  if (typeof value !== 'string' || Number.isNaN(date.getTime())) {
    throw new Refused('22007', `invalid input syntax for timestamp: ${value}`);
  }
  const iso = date.toISOString();
  const fraction = iso.slice(20, 23).replace(/0+$/, '');
  return `${iso.slice(0, 19)}${fraction ? `.${fraction}` : ''}+00:00`;
}

const timeOf = (value: unknown) =>
  value === '-infinity'
    ? Number.NEGATIVE_INFINITY
    : value === 'infinity'
      ? Number.POSITIVE_INFINITY
      : new Date(value as string).getTime();

function coerce(column: Column, name: string, value: unknown): unknown {
  if (value === null || value === undefined) return null;
  switch (column.kind) {
    case 'timestamptz':
      return pgTimestamp(value);
    case 'date': {
      const day = String(value);
      const date = new Date(`${day}T00:00:00Z`);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== day
      ) {
        throw new Refused(
          '22008',
          `date/time field value out of range: ${day}`,
        );
      }
      return day;
    }
    case 'uuid':
      if (!UUID.test(String(value))) {
        throw new Refused(
          '22P02',
          `invalid input syntax for type uuid: ${value}`,
        );
      }
      return String(value).toLowerCase();
    case 'integer':
      if (!Number.isInteger(value)) {
        throw new Refused(
          '22P02',
          `invalid input syntax for type integer: ${value} (${name})`,
        );
      }
      return value;
    case 'numeric':
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new Refused(
          '22P02',
          `invalid input syntax for numeric: ${value}`,
        );
      }
      return Math.round(value * 10) / 10;
    case 'boolean':
      if (typeof value !== 'boolean') {
        throw new Refused(
          '22P02',
          `invalid input syntax for boolean: ${value}`,
        );
      }
      return value;
    default:
      return column.kind === 'jsonb' ? value : String(value);
  }
}

/** Compares two stored values of one column, the way PostgreSQL orders them. */
function compare(column: Column | undefined, a: unknown, b: unknown): number {
  if (column?.kind === 'timestamptz') return timeOf(a) - timeOf(b);
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0;
}

type Filter = (row: Row) => boolean;

interface Embed {
  name: string;
  inner: boolean;
  columns: string;
}

/** `*, child(*), parent!inner(status)` → own columns and relations. */
function parseSelect(columns: string): { own: string[]; embeds: Embed[] } {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const char of columns) {
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if (char === ',' && depth === 0) {
      parts.push(current.trim());
      current = '';
    } else current += char;
  }
  if (current.trim()) parts.push(current.trim());
  const own: string[] = [];
  const embeds: Embed[] = [];
  for (const part of parts) {
    const match = /^(\w+)(!inner)?\((.*)\)$/.exec(part);
    if (match) {
      embeds.push({
        columns: match[3],
        inner: Boolean(match[2]),
        name: match[1],
      });
    } else own.push(part);
  }
  return { embeds, own };
}

export interface Write {
  table: string;
  op: 'insert' | 'update';
  /** Rows written; an update that matched nothing has 0. */
  rows: number;
}

export interface FakeDbOptions {
  /** The clock behind `now()`. Defaults to the system clock. */
  now?: () => Date;
}

export class FakeDb {
  readonly tables: Record<string, Row[]> = {};
  /** Every write that was attempted and passed, in order. */
  readonly writes: Write[] = [];
  /**
   * Called before each write; returning an error refuses it. For "what if
   * the database fails here": the write changes nothing, as in PostgreSQL.
   */
  onWrite: ((write: Omit<Write, 'rows'>) => PgError | null) | null = null;
  private readonly counters: Record<string, number> = {};
  private readonly now: () => Date;

  constructor(options: FakeDbOptions = {}) {
    this.now = options.now ?? (() => new Date());
    for (const name of Object.keys(SCHEMA)) this.tables[name] = [];
    // The migration inserts the single heartbeat row.
    this.insert('business_task_heartbeat', [{}]);
    this.writes.length = 0;
  }

  /** The client to hand to `repository.ts`. */
  get client(): Db {
    return { from: (table: string) => new Query(this, table) } as unknown as Db;
  }

  /** A copy of the rows of one table, for assertions. */
  rows<T = Row>(table: string): T[] {
    return this.tables[table].map((row) => ({ ...row })) as T[];
  }

  /** Everything stored, to compare two states. */
  snapshot(): string {
    return JSON.stringify(this.tables);
  }

  /** Ids count per table, so a row keeps its id whatever else was written. */
  private nextUuid(table: string): string {
    this.counters[table] = (this.counters[table] ?? 0) + 1;
    const prefix = String(Object.keys(SCHEMA).indexOf(table)).padStart(8, '0');
    return `${prefix}-0000-4000-8000-${String(this.counters[table]).padStart(12, '0')}`;
  }

  private schema(table: string): Table {
    const schema = SCHEMA[table];
    if (!schema)
      throw new Refused('42P01', `relation "${table}" does not exist`);
    return schema;
  }

  private validate(table: string, rows: Row[]): void {
    const schema = this.schema(table);
    for (const row of rows) {
      for (const [name, column] of Object.entries(schema.columns)) {
        if (column.notNull && row[name] === null) {
          throw new Refused(
            '23502',
            `null value in column "${name}" of relation "${table}"`,
          );
        }
      }
      for (const [name, passes] of Object.entries(schema.checks)) {
        if (!passes(row)) {
          throw new Refused(
            '23514',
            `new row for relation "${table}" violates check constraint "${name}"`,
          );
        }
      }
      for (const [column, parent] of Object.entries(schema.references)) {
        if (
          row[column] !== null &&
          !this.tables[parent].some((other) => other.id === row[column])
        ) {
          throw new Refused(
            '23503',
            `insert or update on table "${table}" violates foreign key constraint on "${column}"`,
          );
        }
      }
    }
    for (const [name, keyOf] of Object.entries(schema.uniques)) {
      const seen = new Set<string>();
      for (const row of rows) {
        const key = keyOf(row);
        if (key === null) continue;
        if (seen.has(key)) {
          throw new Refused(
            '23505',
            `duplicate key value violates unique constraint "${name}"`,
          );
        }
        seen.add(key);
      }
    }
  }

  private guard(table: string, op: Write['op']): void {
    const refused = this.onWrite?.({ op, table });
    if (refused) throw new Refused(refused.code, refused.message);
  }

  insert(table: string, values: Row[]): Row[] {
    const schema = this.schema(table);
    this.guard(table, 'insert');
    const created = values.map((value) => {
      const row: Row = {};
      for (const key of Object.keys(value)) {
        if (!schema.columns[key]) {
          throw new Refused(
            'PGRST204',
            `column "${key}" of "${table}" not found`,
          );
        }
      }
      for (const [name, column] of Object.entries(schema.columns)) {
        const given = value[name];
        if (given !== undefined) row[name] = coerce(column, name, given);
        else if (column.fallback === 'uuid') row[name] = this.nextUuid(table);
        else if (column.fallback === 'now') {
          row[name] = pgTimestamp(this.now().toISOString());
        } else if (column.fallback) {
          row[name] = coerce(column, name, column.fallback.value);
        } else row[name] = null;
      }
      return row;
    });
    this.validate(table, [...this.tables[table], ...created]);
    this.tables[table].push(...created);
    this.writes.push({ op: 'insert', rows: created.length, table });
    return created;
  }

  update(table: string, patch: Row, matches: Filter): Row[] {
    const schema = this.schema(table);
    this.guard(table, 'update');
    const coerced: Row = {};
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined) continue;
      const column = schema.columns[key];
      if (!column) {
        throw new Refused(
          'PGRST204',
          `column "${key}" of "${table}" not found`,
        );
      }
      coerced[key] = coerce(column, key, value);
    }
    const changed: Row[] = [];
    const next = this.tables[table].map((row) => {
      if (!matches(row)) return row;
      const updated = { ...row, ...coerced };
      changed.push(updated);
      return updated;
    });
    this.validate(table, next);
    this.tables[table] = next;
    this.writes.push({ op: 'update', rows: changed.length, table });
    return changed;
  }

  /** Rows of `table` shaped by a PostgREST select string. */
  project(table: string, rows: Row[], columns: string, inner: Filter[]): Row[] {
    const schema = this.schema(table);
    const { embeds, own } = parseSelect(columns);
    const result: Row[] = [];
    for (const row of rows) {
      const shaped: Row = {};
      if (own.includes('*')) Object.assign(shaped, row);
      else {
        for (const name of own) {
          if (!(name in schema.columns)) {
            throw new Refused(
              '42703',
              `column ${table}.${name} does not exist`,
            );
          }
          shaped[name] = row[name];
        }
      }
      let kept = true;
      for (const embed of embeds) {
        const other = this.schema(embed.name);
        const toParent = Object.entries(schema.references).find(
          ([, target]) => target === embed.name,
        );
        const toChild = Object.entries(other.references).find(
          ([, target]) => target === table,
        );
        if (toParent) {
          const parent = this.tables[embed.name].find(
            (candidate) => candidate.id === row[toParent[0]],
          );
          const visible =
            parent && inner.every((passes) => passes({ [embed.name]: parent }))
              ? parent
              : null;
          if (!visible && embed.inner) kept = false;
          shaped[embed.name] = visible
            ? this.project(embed.name, [visible], embed.columns, [])[0]
            : null;
        } else if (toChild) {
          shaped[embed.name] = this.project(
            embed.name,
            this.tables[embed.name].filter(
              (candidate) => candidate[toChild[0]] === row.id,
            ),
            embed.columns,
            [],
          );
        } else {
          throw new Refused(
            'PGRST200',
            `no relationship between "${table}" and "${embed.name}"`,
          );
        }
      }
      if (kept) result.push(shaped);
    }
    return result;
  }

  column(table: string, name: string): Column | undefined {
    return this.schema(table).columns[name];
  }
}

interface Answer {
  data: unknown;
  error: PgError | null;
}

/** One chained call: `from(t).update(v).eq(…).select(…).single()`. */
class Query implements PromiseLike<Answer> {
  private op: 'select' | 'insert' | 'update' = 'select';
  private payload: Row | Row[] = {};
  private columns: string | null = null;
  private readonly filters: Filter[] = [];
  /** Filters on an embedded parent (`businesses.status`). */
  private readonly embedded: Filter[] = [];
  private readonly sorts: {
    column: string;
    ascending: boolean;
    nullsFirst: boolean;
  }[] = [];
  private max: number | null = null;
  private shape: 'many' | 'maybeSingle' | 'single' = 'many';

  constructor(
    private readonly db: FakeDb,
    private readonly table: string,
  ) {}

  select(columns = '*') {
    this.columns = columns;
    return this;
  }

  insert(values: Row | Row[]) {
    this.op = 'insert';
    this.payload = values;
    return this;
  }

  update(values: Row) {
    this.op = 'update';
    this.payload = values;
    return this;
  }

  private where(
    path: string,
    test: (stored: unknown, column: Column | undefined) => boolean,
  ) {
    const [first, second] = path.split('.');
    if (second) {
      const column = this.db.column(first, second);
      this.embedded.push((row) =>
        test((row[first] as Row | undefined)?.[second], column),
      );
      return this;
    }
    const column = this.db.column(this.table, first);
    if (!column) {
      this.filters.push(() => {
        throw new Refused(
          '42703',
          `column ${this.table}.${first} does not exist`,
        );
      });
      return this;
    }
    this.filters.push((row) => test(row[first], column));
    return this;
  }

  /** The value of a filter, read like the column it is compared with. */
  private static given(column: Column | undefined, value: unknown) {
    return column ? coerce(column, 'filter', value) : value;
  }

  eq(path: string, value: unknown) {
    return this.where(
      path,
      (stored, column) =>
        stored !== null &&
        compare(column, stored, Query.given(column, value)) === 0,
    );
  }

  neq(path: string, value: unknown) {
    return this.where(
      path,
      (stored, column) =>
        stored !== null &&
        compare(column, stored, Query.given(column, value)) !== 0,
    );
  }

  in(path: string, values: unknown[]) {
    return this.where(
      path,
      (stored, column) =>
        stored !== null &&
        values.some(
          (value) => compare(column, stored, Query.given(column, value)) === 0,
        ),
    );
  }

  is(path: string, value: null | boolean) {
    return this.where(path, (stored) => stored === value);
  }

  lt(path: string, value: unknown) {
    return this.where(
      path,
      (stored, column) =>
        stored !== null &&
        compare(column, stored, Query.given(column, value)) < 0,
    );
  }

  lte(path: string, value: unknown) {
    return this.where(
      path,
      (stored, column) =>
        stored !== null &&
        compare(column, stored, Query.given(column, value)) <= 0,
    );
  }

  gte(path: string, value: unknown) {
    return this.where(
      path,
      (stored, column) =>
        stored !== null &&
        compare(column, stored, Query.given(column, value)) >= 0,
    );
  }

  order(
    column: string,
    options: { ascending?: boolean; nullsFirst?: boolean } = {},
  ) {
    const ascending = options.ascending ?? true;
    this.sorts.push({
      ascending,
      column,
      // PostgreSQL: nulls last when ascending, first when descending.
      nullsFirst: options.nullsFirst ?? !ascending,
    });
    return this;
  }

  limit(count: number) {
    this.max = count;
    return this;
  }

  maybeSingle() {
    this.shape = 'maybeSingle';
    return this;
  }

  single() {
    this.shape = 'single';
    return this;
  }

  private run(): Answer {
    const matches: Filter = (row) =>
      this.filters.every((passes) => passes(row));
    let rows: Row[];
    if (this.op === 'insert') {
      rows = this.db.insert(
        this.table,
        Array.isArray(this.payload) ? this.payload : [this.payload],
      );
    } else if (this.op === 'update') {
      rows = this.db.update(this.table, this.payload as Row, matches);
    } else {
      rows = this.db.tables[this.table].filter(matches);
    }
    if (this.op !== 'select' && this.columns === null) {
      return { data: null, error: null };
    }
    let shaped = this.db.project(
      this.table,
      rows,
      this.columns ?? '*',
      this.embedded,
    );
    for (const sort of [...this.sorts].reverse()) {
      const column = this.db.column(this.table, sort.column);
      shaped = [...shaped].sort((a, b) => {
        const left = a[sort.column];
        const right = b[sort.column];
        if (left === null || right === null) {
          if (left === right) return 0;
          return (left === null) === sort.nullsFirst ? -1 : 1;
        }
        return (sort.ascending ? 1 : -1) * compare(column, left, right);
      });
    }
    if (this.max !== null) shaped = shaped.slice(0, this.max);
    if (this.shape === 'many') return { data: shaped, error: null };
    if (shaped.length > 1 || (this.shape === 'single' && shaped.length === 0)) {
      return {
        data: null,
        error: {
          code: 'PGRST116',
          message: `JSON object requested, ${shaped.length} rows returned`,
        },
      };
    }
    return { data: shaped[0] ?? null, error: null };
  }

  then<A = Answer, B = never>(
    resolve?: ((value: Answer) => A | PromiseLike<A>) | null,
    reject?: ((reason: unknown) => B | PromiseLike<B>) | null,
  ): PromiseLike<A | B> {
    let answer: Answer;
    try {
      answer = this.run();
    } catch (error) {
      if (!(error instanceof Refused))
        return Promise.reject(error).then(resolve, reject);
      answer = {
        data: null,
        error: { code: error.code, message: error.message },
      };
    }
    return Promise.resolve(answer).then(resolve, reject);
  }
}
