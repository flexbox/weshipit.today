import fc from 'fast-check';
import { boardView } from './board';
import { bundle, business, NOW, posting } from './fixtures';
import { DAY_MS, type JobPosting, POSTING_STATUSES } from './model';
import { livePostings, missingPieces, postingSummary } from './readiness';
import { viewOf } from './week';

const HOUR_MS = 60 * 60 * 1000;
const ago = (ms: number) => new Date(NOW.getTime() - ms).toISOString();

const postingArb: fc.Arbitrary<JobPosting> = fc
  .record({
    firstSeenDays: fc.integer({ max: 300, min: 0 }),
    // Around the 7 days a posting stays vouched for, to the hour.
    lastSeenHours: fc.oneof(
      fc.integer({ max: 30 * 24, min: 0 }),
      fc.integer({ max: 7 * 24 + 2, min: 7 * 24 - 2 }),
    ),
    status: fc.constantFrom(...POSTING_STATUSES),
  })
  .map(({ firstSeenDays, lastSeenHours, status }) =>
    posting({
      first_seen_at: ago(firstSeenDays * DAY_MS),
      last_seen_at: ago(lastSeenHours * HOUR_MS),
      status,
    }),
  );
const postingsArb = fc
  .array(postingArb, { maxLength: 6 })
  .map((postings) =>
    postings.map((item, index) => ({ ...item, id: `posting-${index}` })),
  );

const GREEN = ['live', 'vouched'];

describe('postingSummary follows the readiness rule (7d694691)', () => {
  it('7d694691: the badge is green exactly when a posting counts as live, which is exactly when "une offre en ligne" is not missing', () => {
    fc.assert(
      fc.property(postingsArb, (postings) => {
        const summary = postingSummary(postings, NOW);
        const live = livePostings(postings, NOW);
        const green = GREEN.includes(summary.status);
        const lacksLivePosting = missingPieces({
          action: null,
          contacts: [],
          now: NOW,
          postings,
        }).includes('live_posting');

        expect(green).toBe(live.length > 0);
        expect(green).toBe(!lacksLivePosting);
        // The component turns green on the age: both must agree.
        expect(summary.ageDays !== null).toBe(green);
        if (green) {
          expect(summary.count).toBe(live.length);
          expect(summary.status === 'live').toBe(
            live.some((item) => item.status === 'live'),
          );
          return;
        }
        // Grey: the best state left, and how many postings are in it.
        const left = (['unverifiable', 'expired'] as const).find((status) =>
          postings.some((item) => item.status === status),
        );
        expect(summary.status).toBe(left ?? 'none');
        expect(summary.count).toBe(
          postings.filter((item) => item.status === left).length,
        );
      }),
      {
        examples: [
          // The bug: seen by the Monday task yesterday, so the business was
          // ready, and its card said "non vérifiable" in grey.
          [[posting({ last_seen_at: ago(DAY_MS), status: 'unverifiable' })]],
          // And the other way round: unreadable for a month is not live.
          [
            [
              posting({
                last_seen_at: ago(30 * DAY_MS),
                status: 'unverifiable',
              }),
            ],
          ],
        ],
      },
    );
  });

  it('7d694691: on the board, a card in preparation is green exactly when a live posting is not what it lacks', () => {
    fc.assert(
      fc.property(
        postingsArb,
        fc.constantFrom('prospect', 'contacted', 'in_discussion', 'customer'),
        (postings, status) => {
          const view = viewOf(
            bundle({ business: business({ status }), postings }),
            NOW,
          );
          const cards = boardView([view], NOW).columns.flatMap(
            (column) => column.cards,
          );
          expect(cards).toHaveLength(1);
          const green = GREEN.includes(cards[0].postings.status);
          expect(green).toBe(view.live.length > 0);
          if (view.group === 'preparing' || view.group === 'ready') {
            expect(green).toBe(!view.missing.includes('live_posting'));
          }
          if (view.group === 'ready') expect(green).toBe(true);
        },
      ),
    );
  });
});
