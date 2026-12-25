# weshipit.today

The weshipit.today site sells React Native consulting. Its lead-capture side turns visitors into leads through free tools and resources.

## Lead capture

**Self-Audit**:
A free quiz on the site that a visitor fills in to score one area of their app (stack, security, SPM readiness). It ends with an email form that sends the Report.
_Avoid_: audit, quiz, checklist, survey

**Audit**:
The paid service where the team reviews a client's codebase in depth. A Self-Audit points to it at the end.
_Avoid_: full audit, deep audit

**Check**:
One statement in a Self-Audit that the visitor answers with No, Unknown or Yes.
_Avoid_: question, item

**Category**:
A themed set of Checks shown together as one step of a Self-Audit (e.g. "Secrets & storage").
_Avoid_: section, step

**Gap**:
A Check answered No or Unknown (a skipped Check counts as Unknown). An Unknown Gap is something to verify. A No Gap is confirmed.
_Avoid_: weak spot, blocker, failure, "check first" (for an Unknown Gap, say "verify")

**Priority**:
The ordered group a Gap falls into in a Report. Each Self-Audit defines its own Priorities: effort for SPM readiness, severity for security, impact and effort for the stack.
_Avoid_: category (a category groups Checks on the quiz page, not Gaps in a Report)

**Score**:
The share of Checks answered Yes, out of 100, with Unknown counting as half.

**Verdict**:
The named band a Score falls in, defined by each Self-Audit.
_Avoid_: grade, level

**Report**:
The email a visitor gets after a Self-Audit. It turns their Gaps into an ordered plan, with the fix for each one. A Score on its own is not a Report.
_Avoid_: results, plan email, score email

**Lead**:
A person who left their email through any capture form.
_Avoid_: contact, prospect

## Prospecting

The outbound side, in HQ under "Businesses". It never shares a word, a table or a screen with lead capture: a Lead came to us, a Business did not.

**Business**:
A company that hires in React Native and that David may contact. One Business per web domain.
_Avoid_: lead, prospect, company, account, client

**Job Posting**:
One job offer of a Business, identified by its URL. It is live, expired or unverifiable (the site refuses automated visits).
_Avoid_: job, ad, opening

**Contact**:
A decision-maker of a Business, found on a public page that is kept as its source. At most three per Business, one of them primary. Only used on the prospecting side: a Lead is never called a Contact.
_Avoid_: lead, person, decision-maker (as a type name)

**Signal**:
The one-sentence reason to contact a Business now, for example a Job Posting and how long it has been live.
_Avoid_: trigger, hook, reason

**Action**:
The next thing David does for a Business: a first message, a follow-up or a reminder. A Business has at most one open Action, and HQ computes it.
_Avoid_: task, to-do, step

**Draft**:
The message of an Action, written by the Monday Task or by David, that David edits and sends himself. HQ never sends it.
_Avoid_: template, email

**Monday Task**:
The scheduled Claude task that searches for Businesses every Monday and writes what it finds into HQ through the MCP server. David can also start it from HQ at any time ("Lancer la veille"); it is the same task and the same run.
_Avoid_: veille (in code), bot, agent, scraper

**Monday Session**:
The 30 minutes on Monday morning when David goes through "This week", the top of the Businesses screen: follow-ups due, reminders, then ready Businesses. Under it, the Board shows every Business, those of the session included.

**Board**:
The lower half of the Businesses screen ("Toutes les entreprises"): every Business as a card, in one column per stage: in preparation, ready, contacted, in discussion, customer. HQ computes the column; nobody moves a card. Businesses with no reply or Disqualified are listed under it, folded.
_Avoid_: kanban, pipeline view

**Ready**:
A Business that has everything needed to be contacted: a live Job Posting, a reachable primary Contact, a Signal and a Draft. Until then it is "in preparation", and HQ says what is missing.

**Disqualified**:
A Business that David set aside, with a reason. It never comes back on its own.
_Avoid_: rejected, archived, deleted

**Opted Out**:
A Contact who asked not to be contacted. No new Action and no email lookup for them, ever.
_Avoid_: unsubscribed (that word is for a Lead leaving the newsletter)

**Customer**:
A Business that signed. In code the word is always `customer`, never `client`.

**Bet**:
The hypothesis the prospecting side tests, with the thresholds that would prove it wrong: no call after 3 months, no Customer after 6 months, or 50 Businesses closed without a reply.
