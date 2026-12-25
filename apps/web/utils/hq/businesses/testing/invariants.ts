import { monthStart } from '../hunter-budget';
import { type BusinessStatus, DAY_MS, type EmailStatus } from '../model';
import { contactChannel } from '../next-action';
import {
  type BusinessBundle,
  openAction,
  planSync,
  primaryContact,
} from '../sync';
import {
  bundleOf,
  type Command,
  isRefusal,
  type Step,
  SYNCING_OPS,
  TASK_OPS,
} from './world';

/**
 * The rules the Businesses code relies on, each as a check on one step of a
 * `runWorld` run: the state before a call, the state after it, and what the
 * call threw. A check answers null, or one sentence saying what broke.
 * `HELD` and `REFUTED` at the bottom say which ones survive; the reasons
 * are in docs/invariants.md. Not imported by the app.
 */

/** HUNTER_MONTHLY_CREDIT_BUDGET for the runs. */
export const BUDGET = 4;

const time = (value: string | null) =>
  value ? new Date(value).getTime() : Number.NaN;

const isMessage = (kind: string) => kind !== 'reminder';
const isFollowUp = (kind: string) => kind.startsWith('follow_up');
const ACTIVE = ['prospect', 'contacted', 'in_discussion'];
const CLOSED = ['customer', 'no_reply', 'disqualified'];

const channelOf = (bundle: BusinessBundle) => {
  const primary = primaryContact(bundle.contacts);
  return contactChannel(
    primary && {
      emailStatus: primary.email_status as EmailStatus,
      hasLinkedin: Boolean(primary.linkedin_url),
      optedOut: primary.opted_out,
    },
  );
};

/** The businesses a successful call must leave in sync. */
export function syncedBundles(step: Step): BusinessBundle[] {
  const { command } = step;
  if (step.error || !step.ran || !SYNCING_OPS.includes(command.op)) return [];
  if (command.op === 'syncAll' || command.op === 'freshness') {
    return step.after.bundles.filter((bundle) =>
      ACTIVE.includes(bundle.business.status),
    );
  }
  const before = bundleOf(step.before, step.businessId);
  // Picking the status a business already has returns before any write.
  if (command.op === 'changeStatus' && before?.business.status === command.to) {
    return [];
  }
  const bundle = bundleOf(step.after, step.businessId);
  return bundle ? [bundle] : [];
}

/** Applies a check to each business, with its state before the call. */
const each = (
  step: Step,
  check: (
    after: BusinessBundle,
    before: BusinessBundle | null,
  ) => string | null,
): string | null => {
  for (const after of step.after.bundles) {
    const message = check(after, bundleOf(step.before, after.business.id));
    if (message) return `${after.business.domain}: ${message}`;
  }
  return null;
};

function edgeAllowed(command: Command, from: string, to: string): boolean {
  if (from === to) return true;
  // Silence after two follow-ups, settled by whichever call syncs first.
  const closed =
    from === 'contacted' &&
    to === 'no_reply' &&
    (SYNCING_OPS.includes(command.op) ||
      command.op === 'findEmail' ||
      command.op === 'findDecisionMakers');
  switch (command.op) {
    case 'markDone':
      return (from === 'prospect' && to === 'contacted') || closed;
    case 'markReplied':
      return ['contacted', 'no_reply'].includes(from) && to === 'in_discussion';
    case 'bookCall':
      return (
        ['contacted', 'in_discussion', 'no_reply'].includes(from) &&
        to === 'in_discussion'
      );
    case 'markCustomer':
      return to === 'customer';
    case 'disqualify':
      return to === 'disqualified';
    case 'optOut':
      return (ACTIVE.includes(from) && to === 'disqualified') || closed;
    case 'reopen':
      return to === 'prospect';
    case 'changeStatus':
      return (
        to !== 'disqualified' &&
        // "contacted" can be closed by the sync of the same call: see
        // 'the status menu lands on the status picked'.
        (to === command.to || (command.to === 'contacted' && to === 'no_reply'))
      );
    default:
      return closed;
  }
}

/** Follow-ups marked done since `contacted_at`, the round as the schema defines it. */
const followUpsInRound = (bundle: BusinessBundle) =>
  new Set(
    bundle.actions
      .filter(
        (action) =>
          action.done_at &&
          isFollowUp(action.kind) &&
          time(action.done_at) >= time(bundle.business.contacted_at),
      )
      .map((action) => action.kind),
  ).size;

const created = (after: BusinessBundle, before: BusinessBundle | null) =>
  after.actions.filter(
    (action) => !before?.actions.some((old) => old.id === action.id),
  );

const newLines = (step: Step, businessId: string, type: string) => {
  const known = new Set(step.before.activities.map((activity) => activity.id));
  return step.after.activities.filter(
    (activity) =>
      !known.has(activity.id) &&
      activity.business_id === businessId &&
      activity.type === type,
  );
};

export type Invariant = (step: Step) => string | null;

export const INVARIANTS = {
  'a business with contacts keeps a primary one': (step) =>
    each(step, (after, before) =>
      before?.contacts.some((contact) => contact.is_primary) &&
      !after.contacts.some((contact) => contact.is_primary)
        ? 'lost its primary contact'
        : null,
    ),

  'a call only throws a refusal': (step) =>
    step.error && !isRefusal(step.error)
      ? `threw ${(step.error as Error).message ?? JSON.stringify(step.error)}`
      : null,

  'a call that syncs leaves nothing to sync': (step) => {
    for (const bundle of syncedBundles(step)) {
      const plan = planSync(bundle, step.now);
      if (
        plan.cancelOpenId ||
        plan.closeNoReply ||
        plan.create ||
        plan.update
      ) {
        return `${bundle.business.domain}: still to do ${JSON.stringify(plan)}`;
      }
    }
    return null;
  },

  'a cancelled action only comes back when the owner reopens': (step) =>
    each(step, (after, before) => {
      const back = after.actions.find(
        (action) =>
          !action.cancelled_at &&
          before?.actions.find((old) => old.id === action.id)?.cancelled_at,
      );
      return back && !['reopen', 'changeStatus'].includes(step.command.op)
        ? `${back.kind} un-cancelled`
        : null;
    }),

  'a closed business has no open action': (step) =>
    each(step, (after) => {
      const open = openAction(after.actions);
      return CLOSED.includes(after.business.status) && open
        ? `${after.business.status} with an open ${open.kind}`
        : null;
    }),

  'a contacted business with nothing open is waiting for the 14 days': (step) =>
    each(step, (after) =>
      after.business.status === 'contacted' &&
      !openAction(after.actions) &&
      syncedBundles(step).some(
        (bundle) => bundle.business.id === after.business.id,
      ) &&
      followUpsInRound(after) < 2
        ? `nothing open after ${followUpsInRound(after)} follow-up(s)`
        : null,
    ),

  'a draft HQ wrote greets the contact it is addressed to': (step) => {
    for (const bundle of syncedBundles(step)) {
      const open = openAction(bundle.actions);
      const greeted = /^Bonjour (\S+),/.exec(open?.draft_body ?? '')?.[1];
      const target = bundle.contacts.find(
        (contact) => contact.id === open?.contact_id,
      );
      if (
        greeted &&
        target &&
        greeted !== target.first_name &&
        bundle.contacts.some((contact) => contact.first_name === greeted)
      ) {
        return `${bundle.business.domain}: "Bonjour ${greeted}," in a draft for ${target.first_name}`;
      }
    }
    return null;
  },

  'a follow-up answers a first message marked done': (step) =>
    each(step, (after, before) => {
      const followUp = created(after, before).find((action) =>
        isFollowUp(action.kind),
      );
      if (!followUp) return null;
      return after.actions.some(
        (action) =>
          action.kind === 'first_message' &&
          action.done_at &&
          time(action.done_at) >= time(after.business.contacted_at),
      )
        ? null
        : `${followUp.kind} planned with no first message done since contacted_at`;
    }),

  'a follow-up is due at least a week after the last message': (step) =>
    each(step, (after, before) => {
      for (const action of created(after, before)) {
        if (!isFollowUp(action.kind)) continue;
        const sent = after.actions
          .filter((other) => other.done_at && isMessage(other.kind))
          .map((other) => time(other.done_at));
        const gap = time(action.due_at) - Math.max(...sent);
        if (sent.length && gap < 7 * DAY_MS) {
          return `${action.kind} due ${gap / DAY_MS} days after the last message`;
        }
      }
      return null;
    }),

  'a posting is expired exactly when it has a reason': (step) =>
    each(step, (after) => {
      const odd = after.postings.find(
        (posting) =>
          (posting.status === 'expired') !== (posting.expired_reason !== null),
      );
      return odd ? `${odd.status} with reason ${odd.expired_reason}` : null;
    }),

  'a refused call changes nothing': (step) =>
    isRefusal(step.error) &&
    JSON.stringify(step.before) !== JSON.stringify(step.after)
      ? `refused with "${(step.error as Error).message}" but wrote`
      : null,

  'an open LinkedIn message has no subject': (step) => {
    for (const bundle of syncedBundles(step)) {
      const open = openAction(bundle.actions);
      if (
        open?.channel === 'linkedin' &&
        channelOf(bundle) &&
        open.draft_subject
      ) {
        return `${bundle.business.domain}: LinkedIn message with a subject`;
      }
    }
    return null;
  },

  'an open email has a subject': (step) => {
    for (const bundle of syncedBundles(step)) {
      const open = openAction(bundle.actions);
      if (
        open?.channel === 'email' &&
        channelOf(bundle) &&
        !open.draft_subject?.trim()
      ) {
        return `${bundle.business.domain}: email without a subject`;
      }
    }
    return null;
  },

  'at most three contacts': (step) =>
    each(step, (after) =>
      after.contacts.length > 3 ? `${after.contacts.length} contacts` : null,
    ),

  'contacted_at matches the status': (step) =>
    each(step, (after) => {
      const { contacted_at: contactedAt, status } = after.business;
      if (status === 'prospect' && contactedAt) {
        return 'prospect with contacted_at';
      }
      return ['contacted', 'in_discussion', 'no_reply'].includes(status) &&
        !contactedAt
        ? `${status} without contacted_at`
        : null;
    }),

  'disqualified_reason is set exactly when disqualified': (step) =>
    each(step, (after) =>
      (after.business.status === 'disqualified') !==
      (after.business.disqualified_reason !== null)
        ? `${after.business.status} with reason ${JSON.stringify(after.business.disqualified_reason)}`
        : null,
    ),

  'done is final, and never cancelled too': (step) =>
    each(step, (after, before) => {
      for (const action of after.actions) {
        if (action.done_at && action.cancelled_at) {
          return `${action.kind} done and cancelled`;
        }
        const old = before?.actions.find((other) => other.id === action.id);
        if (old?.done_at && old.done_at !== action.done_at) {
          return `${action.kind} done_at changed`;
        }
      }
      return null;
    }),

  'follow-up 2 only after follow-up 1 of the same round': (step) =>
    each(step, (after, before) => {
      if (
        !created(after, before).some((action) => action.kind === 'follow_up_2')
      ) {
        return null;
      }
      return after.actions.some(
        (action) =>
          action.kind === 'follow_up_1' &&
          action.done_at &&
          time(action.done_at) >= time(after.business.contacted_at),
      )
        ? null
        : 'follow-up 2 planned with no follow-up 1 done since contacted_at';
    }),

  'Hunter is never asked about someone opted out or a business set aside': (
    step,
  ) => {
    const bad = step.hunterCalls.find(
      (call) =>
        call.businessStatus === 'disqualified' || call.contactOptedOut === true,
    );
    return bad
      ? `${bad.kind} on ${bad.businessStatus}, opted out: ${bad.contactOptedOut}`
      : null;
  },

  'Hunter spending stays within the monthly budget': (step) => {
    const since = monthStart(step.now).getTime();
    const used = step.after.usage
      .filter((row) => time(row.created_at) >= since)
      .reduce((sum, row) => sum + row.credits, 0);
    return used > BUDGET ? `${used} credits used of ${BUDGET}` : null;
  },

  'no open message targets an opted-out contact': (step) =>
    each(step, (after) => {
      const open = openAction(after.actions);
      if (!open || !isMessage(open.kind)) return null;
      const target = after.contacts.find(
        (contact) => contact.id === open.contact_id,
      );
      return target?.opted_out
        ? `open ${open.kind} for ${target.first_name}, who opted out`
        : null;
    }),

  'one decision-maker search per business in 90 days': (step) => {
    const searches = new Map<string, number[]>();
    for (const row of step.after.usage) {
      if (row.endpoint !== 'domain-search' || !row.business_id) continue;
      searches.set(row.business_id, [
        ...(searches.get(row.business_id) ?? []),
        time(row.created_at),
      ]);
    }
    for (const times of searches.values()) {
      times.sort((a, b) => a - b);
      if (
        times.some(
          (at, index) => index > 0 && at - times[index - 1] < 90 * DAY_MS,
        )
      ) {
        return 'two searches within 90 days';
      }
    }
    return null;
  },

  'one open action per business': (step) =>
    each(step, (after) =>
      after.actions.filter((action) => !action.done_at && !action.cancelled_at)
        .length > 1
        ? 'two open actions'
        : null,
    ),

  'remind_at is only kept in discussion': (step) =>
    each(step, (after) =>
      after.business.remind_at && after.business.status !== 'in_discussion'
        ? `${after.business.status} with remind_at ${after.business.remind_at}`
        : null,
    ),

  'statuses only move along the intended edges': (step) =>
    each(step, (after, before) =>
      before &&
      !edgeAllowed(step.command, before.business.status, after.business.status)
        ? `${before.business.status} → ${after.business.status}`
        : null,
    ),

  'the history has one line per message marked done': (step) =>
    each(step, (after, before) => {
      const lines = newLines(step, after.business.id, 'message_sent');
      const done = after.actions.filter(
        (action) =>
          action.done_at &&
          isMessage(action.kind) &&
          !before?.actions.find((old) => old.id === action.id)?.done_at,
      );
      return lines.length === done.length &&
        done.every((action) =>
          lines.some(
            (line) => (line.detail as { kind?: string }).kind === action.kind,
          ),
        )
        ? null
        : `${done.length} done, ${lines.length} lines`;
    }),

  'the history has one line per status change': (step) =>
    each(step, (after, before) => {
      let status = before?.business.status ?? 'prospect';
      for (const line of newLines(step, after.business.id, 'status_changed')) {
        const detail = line.detail as { from?: string; to?: string };
        if (detail.from !== status) {
          return `line says from ${detail.from}, status was ${status}`;
        }
        status = detail.to ?? '';
      }
      return status === after.business.status
        ? null
        : `history ends at ${status}, status is ${after.business.status}`;
    }),

  'the open action is of the kind its status calls for': (step) =>
    each(step, (after) => {
      const open = openAction(after.actions);
      if (!open) return null;
      const expected: Partial<Record<BusinessStatus, string[]>> = {
        contacted: ['follow_up_1', 'follow_up_2'],
        in_discussion: ['reminder'],
        prospect: ['first_message'],
      };
      return expected[after.business.status as BusinessStatus]?.includes(
        open.kind,
      )
        ? null
        : `${after.business.status} with an open ${open.kind}`;
    }),

  'the open message follows the primary contact': (step) => {
    for (const bundle of syncedBundles(step)) {
      const open = openAction(bundle.actions);
      const channel = channelOf(bundle);
      if (!open || !isMessage(open.kind) || !channel) continue;
      if (open.contact_id !== primaryContact(bundle.contacts)?.id) {
        return `${bundle.business.domain}: draft for another contact`;
      }
      if (open.channel !== channel) {
        return `${bundle.business.domain}: ${open.channel}, contact is on ${channel}`;
      }
    }
    return null;
  },

  // The four rules below are what the instructions of the MCP server tell
  // the Monday task (mcp-server.ts): "Tu ne peux ni envoyer, ni supprimer,
  // ni changer un statut", "disqualified ne se rouvre pas", "opted_out ne
  // se modifie plus".
  'nothing is ever deleted': (step) => {
    const ids = (state: Step['before']) => [
      ...state.activities.map((row) => row.id),
      ...state.bundles.flatMap((bundle) => [
        bundle.business.id,
        ...bundle.actions.map((row) => row.id),
        ...bundle.contacts.map((row) => row.id),
        ...bundle.postings.map((row) => row.id),
      ]),
    ];
    const kept = new Set(ids(step.after));
    return ids(step.before).every((id) => kept.has(id))
      ? null
      : 'a row is gone';
  },

  'the Monday task never changes a status, nor marks a message done': (
    step,
  ) => {
    if (!TASK_OPS.includes(step.command.op)) return null;
    for (const after of step.after.bundles) {
      const before = bundleOf(step.before, after.business.id);
      if (!before) continue;
      // The sync that ends a call may close a contacted business whose 14
      // days have passed, as the daily sync would: not the task's doing.
      const closedBySync =
        before.business.status === 'contacted' &&
        after.business.status === 'no_reply';
      if (before.business.status !== after.business.status && !closedBySync) {
        return `${after.business.domain}: ${before.business.status} → ${after.business.status}`;
      }
      const wasDone = new Set(
        before.actions.filter((row) => row.done_at).map((row) => row.id),
      );
      if (after.actions.some((row) => row.done_at && !wasDone.has(row.id))) {
        return `${after.business.domain}: an action was marked done`;
      }
    }
    return null;
  },

  'the Monday task never changes a business set aside': (step) => {
    if (!TASK_OPS.includes(step.command.op)) return null;
    for (const before of step.before.bundles) {
      if (before.business.status !== 'disqualified') continue;
      const after = bundleOf(step.after, before.business.id);
      if (JSON.stringify(after) !== JSON.stringify(before)) {
        return `${before.business.domain}: changed while set aside`;
      }
    }
    return null;
  },

  'the Monday task never changes a contact who opted out': (step) => {
    if (!TASK_OPS.includes(step.command.op)) return null;
    for (const before of step.before.bundles) {
      const after = bundleOf(step.after, before.business.id);
      for (const contact of before.contacts) {
        if (!contact.opted_out) continue;
        const now = after?.contacts.find((row) => row.id === contact.id);
        // Naming another primary contact demotes this one: the only change.
        const same = (row: typeof contact | undefined) =>
          JSON.stringify(row && { ...row, is_primary: false });
        if (same(now) !== same(contact)) {
          return `${before.business.domain}: ${contact.first_name} changed after opting out`;
        }
      }
    }
    return null;
  },

  'the status menu lands on the status picked': (step) => {
    const { command } = step;
    if (command.op !== 'changeStatus' || step.error || !step.ran) return null;
    const after = bundleOf(step.after, step.businessId);
    return after && after.business.status !== command.to
      ? `asked for ${command.to}, got ${after.business.status}`
      : null;
  },
} satisfies Record<string, Invariant>;

export type InvariantName = keyof typeof INVARIANTS;

/**
 * Broken by a sequence of calls: each has its minimal reproduction in
 * repository.invariants.spec.ts. Everything else is in `HELD`.
 */
export const REFUTED: InvariantName[] = [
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
];

export const HELD = (Object.keys(INVARIANTS) as InvariantName[]).filter(
  (name) => !REFUTED.includes(name),
);
