# Invariants of HQ Businesses

Rules the code relies on, most of them without saying so, and what is known about each: proved, tested, refuted or open. Written on 2026-12-25 against `509de5fc`.

This is not every invariant of the repository. It covers the prospecting CRM in `apps/web/utils/hq/businesses`, its form route and the redirect of the two lead routes. [What is not covered](#what-is-not-covered) is listed at the end.

## How to read the status

| Status               | What it means                                                                                                                                                                                                                                         |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `proved: exhaustive` | A test goes through every element of the domain. When the real domain is infinite (dates, strings, histories), the test goes through every class the code can tell apart, and the row or the header of its section says why those classes are enough. |
| `proved: structural` | A short argument from a database constraint, a type or the control flow, with the lines.                                                                                                                                                              |
| `tested (N)`         | Checked on N generated or listed cases. It can still be false.                                                                                                                                                                                        |
| `refuted`            | A counterexample exists. Its test is an `it.failing`: it turns red the day the code is fixed.                                                                                                                                                         |
| `fixed`              | Was refuted; a small fix came with the test in its own commit.                                                                                                                                                                                        |
| `open`               | Not settled.                                                                                                                                                                                                                                          |

Paths without a folder are in `apps/web/utils/hq/businesses/`. `migration` is `apps/web/supabase/migrations/20261214120000_hq_businesses.sql`. "Model" is the generated runs of [repository.invariants.spec.ts](../apps/web/utils/hq/businesses/repository.invariants.spec.ts): sequences of owner and Monday-task calls played against an in-memory copy of the tables ([testing/fake-db.ts](../apps/web/utils/hq/businesses/testing/fake-db.ts)), with every rule checked after every call. 400 sequences of up to about 50 calls on each test run, 2,500 in the longer search (`INVARIANT_RUNS=2500`), one call at a time.

Run them: `cd apps/web && npx jest invariants`.

## Counts

| Status                | Rows                                  |
| --------------------- | ------------------------------------- |
| proved: exhaustive    | 57                                    |
| proved: structural    | 8                                     |
| tested                | 35                                    |
| refuted, left failing | 6 rows, for 5 counterexamples         |
| fixed                 | 20                                    |
| open                  | 2, and 3 more questions without a row |

## The ledger

### Database and lists

| #   | Rule                                                                                                                  | Where it lives                                                                                                     | Who relies on it                                     | Status                                                                   | Test                                                                                          |
| --- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| A1  | The values TypeScript lists for a column are the ones its CHECK accepts, for 10 columns.                              | `model.ts`; migration:27, 49, 53, 55, 78, 86, 107, 108, 133, 140                                                   | Every insert and update.                             | proved: exhaustive                                                       | [model](../apps/web/utils/hq/businesses/model.invariants.spec.ts)                             |
| A2  | The email statuses that mean "no address" are the two the CHECK names.                                                | migration:92; `next-action.ts:65`                                                                                  | `contactChannel`, readiness.                         | proved: exhaustive                                                       | model                                                                                         |
| A3  | The domain pattern of `schemas.ts` is the one of the CHECK, character for character.                                  | `schemas.ts:10`; migration:15                                                                                      | A4.                                                  | proved: exhaustive                                                       | model                                                                                         |
| A4  | A domain that reaches the table is accepted by the CHECK.                                                             | `schemas.ts:24` returns a value only when the pattern of A3 matches it.                                            | `upsertBusiness`.                                    | proved: structural                                                       | also [schemas](../apps/web/utils/hq/businesses/schemas.invariants.spec.ts), 305,816 spellings |
| A5  | Every member of a list has a label, in 5 label maps.                                                                  | `model.ts`, `board.ts`                                                                                             | The screens.                                         | proved: exhaustive                                                       | model                                                                                         |
| A6  | A business has at most one open action.                                                                               | Partial unique index, migration:124.                                                                               | `openAction` takes the first one (`sync.ts:56`).     | proved: structural                                                       | also Model                                                                                    |
| A7  | A business has at most one primary contact.                                                                           | Partial unique index, migration:100.                                                                               | `primaryContact` takes the first one (`sync.ts:59`). | proved: structural                                                       | also model                                                                                    |
| A8  | No row is ever deleted.                                                                                               | No `.delete(` in the folder, the route or the pages; the Monday task has no tool for it (`mcp-server.ts:127-436`). | The history, the bet, the rounds.                    | proved: structural                                                       | also Model, "nothing is ever deleted"                                                         |
| A9  | The in-memory tables refuse what PostgreSQL refuses: the lists, 6 unique indexes, the other CHECKs, the foreign keys. | `testing/fake-db.ts`                                                                                               | Every row marked Model.                              | tested (each list, each unique index and each other CHECK, case by case) | model                                                                                         |

Not modelled by the in-memory tables: two requests at once, `lower()` on names outside ASCII, row-level security, column sizes.

### Dates

The domain is every hour of 2015 to 2035, plus one millisecond each side of every Paris midnight: 42 clock changes. The oracle is the European rule (last Sunday of March and October, 01:00 UTC), written without `Intl`.

| #   | Rule                                                                                                                                 | Where it lives        | Who relies on it                    | Status                                          | Test                                                                              |
| --- | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------- | ----------------------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------- |
| B1  | `parisDayNumber` is the calendar day in Paris.                                                                                       | `dates.ts:15`         | `isDue`, `weekOf`, the session.     | proved: exhaustive (2015–2035)                  | [dates](../apps/web/utils/hq/businesses/dates.invariants.spec.ts)                 |
| B2  | It never goes back, and moves one day at a time.                                                                                     | same                  | The sorts by day.                   | proved: exhaustive (2015–2035)                  | dates                                                                             |
| B3  | It changes at midnight in Paris, to the millisecond, on clock-change days too.                                                       | same                  | "Due today".                        | proved: exhaustive (2015–2035)                  | dates                                                                             |
| B4  | A reminder date is stored so that it falls on the same day in Paris.                                                                 | `sync.ts:109`         | A reminder due "from that morning". | proved: exhaustive (every day)                  | dates                                                                             |
| B5  | `weekOf` is the Monday of the Paris week.                                                                                            | `bet.ts:60`           | Weeks held and skipped.             | proved: exhaustive (2015–2035)                  | dates                                                                             |
| B6  | `addMonths` lands in the month asked, on the same day or the last of a shorter month, keeps order, and does not change its argument. | `bet.ts:66`           | The two deadlines of the bet.       | proved: exhaustive (every day × 1 to 12 months) | dates                                                                             |
| B7  | `monthStart` is the first instant of the UTC month.                                                                                  | `hunter-budget.ts:34` | The monthly Hunter budget.          | proved: exhaustive (every hour of 2026–2030)    | [hunter-budget](../apps/web/utils/hq/businesses/hunter-budget.invariants.spec.ts) |

### The next action

`computeNextAction` only compares its dates with fixed thresholds (7, 21 and 14 days). The domain is 306,000 inputs: 6 statuses × 17 moments (each threshold and either side) × the flags and counts it reads. Enough classes, because no other value changes a branch.

| #   | Rule                                                                                                                                        | Where it lives           | Who relies on it                | Status               | Test                                                                          |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ------------------------------- | -------------------- | ----------------------------------------------------------------------------- |
| C1  | Each status only gets the kinds of action it allows, and nothing throws.                                                                    | `next-action.ts:91`      | `planSync`.                     | proved: exhaustive   | [next-action](../apps/web/utils/hq/businesses/next-action.invariants.spec.ts) |
| C2  | No message is planned without a primary contact who can be reached.                                                                         | `next-action.ts:100`     | The session.                    | proved: exhaustive   | next-action                                                                   |
| C3  | No message is planned for a contact who opted out.                                                                                          | `next-action.ts:65`      | The law (opt-out).              | proved: exhaustive   | next-action                                                                   |
| C4  | Email exactly when an email was found, else LinkedIn.                                                                                       | `next-action.ts:65`      | The drafts.                     | proved: exhaustive   | next-action                                                                   |
| C5  | The first message of a reachable prospect is planned for now.                                                                               | `next-action.ts:91`      | "Ready".                        | proved: exhaustive   | next-action                                                                   |
| C6  | A business in discussion gets a reminder exactly when it has a date, on that date.                                                          | same                     | The reminders.                  | proved: exhaustive   | next-action                                                                   |
| C7  | Follow-up 1 comes 7 days after the first message; follow-up 2 at 21 days and at least a week after follow-up 1.                             | `model.ts:124-127`       | The Monday rhythm.              | proved: exhaustive   | next-action                                                                   |
| C8  | "No reply" comes exactly 14 days after follow-up 2, not before.                                                                             | `model.ts:129`           | The bet.                        | proved: exhaustive   | next-action                                                                   |
| C9  | Once closed, a later `now` never reopens the question.                                                                                      | `next-action.ts:91`      | The daily sync.                 | proved: exhaustive   | next-action                                                                   |
| C10 | The angle of a first message comes from the age of the posting; a follow-up asks whether the hire was made exactly when no posting is live. | `next-action.ts:78-85`   | The drafts.                     | proved: exhaustive   | next-action                                                                   |
| C11 | A contacted business always has a next step: a follow-up or a closing date.                                                                 | `next-action.ts:100-101` | The board ("waiting"), the bet. | refuted, [CE4](#ce4) | next-action                                                                   |

### The sync

`syncBusiness` run twice on every state of a domain of more than 5,000: each status × each open action × each history of messages × each kind of primary contact × drafts by hand or by HQ. Real code, in-memory tables.

| #   | Rule                                                                               | Where it lives                         | Who relies on it                                                                   | Status               | Test                                                            |
| --- | ---------------------------------------------------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------- | -------------------- | --------------------------------------------------------------- |
| D1  | A second sync plans nothing and writes nothing.                                    | `sync.ts:129`                          | "The open action is a copy of what `computeNextAction` answers" (`sync.ts:17-21`). | proved: exhaustive   | [sync](../apps/web/utils/hq/businesses/sync.invariants.spec.ts) |
| D2  | It leaves at most one open action, and none on a closed business.                  | `sync.ts:129`                          | A6, the screens.                                                                   | proved: exhaustive   | sync                                                            |
| D3  | The open action is of the kind the status calls for.                               | same                                   | `viewOf`.                                                                          | proved: exhaustive   | sync                                                            |
| D4  | It never writes a first message itself.                                            | `sync.ts:142`                          | The Monday task writes it.                                                         | proved: exhaustive   | sync                                                            |
| D5  | It only changes a status to close a contacted business as "no reply".              | `repository.ts` (`applyPlan`)          | "The task never changes a status".                                                 | proved: exhaustive   | sync                                                            |
| D6  | Follow-up 2 only once follow-up 1 is done; none after two.                         | `sync.ts:66`                           | The rhythm.                                                                        | proved: exhaustive   | sync                                                            |
| D7  | No open follow-up when the primary contact opted out or cannot be reached.         | `sync.ts:129`                          | C3.                                                                                | proved: exhaustive   | sync                                                            |
| D8  | The open message is for the primary contact, on that contact's channel.            | `sync.ts:182`                          | The drafts.                                                                        | proved: exhaustive   | sync                                                            |
| D9  | Every open email has a subject.                                                    | `sync.ts:188`                          | Shipmail drafts.                                                                   | proved: exhaustive   | sync                                                            |
| D10 | A body written by hand is never replaced.                                          | `sync.ts:210-216`                      | The owner's edits.                                                                 | proved: exhaustive   | sync                                                            |
| D11 | A first message is only touched for its channel, its target and a missing subject. | `sync.ts:142-190`                      | The owner's edits.                                                                 | proved: exhaustive   | sync                                                            |
| D12 | A reminder sits on the date of the business.                                       | `sync.ts:129`                          | The reminders.                                                                     | proved: exhaustive   | sync                                                            |
| D13 | It never marks an action done, and never cancels a done one.                       | same                                   | The history.                                                                       | proved: exhaustive   | sync                                                            |
| D14 | No open message when the primary contact opted out.                                | `sync.ts:142-144`                      | The law (opt-out).                                                                 | fixed, [CE5](#ce5)   | sync                                                            |
| D15 | A subject written by hand is kept.                                                 | `sync.ts:210-211`                      | The owner's edits.                                                                 | refuted, [CE7](#ce7) | sync                                                            |
| D16 | An open LinkedIn message has no subject.                                           | `sync.ts:182-184`; `repository.ts:526` | `setBusinessAction`'s promise.                                                     | fixed, [CE8](#ce8)   | sync                                                            |

### Calls of the owner and of the Monday task

All rows: Model, unless said otherwise.

| #   | Rule                                                                                                                                           | Where it lives                                           | Who relies on it                                                   | Status                                                                             | Test                                                                        |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| E1  | A call only throws a refusal (`BusinessError`), never a raw error.                                                                             | `repository.ts`                                          | The route shows the message.                                       | tested (400 sequences)                                                             | [repository](../apps/web/utils/hq/businesses/repository.invariants.spec.ts) |
| E2  | A call that ends with a sync leaves nothing to sync.                                                                                           | `repository.ts:214`                                      | D1.                                                                | tested (400 sequences)                                                             | repository                                                                  |
| E3  | A cancelled action only comes back when the owner reopens.                                                                                     | `repository.ts:1115`                                     | The history.                                                       | tested (400 sequences)                                                             | repository                                                                  |
| E4  | A closed business has no open action.                                                                                                          | `repository.ts` (`setStatus`)                            | The screens.                                                       | tested (400 sequences)                                                             | repository                                                                  |
| E5  | A follow-up is due at least a week after the last message.                                                                                     | `model.ts:127`                                           | The rhythm.                                                        | tested (400 sequences)                                                             | repository                                                                  |
| E6  | A posting is expired exactly when it has a reason.                                                                                             | `freshness.ts:203`                                       | The badge.                                                         | tested (400 sequences)                                                             | repository                                                                  |
| E7  | An open email has a subject.                                                                                                                   | `sync.ts:188`                                            | Shipmail drafts.                                                   | tested (400 sequences)                                                             | repository                                                                  |
| E8  | At most three contacts per business.                                                                                                           | `repository.ts:422`                                      | Hunter credits.                                                    | tested (400 sequences)                                                             | repository                                                                  |
| E9  | `contacted_at` is set exactly for the statuses that follow a first message.                                                                    | `repository.ts`                                          | The rounds.                                                        | tested (400 sequences)                                                             | repository                                                                  |
| E10 | A done action stays done, and is never cancelled too.                                                                                          | `repository.ts:968-975`                                  | The history.                                                       | tested (400 sequences)                                                             | repository                                                                  |
| E11 | Hunter is never asked about someone who opted out, nor for a business set aside.                                                               | `hunter-budget.ts:95`                                    | The law, the credits.                                              | tested (400 sequences)                                                             | repository                                                                  |
| E12 | Hunter spending stays within the monthly budget.                                                                                               | `hunter-budget.ts:95, 319`                               | The credits.                                                       | tested (400 sequences), one call at a time; two at once is [open](#open-questions) | repository                                                                  |
| E13 | One decision-maker search per business in 90 days.                                                                                             | `hunter-budget.ts:319`                                   | The credits.                                                       | tested (400 sequences)                                                             | repository                                                                  |
| E14 | Statuses only move along the intended edges.                                                                                                   | `repository.ts:1056-1178`                                | The board.                                                         | tested (400 sequences)                                                             | repository                                                                  |
| E15 | The history has one line per message marked done, and one per status change.                                                                   | `repository.ts:139`                                      | The bet.                                                           | tested (400 sequences)                                                             | repository                                                                  |
| E16 | The open action is of the kind its status calls for, and follows the primary contact.                                                          | `sync.ts:129`                                            | The screens.                                                       | tested (400 sequences)                                                             | repository                                                                  |
| E17 | The Monday task never changes a status (the sync that ends its call may close a round, as the daily one would) and never marks a message done. | `mcp-server.ts:127-436` has no tool for either.          | "Tu ne peux ni envoyer, ni supprimer, ni changer un statut."       | proved: structural                                                                 | also Model                                                                  |
| E18 | The Monday task never writes to a contact who opted out. Naming another primary contact demotes them: the only change.                         | `repository.ts:411`                                      | "Un contact opted_out ne se modifie plus."                         | tested (400 sequences)                                                             | repository                                                                  |
| E19 | A call of the Monday task made twice changes nothing the second time.                                                                          | upserts in `repository.ts:256-580`                       | "Rappeler un outil avec les mêmes valeurs ne crée pas de doublon." | tested (200 sequences)                                                             | repository                                                                  |
| E20 | A failed line of history never blocks a click, and changes nothing else.                                                                       | `repository.ts:152`                                      | Every call.                                                        | tested (60 sequences)                                                              | repository                                                                  |
| E21 | The status menu lands on the status picked.                                                                                                    | `repository.ts:1152-1178`                                | "Changer le statut".                                               | fixed, [CE1](#ce1); now tested in the generated runs                               | repository                                                                  |
| E22 | A refused call changes nothing.                                                                                                                | `repository.ts:427-446`                                  | Every refusal message.                                             | fixed, [CE2](#ce2); now tested in the generated runs                               | repository                                                                  |
| E23 | A business with contacts keeps a primary one.                                                                                                  | `repository.ts:417-418, 463`                             | `nextActionFor`.                                                   | fixed, [CE3](#ce3); now tested in the generated runs                               | repository                                                                  |
| E24 | A contacted business with nothing open is waiting for the 14 days.                                                                             | `week.ts:74`                                             | The "waiting" group.                                               | refuted, [CE4](#ce4)                                                               | repository                                                                  |
| E25 | No open message targets a contact who opted out.                                                                                               | `sync.ts:142-144`                                        | The law.                                                           | fixed, [CE5](#ce5); now tested in the generated runs                               | repository                                                                  |
| E26 | A draft HQ wrote greets the contact it is addressed to.                                                                                        | `sync.ts:196-216`                                        | The drafts.                                                        | fixed, [CE6](#ce6); now tested in the generated runs                               | repository                                                                  |
| E27 | `disqualified_reason` is set exactly when the business is set aside.                                                                           | `repository.ts:1091`; migration:39 checks one direction. | The page.                                                          | fixed, [CE9](#ce9); now tested in the generated runs                               | repository                                                                  |
| E28 | `remind_at` is only kept in discussion.                                                                                                        | `repository.ts:1165-1174`                                | The reminders.                                                     | fixed, [CE10](#ce10); now tested in the generated runs                             | repository                                                                  |
| E29 | A follow-up answers a first message marked done.                                                                                               | `repository.ts:1170`                                     | The follow-up text, the bet.                                       | fixed, [CE11](#ce11); now tested in the generated runs                             | repository                                                                  |
| E30 | Follow-up 2 only after follow-up 1 of the same round.                                                                                          | `sync.ts:76`                                             | The rhythm.                                                        | refuted, [CE12](#ce12)                                                             | repository                                                                  |
| E31 | The Monday task leaves a business set aside as it is.                                                                                          | `mcp-server.ts:52`; `docs/hq/businesses-journal.md:140`  | "Écartée : ignorée."                                               | fixed, [CE13](#ce13); now tested in the generated runs                             | repository                                                                  |
| E32 | A call cut off between two writes is repaired by the next sync.                                                                                | `next-action.ts:15-17`; `sync.ts:17-21`                  | No transaction is used.                                            | refuted, [CE14](#ce14)                                                             | repository                                                                  |
| E33 | An id the route accepts is one PostgreSQL can look up.                                                                                         | `schemas.ts:64-66`                                       | "Entreprise introuvable".                                          | fixed, [CE15](#ce15)                                                               | repository                                                                  |
| E34 | A first message is only marked done while the business is ready.                                                                               | `repository.ts:957-965`; `readiness.ts:128`              | The session, the bet.                                              | refuted, [CE16](#ce16)                                                             | repository                                                                  |

### The screens

11,340 businesses: 6 statuses × 7 open actions × 3 due days × 3 snoozes × 5 primary contacts × 6 sets of postings. Rows the sync never leaves are in on purpose. Grouping and placing depend on those classes only; "due" also depends on the day, which B1 to B3 settle.

| #   | Rule                                                                                                                                              | Where it lives                                                                                                                       | Who relies on it                 | Status                                                       | Test                                                            |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------- |
| F1  | A business is in one group, of its own status.                                                                                                    | `week.ts:56-76`                                                                                                                      | The board.                       | proved: exhaustive                                           | [week](../apps/web/utils/hq/businesses/week.invariants.spec.ts) |
| F2  | "Ready" means a reachable contact, a reason, a full draft and a live posting.                                                                     | `week.ts:61-72`; `readiness.ts:128`                                                                                                  | "Nothing unfinished in my list". | proved: exhaustive                                           | week                                                            |
| F3  | Something is missing exactly for a prospect in preparation.                                                                                       | same                                                                                                                                 | The page.                        | proved: exhaustive                                           | week                                                            |
| F4  | A day shows only for the three groups that need a click; "due" from the Paris day of the later of the date and the snooze.                        | `week.ts:79-86`                                                                                                                      | The session.                     | proved: exhaustive (classes)                                 | week                                                            |
| F5  | The Monday session holds exactly the due businesses of those three groups, each once, in order.                                                   | `week.ts:130`                                                                                                                        | The session, the Slack reminder. | proved: exhaustive (classes)                                 | week                                                            |
| F6  | The board shows each business in exactly one place.                                                                                               | `board.ts:38` is a total `Record` over the groups; `board.ts:100-106` walks the two lists its targets are typed from (`:18`, `:30`). | The board.                       | proved: structural                                           | also week                                                       |
| F7  | A card sits under the stage its status says, and the board shows everything the session shows.                                                    | `board.ts:38`                                                                                                                        | The board.                       | proved: exhaustive                                           | week                                                            |
| F8  | A card says "live" exactly when the business has a posting that counts as live.                                                                   | `readiness.ts:79`, same rule as `:25`                                                                                                | The badge against "ready".       | proved: exhaustive                                           | week                                                            |
| F9  | In a column, a card with a day sits above a card without one; in preparation, a live posting first.                                               | `board.ts:71-91`                                                                                                                     | The board.                       | tested (11,340 cards)                                        | week                                                            |
| F10 | A posting counts as live when HQ read it live, or the task saw it within 7 days, to the millisecond; the badge, the readiness and the list agree. | `readiness.ts:25`                                                                                                                    | F2, F8.                          | proved: exhaustive (3 statuses × 2,032 ages)                 | week                                                            |
| F11 | Ages are whole days, never negative; the badge shows the freshest, the angle the oldest.                                                          | `readiness.ts:39-58, 79`                                                                                                             | The drafts.                      | tested (64 pairs)                                            | week                                                            |
| F12 | The bet counts the weeks held, and the full weeks skipped back from last week; the week in progress never counts.                                 | `bet.ts:83`                                                                                                                          | The alerts.                      | proved: exhaustive (1,023 ways to hold 10 Mondays × 21 days) | [bet](../apps/web/utils/hq/businesses/bet.invariants.spec.ts)   |
| F13 | The two deadlines are 3 and 6 months after the first message, and each alert starts on its day unless met.                                        | `bet.ts:83`                                                                                                                          | The alerts.                      | tested (20 cases)                                            | bet                                                             |
| F14 | Each business counts once per column of the bet.                                                                                                  | `bet.ts:83`                                                                                                                          | The banner.                      | proved: exhaustive (6 statuses × 0 to 60 businesses)         | bet                                                             |

### Drafts

| #   | Rule                                                                                                                                        | Where it lives                                                 | Who relies on it       | Status                                                                                          | Test                                                                |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| G1  | The follow-up HQ writes is recognised as its own, has a subject exactly for an email, greets the contact, is signed, and fits the field.    | `drafts.ts:100-125`                                            | D10.                   | proved: exhaustive (2 kinds × 3 angles × 2 channels × 3 subjects)                               | [drafts](../apps/web/utils/hq/businesses/drafts.invariants.spec.ts) |
| G2  | A message written by hand is never taken for HQ's own.                                                                                      | `drafts.ts:118`                                                | D10.                   | tested (1,000 runs)                                                                             | drafts                                                              |
| G3  | A follow-up subject starts with "Re:", and a second pass changes nothing.                                                                   | `drafts.ts:56`                                                 | The thread.            | tested (2,000 runs)                                                                             | drafts                                                              |
| G4  | Every email ends with the way to opt out; a first email says where the contact was found; Hunter is named exactly when it gave the address. | `drafts.ts:24-49`                                              | The CNIL lines.        | proved: exhaustive (4 kinds × 3 channels × 9 contacts)                                          | drafts                                                              |
| G5  | Nothing is added to a LinkedIn message or a reminder.                                                                                       | `drafts.ts:39`                                                 | "Copier".              | proved: exhaustive                                                                              | drafts                                                              |
| G6  | An email always carries the opt-out line.                                                                                                   | `drafts.ts:46` returns the bare body when no contact is given. | The law.               | open: both callers pass a contact today (`act.ts:145`), nothing in the signature says they must | drafts                                                              |
| G7  | A subject HQ writes fits the subject field.                                                                                                 | `drafts.ts:51-63`; `model.ts:139`                              | "Fait", "Enregistrer". | fixed, [CE17](#ce17)                                                                            | drafts                                                              |

### Hunter

`lookUpEmail` is run on 5,888 cases: 8 budgets × 23 answers of the finder × 32 of the verifier. Scores are 0, 1, 89, 90 and 100: the code only compares a score with 90.

| #   | Rule                                                                                                                                                                                            | Where it lives                            | Who relies on it                  | Status                                                                         | Test                                                                              |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| H1  | A lookup never spends more than what is left, and asks nothing when a search cannot be paid.                                                                                                    | `hunter-budget.ts:153, 181`               | The budget.                       | proved: exhaustive                                                             | [hunter-budget](../apps/web/utils/hq/businesses/hunter-budget.invariants.spec.ts) |
| H2  | One line in the ledger per answer from Hunter; the finder once at most, then the verifier once at most, and only on a doubt.                                                                    | `hunter-budget.ts:160-186`                | The budget.                       | proved: exhaustive                                                             | hunter-budget                                                                     |
| H3  | The result is one the contacts table accepts: an address exactly when one was found.                                                                                                            | migration:92                              | `findContactEmail`.               | proved: exhaustive                                                             | hunter-budget                                                                     |
| H4  | "Verified" needs a score of 90 or a "valid"; an invalid or disposable address is dropped; an address paid for is kept when the check fails.                                                     | `hunter-budget.ts:178-216`                | The badge.                        | proved: exhaustive                                                             | hunter-budget                                                                     |
| H5  | A search runs only for a reachable primary contact with no email, of a business not set aside, with a credit left, and not within 90 days of an empty one. Hunter is never called on a refusal. | `hunter-budget.ts:95`                     | The law, the credits.             | proved: exhaustive (3,072 cases)                                               | hunter-budget                                                                     |
| H6  | What is left is between zero and the budget, never more than Hunter says, and less as more is spent.                                                                                            | `hunter-budget.ts:48`                     | H1.                               | tested (392 cases)                                                             | hunter-budget                                                                     |
| H7  | A decision-maker search asks for 1 or 2 people, never more than the free places or the credits; once in 90 days.                                                                                | `hunter-budget.ts:319`                    | The credits.                      | proved: exhaustive (960 cases)                                                 | hunter-budget                                                                     |
| H8  | The titles asked follow the headcount, and a holder of any of them ranks before a stranger.                                                                                                     | `hunter-budget.ts:240-284`                | The targeting of the Monday task. | proved: exhaustive (headcount 0 to 2,000 and unknown; above 300 is one branch) | hunter-budget                                                                     |
| H9  | Ranking loses and invents nobody.                                                                                                                                                               | `hunter-budget.ts:276`                    | `findDecisionMakers`.             | tested (14 people)                                                             | hunter-budget                                                                     |
| H10 | The score stored is a whole number from 0 to 100.                                                                                                                                               | `hunter-budget.ts:196, 215`; migration:79 | The contacts table.               | fixed, [CE20](#ce20)                                                           | hunter-budget                                                                     |
| H11 | A budget variable that is not a number gives the default of 50.                                                                                                                                 | `hunter-budget.ts:24`                     | Every search.                     | fixed, [CE19](#ce19)                                                           | hunter-budget                                                                     |

### Posting checks

| #   | Rule                                                                                                                                         | Where it lives                                              | Who relies on it                  | Status                                      | Test                                                                      |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | --------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------- |
| I1  | `applyVerdict` stores a status and a reason the table accepts, a reason exactly when expired, and never "live" for a page it could not read. | `freshness.ts:203`                                          | The badge.                        | proved: exhaustive (8 states × 14 verdicts) | [freshness](../apps/web/utils/hq/businesses/freshness.invariants.spec.ts) |
| I2  | Only failures in a row count; the second one expires the posting.                                                                            | `freshness.ts:203`, `:33`                                   | No posting closed on one timeout. | proved: exhaustive                          | freshness                                                                 |
| I3  | Outside 2xx the verdict comes from the status alone; a 2xx page is only expired for a reason read on it.                                     | `freshness.ts:158`                                          | I1.                               | proved: exhaustive (statuses 100 to 999)    | freshness                                                                 |
| I4  | LinkedIn is never fetched, under any subdomain, case, port or path, nor through a redirect.                                                  | `freshness.ts:44`; `freshness-runner.ts:117`                | LinkedIn's terms.                 | tested (1,000 runs)                         | freshness                                                                 |
| I5  | …also when the host is written with its root dot.                                                                                            | `freshness.ts:35`                                           | same                              | fixed, [CE18](#ce18)                        | freshness                                                                 |
| I6  | An IP address (v4 in any notation, v6), a name without a dot, `.local`, `.internal`, or anything but http and https is never visited.        | `freshness-runner.ts:89`                                    | No request to a private address.  | tested (3,000 runs)                         | freshness                                                                 |
| I7  | A public name that resolves to a private address is not visited.                                                                             | `freshness-runner.ts:89` reads the name, never the address. | same                              | open: needs the network to test             | none                                                                      |

### Inputs

| #   | Rule                                                                                                                        | Where it lives      | Who relies on it                                | Status                                         | Test                                                                  |
| --- | --------------------------------------------------------------------------------------------------------------------------- | ------------------- | ----------------------------------------------- | ---------------------------------------------- | --------------------------------------------------------------------- |
| J1  | One business gets the same domain however its address is typed (scheme, www, user, port, path, case, final dot).            | `schemas.ts:17`     | One business per domain (unique, migration:14). | tested (grid of 305,816 spellings, 2,000 runs) | [schemas](../apps/web/utils/hq/businesses/schemas.invariants.spec.ts) |
| J2  | Normalising a stored domain gives it back.                                                                                  | `schemas.ts:17`     | Lookups by domain.                              | fixed, [CE21](#ce21)                           | schemas                                                               |
| J3  | A LinkedIn profile has one spelling: https, www, no trailing part.                                                          | `schemas.ts:31`     | One contact per profile (unique, migration:97). | tested (1,000 runs)                            | schemas                                                               |
| J4  | …whatever the case it was copied in.                                                                                        | `schemas.ts:31`     | same                                            | fixed, [CE22](#ce22)                           | schemas                                                               |
| J5  | A URL that reaches a table is http or https; a contact has a first name, a last name, a source page and a lower-case email. | `schemas.ts:43-135` | The page (links), the law (source).             | tested (1,000 runs)                            | schemas                                                               |

### The launch lock

| #   | Rule                                                                                                                                 | Where it lives                                                                                                                               | Who relies on it    | Status                  | Test                                                                          |
| --- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ----------------------- | ----------------------------------------------------------------------------- |
| K1  | Two requests at the same instant cannot both take the launch.                                                                        | One UPDATE with its condition in the WHERE (`repository.ts:1327-1332`); PostgreSQL checks it again on the row once the first writer commits. | "Lancer la veille". | proved: structural      | none (the in-memory tables run one call at a time)                            |
| K2  | A second launch is refused for 15 minutes, with a wait that adds up, and passes after.                                               | `repository.ts:1319`                                                                                                                         | same                | tested (4,200 instants) | [task-launch](../apps/web/utils/hq/businesses/task-launch.invariants.spec.ts) |
| K3  | In any sequence of clicks, releases and waits, no two launches run within 15 minutes, and only the holder releases or links its run. | `repository.ts:1363-1396`                                                                                                                    | same                | tested (500 sequences)  | task-launch                                                                   |
| K4  | The button refuses only while the screen shows a launch.                                                                             | `repository.ts:1309` against `:1331`                                                                                                         | The message shown.  | fixed, [CE23](#ce23)    | task-launch                                                                   |

### Access

| #   | Rule                                                                                                        | Where it lives                                                                                                                                                                                                               | Who relies on it                 | Status                                                                                 | Test                                                              |
| --- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| L1  | A machine caller gets in exactly when its header carries the configured secret; nobody gets in without one. | `token.ts:16`                                                                                                                                                                                                                | `/api/mcp`, the two cron routes. | tested (4,000 runs)                                                                    | [token](../apps/web/utils/hq/businesses/token.invariants.spec.ts) |
| L2  | The redirect of a form route stays on this site, under `/hq`.                                               | `pages/api/hq/businesses/act.ts:74`, `delete-lead.ts`, `followup.ts`                                                                                                                                                         | "Only HQ pages".                 | fixed, [CE24](#ce24); now proved: structural, and tested on 64,420 addresses per route | [return-to](../apps/web/utils/hq/return-to.invariants.spec.ts)    |
| L3  | Every `/api/hq` route that reads or writes checks the owner before anything else.                           | `getOwner` is the first statement after the method check in `act.ts`, `delete-lead.ts`, `delete-magnet.ts`, `followup.ts`, `leads-csv.ts`, `magnets.ts`, `metrics.ts`. `login`, `logout` and `auth/callback` are the way in. | Everything.                      | proved: structural                                                                     | none                                                              |

Why L2 holds now: `safeReturnTo` answers the path and query of a URL parsed against `http://hq`, only when its origin is still `http://hq` and its path starts with `/hq`. A string that starts with `/hq` followed by `/`, `?` or nothing is read by a browser as a path on the same site, and parsing a path already parsed changes nothing.

## Counterexamples

Each one is an `it.failing` in the spec named, unless marked fixed. Still open: CE4, CE7, CE14 and CE16, which wait for a decision of the owner, and CE12, left as it is.

### CE1

**"Contactée" picked by hand on a business closed without reply closes again.** Rule E21.

- Reproduction: first message, two follow-ups, 14 days: "sans réponse". Then "Changer le statut" → "Contactée". The status is "sans réponse" again.
- Why: `changeStatus` keeps the old `contacted_at` (`repository.ts:1170`), so the sync that ends the call still sees two follow-ups and 14 days of silence.
- Reachable: UI, the page of the business.
- Impact: the menu does nothing but add two lines to the history. A new round needs "Rouvrir" first.
- Suggested fix: start a new round (`contacted_at = now`) when the menu moves a closed business to "Contactée", or do not offer that entry for a closed business.
- Fixed: "Contactée" picked by hand now starts a round (`contacted_at` is the moment of the click).

### CE2

**A refused contact removes the primary contact.** Rule E22.

- Reproduction: a business whose primary contact is Ada. Add Ben as primary, with a LinkedIn profile another contact already has. The call is refused; Ada is no longer primary.
- Why: `upsertContact` demotes the primary contact, then inserts; the unique index on profiles refuses the insert and the demotion stays (`repository.ts:427-446, 473-478`).
- Reachable: UI (the contact form) and the Monday task.
- Impact: no primary contact. A contacted business loses its follow-up at the next sync and is never closed (CE4).
- Suggested fix: check the profile before demoting, or do both writes in one database function.
- Fixed: `upsertContact` checks the LinkedIn profile before it writes anything, for a new contact and for a known one.

### CE3

**`is_primary: false` on the only primary contact leaves none.** Rule E23.

- Reproduction: `upsert_business_contact` for the existing primary contact with `is_primary: false`.
- Reachable: the Monday task only; the form never sends the field.
- Impact: as CE2.
- Suggested fix: ignore `is_primary: false` for the current primary contact.
- Fixed: `is_primary: false` is only applied when another contact is primary. The first contact of a business is primary whatever the call says.

### CE4

**A contacted business whose primary contact has no email and no LinkedIn is never followed up and never closed.** Rules C11, E24.

- Reproduction: a contacted business; "Rendre principal" on a contact with neither. `computeNextAction` answers nothing, whatever the follow-ups and the days.
- Why: the test on the channel returns before the test that closes a round (`next-action.ts:100-101`).
- Reachable: UI.
- Impact: the follow-up is cancelled, the business leaves the session, shows as "waiting" (two follow-ups sent) on the board, never becomes "sans réponse" and never counts in the bet.
- Suggested fix: close the round on its dates before looking at the channel, and give the board a word for "nobody to write to".

### CE5

**A draft stays open for a contact who opted out.** Rules D14, E25.

- Reproduction: the Monday task demotes the contact (`is_primary: false`), the owner clicks "Ne plus contacter" on them. The first message written for them stays open.
- Why: the draft of a prospect is kept without a look at who it was written for (`sync.ts:142-144`).
- Reachable: the Monday task, then the UI.
- Impact: low. The draft cannot be marked done (`repository.ts:959`), but it stays with the name of someone who said no.
- Suggested fix: cancel an open message whose `contact_id` opted out, in `optOutContact`.
- Fixed: the sync cancels the draft of a spotted business when its primary contact, or the person it was written for, opted out.

### CE6

**HQ's follow-up says "Bonjour Ada," to Ben.** Rule E26.

- Reproduction: a follow-up written by HQ is open; "Rendre principal" on another contact. The target changes, the text does not.
- Why: HQ recognises its own text by rebuilding it with the first name of today's primary contact (`sync.ts:196-216`). After the change it no longer matches, counts as written by hand and is kept.
- Reachable: UI.
- Impact: a draft with the wrong first name, ready to send.
- Suggested fix: recognise HQ's text with the first name of the contact the action was addressed to (`contact_id`), before retargeting.
- Fixed: HQ's text is recognised with the first name of the contact the draft was addressed to, then rewritten for the new primary contact.

### CE7

**A subject edited by hand is put back by the daily sync.** Rule D15.

- Reproduction: edit the subject of a follow-up HQ wrote, leave the body, "Enregistrer". The next sync writes HQ's subject again.
- Why: only the body says whether a follow-up is still HQ's own (`sync.ts:210-211`).
- Reachable: UI.
- Impact: the edit is lost without a word. The same holds for the reason (`signal`).
- Suggested fix: compare subject and body, or keep a flag "edited".

### CE8

**A draft that moves to LinkedIn keeps its email subject.** Rule D16.

- Reproduction: an email draft; the primary contact becomes one with LinkedIn only. Channel `linkedin`, subject still set.
- Reachable: UI or the Monday task.
- Impact: none seen; the screens hide the subject of a LinkedIn message. `setBusinessAction` writes null there (`repository.ts:526`), the sync does not (`sync.ts:182-184`).
- Suggested fix: clear the subject when the channel becomes LinkedIn.
- Fixed: the sync clears the subject of a first message or a follow-up when its channel is LinkedIn. A subject written by hand is lost with it, as it already was through `setBusinessAction`.

### CE9

**A customer keeps the reason it was set aside for.** Rule E27.

- Reproduction: a business set aside; "Changer le statut" → "Cliente".
- Why: `markCustomer` leaves `disqualified_reason` (`repository.ts:1091`); the CHECK only looks the other way (migration:39).
- Reachable: UI. Impact: a stale reason, shown nowhere today.
- Suggested fix: clear it in `markCustomer`.
- Fixed: `markCustomer` clears the reason.

### CE10

**An old reminder date comes back, already late.** Rule E28.

- Reproduction: in discussion with a reminder; "Changer le statut" → "Contactée"; weeks later, "A répondu". The reminder of the first conversation is due at once.
- Why: `changeStatus` does not clear `remind_at` (`repository.ts:1165-1174`); `markCustomer`, `disqualify` and `reopen` do. By a hand-made request, `saveNote` also sets a date on a business that is not in discussion.
- Reachable: UI.
- Impact: a reminder for a date picked in another conversation.
- Suggested fix: clear `remind_at` whenever the status leaves "en discussion".
- Fixed: `changeStatus` clears `remind_at` unless the status picked is "en discussion". The `saveNote` case by a hand-made request is still open.

### CE11

**"Contactée" picked by hand on a prospect plans a follow-up to a message HQ never saw.** Rule E29.

- Reproduction: a ready business; "Changer le statut" → "Contactée". A follow-up is planned, with HQ's text "Je reviens vers vous au sujet de mon message de la semaine dernière".
- Reachable: UI. It is what the menu is for when the message left outside HQ.
- Impact: the draft the task wrote is cancelled, the history has no message, and the bet does not count the business as contacted (`bet.ts:98-102`).
- Suggested fix: write a `message_sent` line (first message, sent outside HQ) when the menu moves a prospect to "Contactée".
- Fixed: "Contactée" picked by hand records a first message sent outside HQ: the open draft is marked done, or a line with no draft is written, and the history gets a `message_sent` line the bet counts.

### CE12

**A new round started within a second of a follow-up begins at follow-up 2.** Rule E30.

- Why: a round counts messages done up to one second before `contacted_at` (`sync.ts:76`).
- Reachable: three calls inside one second, so a script only.
- Impact: none by hand.
- Suggested fix: none needed; say so next to the 1,000 ms.
- Left as it is, on purpose: the reason is written next to the 1,000 ms in `sync.ts`. Its test stays an `it.failing`.

### CE13

**The Monday task can write to a business set aside.** Rule E31.

- Reproduction: set a business aside, then call `upsert_business`, `upsert_job_posting` and `upsert_business_contact` (with `is_primary`) for it. All three write.
- Why: only `setBusinessAction` and the two Hunter calls check the status. `upsert_business` answers "écartée" after having written (`mcp-server.ts:268-271`).
- Reachable: the Monday task only, when it does not follow its instructions.
- Impact: the business is renamed, gets postings and contacts, and its primary contact is replaced. After an opt-out, that replacement lets "Rouvrir" pass, which was refused until then (`repository.ts:1117`); a plain test states this as it behaves today.
- Suggested fix: refuse the three writes for a business set aside, with the note the tool already returns.
- Fixed: `upsertBusiness` returns a business set aside as it is to the Monday task, and `upsertJobPosting` and `upsertContact` refuse the task's call with the note. The owner's forms still write, so a new primary contact can be added before "Rouvrir"; the plain test now states that.

### CE14

**A call cut off between two writes is not always repaired.** Rule E32.

- Reproduction: each call is run once per write it makes, with that write refused, then `syncAll` runs. Nine cuts stay broken; the snapshot in the spec lists them. Five kinds: a first message done on a business still "repérée" (from "Fait", or from "Contactée" picked by hand); a business closed with its action still open (`syncAll` only reads active businesses, `repository.ts:230`); a contact opted out with the business not set aside; a business reopened without its draft; a primary contact demoted with the new one not written.
- Reachable: theoretical. It takes a database error in the middle of a request.
- Impact: a state no button leads out of cleanly.
- Suggested fix: one database function per call that makes several writes, or let `syncAll` also read closed businesses with an open action.

### CE15

**36 dashes pass as an id and come back as a raw database error.** Rule E33.

- Why: `uuid` in `schemas.ts:64-66` is 36 characters among hex digits and dashes.
- Reachable: a hand-made request only. Impact: a generic error instead of "Entreprise introuvable".
- Suggested fix: `z.uuid()`.
- Fixed: `uuid` is `z.guid()`: the 8-4-4-4-12 shape PostgreSQL reads, whatever the version.

### CE16

**A first message can be marked done for a business that is no longer ready.** Rule E34.

- Reproduction: a ready business; its only posting expires; mark the action done. It passes.
- Why: `markDone` checks the contact and the body (`repository.ts:957-965`), not `missingPieces`.
- Reachable: a hand-made request, or a card left open in a tab while the posting expires.
- Impact: a business contacted, and counted in the bet, on a reason that no longer holds.
- Suggested fix: refuse in `markDone` when `missingPieces` is not empty, for a first message.

### CE17

**HQ writes subjects longer than the field accepts.** Rule G7.

- Reproduction: a first subject of 147 characters gives a follow-up subject of 151 ("Re: " in front). A business name of 133 characters gives "React Native chez …" of 151; 129 is enough for its follow-up. The field takes 150 (`model.ts:139`).
- Why: nothing checks what `fallbackSubject` and `followUpSubject` return; the sync writes it straight to the table.
- Reachable: UI. A subject that long is rare.
- Impact: "Fait" and "Enregistrer" send the draft back through `draftFields` (`act.ts:92-99`), which refuses it until the owner shortens a subject they never typed.
- Suggested fix: cut the subject to 150 where it is built.
- Fixed: `fallbackSubject` and `followUpSubject` cut what they build to 150 characters, with "…" where it was cut.

### CE18

**Fixed. A host written with its root dot was fetched as if it were another site.** Rule I5.

- Reproduction: `https://www.linkedin.com./jobs/view/1` was not seen as LinkedIn and was fetched. `http://localhost./admin` passed the guard on private names.
- Reachable: a posting URL from the Monday task or the posting form.
- Fix: `0e2d459f`, the root dot is removed before the host is compared. I7 stays open.

### CE19

**A budget variable left blank means a budget of zero.** Rule H11.

- Reproduction: `HUNTER_MONTHLY_CREDIT_BUDGET=" "`. `Number(' ')` is 0 and the string is truthy.
- Reachable: a mistake in the environment variables.
- Impact: every search is refused as "budget épuisé". No credit is lost.
- Suggested fix: trim before the test.
- Fixed: a variable that is blank once trimmed gives the default.

### CE20

**The score of an address the check threw out is stored as it came.** Rule H10.

- Reproduction: the verifier answers "invalid" with a score of 12.4. The result carries 12.4 for an integer column.
- Why: the address kept is rounded and bounded (`hunter-budget.ts:215`); the one thrown out is not (`:196`), and the client lets any finite number through (`hunter.ts:308`).
- Reachable: theoretical. Hunter documents whole scores from 0 to 100.
- Impact: the update of the contact would be refused after the credits were spent, and the search paid again.
- Suggested fix: round and bound in the client.
- Fixed: the score of an address thrown out is rounded and bounded like the one kept, where the result is built (`hunter-budget.ts`). The client still passes Hunter's number through.

### CE21

**`normalizeDomain` is not stable on "www.www.".** Rule J2.

- Reproduction: `www.www.example.com` is stored as `www.example.com`, and a later lookup of that value looks for `example.com`.
- Reachable: theoretical. Impact: two businesses for one company.
- Suggested fix: remove every leading "www.".
- Fixed: every leading "www." is removed.

### CE22

**One LinkedIn profile, two spellings.** Rule J4.

- Reproduction: `…/in/Ada-Stone` and `…/in/ada-stone` are kept as typed. LinkedIn reads both as one profile; the unique index compares the text.
- Reachable: UI or the Monday task, by pasting the same profile in another case.
- Impact: the same person recorded twice, in one business or in two.
- Suggested fix: lower-case the name of the profile.
- Fixed: the name of the profile is stored in lower case. Profiles saved before the fix keep the case they were typed in: the same person pasted again in lower case would not match one of those.

### CE23

**At 15 minutes to the millisecond, the launch is refused and the screen shows none.** Rule K4.

- Why: taking asks for a launch strictly older than 15 minutes (`repository.ts:1331`), holding for one strictly younger (`:1309`).
- Reachable: theoretical, one millisecond in 15 minutes. The next click passes.
- Impact: the message "vient d'être lancée" for a launch that is 15 minutes old.
- Suggested fix: `lte` in the UPDATE.
- Fixed: the UPDATE takes a launch that is at least 15 minutes old (`lte`).

### CE24

**Fixed. `returnTo` could point the redirect at another site.** Rule L2.

- Reproduction: `returnTo=/hq/businesses/../..//example.com` passed the check, which read the address as typed. The route then sent back the path as `new URL()` rewrites it: `//example.com`, another site for a browser. The same in `delete-lead` and `followup` on their error path, with `/hq/..//example.com`.
- Reachable: only by a request the signed-in owner sends. The pages build `returnTo` themselves, and the session cookie does not travel with a form posted from another site.
- Impact: none found today; the guard did not do what its comment said.
- Fix: `a831fbc3`, the three routes judge the rewritten address.

## Open questions

- **Two requests at once.** The in-memory tables run one call at a time. Not examined: two Hunter lookups that both read the same budget before either spends (E12), two contacts added at once past the limit of three (E8). The open-action and primary-contact rules are safe by their unique indexes (A6, A7), and the launch by K1.
- **Timestamps compared as text** (`sync.ts:78`, `repository.ts:98, 101`). `localeCompare` puts a whole second after a fraction of the same second (`"…:00+00:00"` after `"…:00.5+00:00"`). Two rows written within one second could be read in the wrong order. No case built from the screens.
- **A public name that resolves to a private address** (I7).
- **An email without a contact has no opt-out line** (G6).
- **The budget month is UTC**, when every other day in HQ is a Paris day (`hunter-budget.ts:33`). Stated in the code; between midnight and 01:00 or 02:00 in Paris on the 1st, the budget is still last month's.

## What is not covered

- `monday-task.ts`, `reminder.ts`, `reminder-runner.ts`, `hunter.ts` (the HTTP client), the parsing of pages in `freshness.ts` (`readValidThrough`, `saysFilled`, `redirectedToList`), and the React pages and components: read, no invariant spec.
- `mcp-server.ts`: its calls are in the model through the repository; the tool layer itself (argument parsing, the heartbeat) is not.
- Row-level security and the migrations other than the lists, checks and indexes named above.
- The rest of the repository (`apps/web/utils/hq/*` outside this folder, `proxy.ts`, `og`, `slugify`, the tools lists, the sitemap, `libs/*`, `apps/9frameworks`, `apps/davidl-fr`, `apps/banner-preview`): nothing added here. Those files already have `*.property.spec.*` tests from another pass, which this one did not edit or repeat.
