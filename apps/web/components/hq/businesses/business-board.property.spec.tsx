import fc from 'fast-check';
import { renderToStaticMarkup } from 'react-dom/server';
import { boardView } from '../../../utils/hq/businesses/board';
import {
  action,
  bundle,
  business,
  daysAgo,
  daysFromNow,
  NOW,
} from '../../../utils/hq/businesses/fixtures';
import { type BusinessView, viewOf } from '../../../utils/hq/businesses/week';
import { BusinessBoard } from './business-board';
import { formatDay } from './format';

const NBSP = '\u00a0';

/** A business with an open action that is due, or planned for later. */
const actionable = fc
  .record({
    // Negative: late. Zero: today. Positive: planned.
    dueDays: fc.integer({ max: 60, min: -60 }),
    kind: fc.constantFrom(
      'first_message' as const,
      'follow_up_1' as const,
      'follow_up_2' as const,
      'reminder' as const,
    ),
    // A snooze moves a first message to a later day.
    snoozedDays: fc.option(fc.integer({ max: 28, min: 1 }), { nil: null }),
  })
  .map(({ dueDays, kind, snoozedDays }): BusinessView => {
    const open = action({
      due_at: daysFromNow(dueDays),
      kind,
      snoozed_until: snoozedDays === null ? null : daysFromNow(snoozedDays),
    });
    if (kind === 'first_message') {
      return viewOf(bundle({ actions: [open] }), NOW);
    }
    return viewOf(
      bundle({
        actions: [action({ done_at: daysAgo(7) }), open],
        business: business({
          contacted_at: daysAgo(7),
          status: kind === 'reminder' ? 'in_discussion' : 'contacted',
        }),
      }),
      NOW,
    );
  });

/** The words of the card, as a reader gets them. */
function cardText(view: BusinessView): string {
  const html = renderToStaticMarkup(
    <BusinessBoard board={boardView([view], NOW)} />,
  );
  const container = document.createElement('div');
  container.innerHTML = html;
  const cards = container.querySelectorAll('li');
  expect(cards).toHaveLength(1);
  return cards[0].textContent ?? '';
}

const TODO: Record<string, string> = {
  follow_up: 'à faire',
  ready: 'à envoyer',
  reminder: 'à traiter',
};

describe('what a card of the board says is due (fb5c249a)', () => {
  it('fb5c249a: a due card says what to do and gives no date; a planned card gives its date, held in one piece', () => {
    fc.assert(
      fc.property(actionable, (view) => {
        expect(Object.keys(TODO)).toContain(view.group);
        const text = cardText(view);
        const todo = TODO[view.group];
        if (!view.dueAt) throw new Error('an open action has a date');
        const date = formatDay(view.dueAt);
        const year = date.slice(-4);

        expect(text.includes('Cette semaine')).toBe(view.due);
        if (view.due) {
          expect(text).toContain(todo);
          // The date read as the day the message was sent.
          expect(text).not.toContain(year);
          expect(text).not.toContain(' le ');
        } else {
          expect(text).not.toContain(todo);
          // No ordinary space inside the date: it never breaks in two.
          expect(text).toContain(` le ${date.replaceAll(' ', NBSP)}`);
          expect(date.replaceAll(' ', NBSP)).not.toContain(' ');
        }
      }),
      {
        examples: [
          // The bug: a follow-up three days late read "Relance 1 le 11 déc."
          [
            viewOf(
              bundle({
                actions: [
                  action({ done_at: daysAgo(10) }),
                  action({ due_at: daysAgo(3), kind: 'follow_up_1' }),
                ],
                business: business({
                  contacted_at: daysAgo(10),
                  status: 'contacted',
                }),
              }),
              NOW,
            ),
          ],
        ],
        numRuns: 50,
      },
    );
  });
});
