import { fallbackFollowUp } from './drafts';
import {
  action,
  bundle,
  business,
  contact,
  daysAgo,
  daysFromNow,
  NOW,
  posting,
} from './fixtures';
import { type BusinessBundle, followUpSignal, planSync } from './sync';

const NOTHING = {
  cancelOpenId: null,
  closeNoReply: false,
  create: null,
  update: null,
};

describe('planSync for a spotted business', () => {
  it('leaves the first message to the Monday task', () => {
    expect(planSync(bundle(), NOW)).toEqual(NOTHING);
  });

  it('leaves a draft that is in line alone', () => {
    expect(planSync(bundle({ actions: [action()] }), NOW)).toEqual(NOTHING);
  });

  it('keeps the draft while the contact has no way in yet', () => {
    expect(
      planSync(
        bundle({
          actions: [action({ channel: 'linkedin' })],
          contacts: [contact({ email: null, email_status: 'none' })],
        }),
        NOW,
      ),
    ).toEqual(NOTHING);
  });

  it('moves a LinkedIn draft to email once an address is found', () => {
    const open = action({ channel: 'linkedin', draft_subject: null });
    expect(planSync(bundle({ actions: [open] }), NOW)).toEqual({
      ...NOTHING,
      update: {
        id: open.id,
        patch: { channel: 'email', draft_subject: 'React Native chez Acme' },
      },
    });
  });

  it('follows a change of primary contact', () => {
    const open = action();
    expect(
      planSync(
        bundle({
          actions: [open],
          contacts: [
            contact({ is_primary: false }),
            contact({ id: 'contact-2', last_name: 'Roe' }),
          ],
        }),
        NOW,
      ),
    ).toEqual({
      ...NOTHING,
      update: { id: open.id, patch: { contact_id: 'contact-2' } },
    });
  });
});

describe('planSync after the first message', () => {
  const sent = (days: number) =>
    action({ done_at: daysAgo(days), due_at: daysAgo(days) });
  const contacted = (days: number, overrides: Partial<BusinessBundle> = {}) =>
    bundle({
      actions: [sent(days)],
      business: business({ contacted_at: daysAgo(days), status: 'contacted' }),
      ...overrides,
    });

  it('creates the first follow-up for 7 days later, with a ready text', () => {
    const plan = planSync(contacted(0), NOW);
    expect(plan).toMatchObject({
      cancelOpenId: null,
      closeNoReply: false,
      create: {
        channel: 'email',
        contact_id: 'contact-1',
        draft_subject: 'Re: Renfort React Native',
        due_at: daysFromNow(7),
        kind: 'follow_up_1',
        signal:
          'Relance 1 : offre toujours en ligne depuis 12 jours, proposer un renfort.',
      },
      update: null,
    });
    expect(plan.create?.draft_body).toContain('Bonjour Jane,');
  });

  it('creates the second follow-up once the first is done', () => {
    const plan = planSync(
      contacted(7, {
        actions: [
          sent(7),
          action({ done_at: daysAgo(0), kind: 'follow_up_1' }),
        ],
      }),
      NOW,
    );
    expect(plan.create).toMatchObject({
      due_at: daysFromNow(14),
      kind: 'follow_up_2',
    });
  });

  it('switches HQ’s own text when the posting expires', () => {
    const template = {
      businessName: 'Acme',
      channel: 'email',
      firstName: 'Jane',
      firstSubject: 'Renfort React Native',
      kind: 'follow_up_1',
    } as const;
    const open = action({
      draft_body: fallbackFollowUp({ ...template, angle: 'reinforcement' })
        .body,
      draft_subject: 'Re: Renfort React Native',
      due_at: daysFromNow(2),
      kind: 'follow_up_1',
      signal: followUpSignal('follow_up_1', 'reinforcement', 12),
    });
    const plan = planSync(
      contacted(5, {
        actions: [sent(5), open],
        postings: [posting({ status: 'expired' })],
      }),
      NOW,
    );
    expect(plan.update).toEqual({
      id: open.id,
      patch: {
        draft_body: fallbackFollowUp({ ...template, angle: 'hiring_done' })
          .body,
        signal: followUpSignal('follow_up_1', 'hiring_done', null),
      },
    });
  });

  it('never replaces a follow-up written by the task or by hand', () => {
    const open = action({
      draft_body: 'Bonjour Jane, bravo pour la levée.',
      draft_subject: 'Re: Renfort React Native',
      kind: 'follow_up_1',
      signal: 'Levée annoncée hier',
    });
    expect(
      planSync(
        contacted(5, {
          actions: [sent(5), open],
          postings: [posting({ status: 'expired' })],
        }),
        NOW,
      ),
    ).toEqual(NOTHING);
  });

  it('waits after the second follow-up, then closes as no reply', () => {
    const done = (lastDays: number) =>
      contacted(40, {
        actions: [
          sent(40),
          action({ done_at: daysAgo(33), kind: 'follow_up_1' }),
          action({ done_at: daysAgo(lastDays), kind: 'follow_up_2' }),
        ],
      });
    expect(planSync(done(13), NOW)).toEqual(NOTHING);
    expect(planSync(done(14), NOW)).toEqual({ ...NOTHING, closeNoReply: true });
  });

  it('ignores the messages of an earlier round after a reopening', () => {
    const plan = planSync(
      contacted(0, {
        actions: [
          action({ done_at: daysAgo(200) }),
          action({ done_at: daysAgo(190), kind: 'follow_up_1' }),
          action({ done_at: daysAgo(170), kind: 'follow_up_2' }),
          sent(0),
        ],
      }),
      NOW,
    );
    expect(plan.create).toMatchObject({ kind: 'follow_up_1' });
  });

  it('cancels the follow-up of a contact who opted out', () => {
    const open = action({ kind: 'follow_up_1' });
    expect(
      planSync(
        contacted(5, {
          actions: [sent(5), open],
          contacts: [contact({ opted_out: true })],
        }),
        NOW,
      ),
    ).toEqual({ ...NOTHING, cancelOpenId: open.id });
  });
});

describe('planSync for the other statuses', () => {
  it.each(['in_discussion', 'customer', 'disqualified', 'no_reply'] as const)(
    'cancels the open message of a %s business',
    (status) => {
      const open = action({ kind: 'follow_up_1' });
      expect(
        planSync(
          bundle({
            actions: [open],
            business: business({ contacted_at: daysAgo(5), status }),
          }),
          NOW,
        ),
      ).toEqual({ ...NOTHING, cancelOpenId: open.id });
    },
  );

  it('creates the reminder of a business in discussion', () => {
    expect(
      planSync(
        bundle({
          business: business({
            remind_at: '2026-12-21',
            status: 'in_discussion',
          }),
        }),
        NOW,
      ).create,
    ).toEqual({
      channel: null,
      contact_id: null,
      draft_body: null,
      draft_subject: null,
      due_at: '2026-12-21T08:00:00.000Z',
      kind: 'reminder',
      signal: null,
    });
  });

  it('moves the reminder when its date changes, and drops it when cleared', () => {
    const open = action({
      channel: null,
      due_at: '2026-12-21T08:00:00.000Z',
      kind: 'reminder',
    });
    const inDiscussion = (remind_at: string | null) =>
      bundle({
        actions: [open],
        business: business({ remind_at, status: 'in_discussion' }),
      });
    expect(planSync(inDiscussion('2026-12-21'), NOW)).toEqual(NOTHING);
    expect(planSync(inDiscussion('2026-12-28'), NOW)).toEqual({
      ...NOTHING,
      update: { id: open.id, patch: { due_at: '2026-12-28T08:00:00.000Z' } },
    });
    expect(planSync(inDiscussion(null), NOW)).toEqual({
      ...NOTHING,
      cancelOpenId: open.id,
    });
  });
});
