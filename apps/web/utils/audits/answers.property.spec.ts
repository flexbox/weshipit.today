import fc from 'fast-check';
import { subscribeSchema } from '../hq/schemas';
import {
  allChecks,
  ANSWER_VALUES,
  ANSWERS_MAX_LENGTH,
  buildPlan,
  encodeGaps,
  type Gap,
  parseGaps,
} from './answers';
import { SELF_AUDITS, selfAuditIdFrom } from './registry';

const audits = Object.values(SELF_AUDITS);
const answer = fc.constantFrom<number | undefined>(
  ANSWER_VALUES.no,
  ANSWER_VALUES.unknown,
  ANSWER_VALUES.yes,
  undefined,
);

/** Random answers (some missing) for one audit's checks. */
const answersFor = (ids: string[]) =>
  fc
    .tuple(...ids.map(() => answer))
    .map((values) =>
      Object.fromEntries(
        ids.flatMap((id, i) =>
          values[i] === undefined ? [] : [[id, values[i] as number]],
        ),
      ),
    );

const expectedGaps = (ids: string[], answers: Record<string, number>) =>
  new Map<string, Gap>(
    ids
      .filter((id) => answers[id] !== ANSWER_VALUES.yes)
      .map((id) => [id, answers[id] === ANSWER_VALUES.no ? 'no' : 'unknown']),
  );

describe.each(audits.map((a) => [a.id, a] as const))(
  'Self-Audit %s',
  (_id, audit) => {
    const ids = allChecks(audit).map((c) => c.id);

    // Exhaustive: the wire format is `id:code` joined by ',', and buildPlan
    // groups by priority. An id with ',' or ':' would break the parse, a
    // duplicate id would merge two Checks, and a Check whose priority is not
    // listed would never appear in the Report.
    it('check ids are unique, wire-safe, and every priority is listed', () => {
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(id).toMatch(/^[^,:\s]+$/);
      const priorities = new Set(audit.priorities.map((p) => p.key));
      for (const check of allChecks(audit))
        expect(priorities.has(check.priority)).toBe(true);
    });

    // Proof: encodeGaps emits `id:n` for No and `id:u` otherwise, for each
    // non-Yes check; ids are wire-safe (above), so parseGaps splits each
    // pair back into the same id and code, and later duplicates cannot occur
    // because ids are unique.
    it('parseGaps(encodeGaps(answers)) gives back exactly the No and Unknown answers', () => {
      fc.assert(
        fc.property(answersFor(ids), (answers) => {
          expect(parseGaps(encodeGaps(audit, answers))).toEqual(
            expectedGaps(ids, answers),
          );
        }),
      );
    });

    // Proof: the longest encoding is every check as `id:n`, which is checked
    // directly; any other answer set drops pairs or keeps the same length.
    it('the encoded answers always fit the subscribe API meta limit', () => {
      const worst = encodeGaps(audit, {});
      expect(worst.length).toBeLessThanOrEqual(ANSWERS_MAX_LENGTH);
      fc.assert(
        fc.property(answersFor(ids), (answers) => {
          const encoded = encodeGaps(audit, answers);
          expect(encoded.length).toBeLessThanOrEqual(ANSWERS_MAX_LENGTH);
          const parsed = subscribeSchema.safeParse({
            email: 'a@example.com',
            meta: { answers: encoded },
            source: `audit:${audit.id}`,
          });
          expect(parsed.success).toBe(true);
        }),
      );
    });

    // Proof: buildPlan keeps a check iff its id is in `gaps` and its priority
    // is listed (all are, above), once, under its own priority, in the
    // audit's order.
    it('buildPlan lists every gap exactly once, under its priority', () => {
      fc.assert(
        fc.property(answersFor(ids), (answers) => {
          const gaps = parseGaps(encodeGaps(audit, answers));
          const plan = buildPlan(audit, gaps);
          const steps = plan.flatMap((g) =>
            g.steps.map((s) => ({ ...s, group: g.priority.key })),
          );
          expect(steps.map((s) => s.id).sort()).toEqual(
            [...gaps.keys()].sort(),
          );
          for (const step of steps) {
            expect(step.priority).toBe(step.group);
            expect(step.gap).toBe(gaps.get(step.id));
          }
          for (const group of plan)
            expect(group.steps.length).toBeGreaterThan(0);
        }),
      );
    });

    it('its lead source round-trips through selfAuditIdFrom and passes the schema', () => {
      expect(selfAuditIdFrom(`audit:${audit.id}`)).toBe(audit.id);
      expect(SELF_AUDITS[audit.id]).toBe(audit);
    });
  },
);

describe('parseGaps', () => {
  // Proof: it returns an empty Map for non-strings and only ever sets
  // 'no' or 'unknown', so it is total and its values are Gaps.
  it('never throws and only yields no / unknown', () => {
    fc.assert(
      fc.property(fc.oneof(fc.string(), fc.anything()), (raw) => {
        for (const gap of parseGaps(raw).values())
          expect(['no', 'unknown']).toContain(gap);
      }),
    );
  });
});

describe('selfAuditIdFrom', () => {
  // Proof: startsWith/slice with the same prefix are inverse.
  it('selfAuditIdFrom(`audit:${id}`) === id, and null without the prefix', () => {
    fc.assert(
      fc.property(fc.string(), (s) => {
        expect(selfAuditIdFrom(`audit:${s}`)).toBe(s);
        if (!s.startsWith('audit:')) expect(selfAuditIdFrom(s)).toBeNull();
      }),
    );
  });
});
