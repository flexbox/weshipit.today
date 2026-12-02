import type { GridState } from './grid-state';
import { toTileView } from './tile-view';
import { yearOf, type YearsState } from './year-state';

// Prefilled posts for the share buttons. Each post carries the person's own
// picks, a question, and a link back to the site.

export const PUBLIC_URL = 'https://9frameworks.weshipit.today/';

const X_LIMIT = 280;
const X_URL_LENGTH = 23; // X counts every link as 23 characters.
const BLUESKY_LIMIT = 300;

export interface ShareCopy {
  /** Call to action placed before the site link, e.g. "Build your grid". */
  cta: string;
  intro: string;
  /** The picks, dropped first when a post runs over the platform limit. */
  list?: string;
  question: string;
  /** One-line stand-in for `list` when the list doesn't fit. */
  summary?: string;
}

export interface SharePost {
  text: string;
  /** Passed as X's `url` param so the grid link becomes the card. */
  url?: string;
}

const nameOf = (id: string) => toTileView({ id })?.name;

export function nineShareCopy(state: GridState): ShareCopy {
  const names = state.slots.flatMap((slot) => {
    const name = slot && nameOf(slot.id);
    return name ? [name] : [];
  });
  return {
    cta: 'Build your grid',
    intro:
      names.length === 9
        ? 'The 9 frameworks that shaped me as a developer, oldest first'
        : 'The frameworks that shaped me as a developer, oldest first',
    list: names.length ? names.join(' → ') : undefined,
    question: 'Which 9 shaped you?',
    summary:
      names.length > 1 ? `From ${names[0]} to ${names.at(-1)}.` : undefined,
  };
}

export function yearsShareCopy(state: YearsState): ShareCopy {
  // Consecutive years with the same pick collapse into one line: 2016–2018.
  const runs: { from: number; name: string; to: number }[] = [];
  state.picks.forEach((pick, index) => {
    const year = yearOf(state, index);
    const name = pick ? nameOf(pick) : undefined;
    if (!name) return;
    const last = runs.at(-1);
    if (last && last.name === name && last.to === year - 1) last.to = year;
    else runs.push({ from: year, name, to: year });
  });
  const first = runs[0];
  const last = runs.at(-1);
  return {
    cta: 'Build your timeline',
    intro: `My framework of the year, every year since ${state.start}`,
    list: runs.length
      ? runs
          .map(({ from, name, to }) =>
            from === to ? `${from} ${name}` : `${from}–${to} ${name}`,
          )
          .join('\n')
      : undefined,
    question: 'What was yours?',
    summary:
      first && last && first !== last
        ? `Started with ${first.name} in ${first.from}, ${last.to} was ${last.name}.`
        : undefined,
  };
}

function join(...parts: (string | undefined)[]) {
  return parts.filter(Boolean).join('\n\n');
}

// The intro takes a colon only when the list follows it.
function lead(copy: ShareCopy, list: string | undefined) {
  return list ? `${copy.intro}:\n\n${list}` : `${copy.intro}.`;
}

function xLength(text: string) {
  return text.replace(/https?:\/\/\S+/g, 'x'.repeat(X_URL_LENGTH)).length;
}

export function xPost(copy: ShareCopy, gridUrl: string): SharePost {
  const cta = `${copy.question} ${copy.cta}: ${PUBLIC_URL}`;
  const candidates = [
    join(lead(copy, copy.list), cta),
    join(lead(copy, undefined), copy.summary, cta),
    join(lead(copy, undefined), cta),
  ];
  // X appends the `url` param after a space.
  const text =
    candidates.find(
      (candidate) => xLength(candidate) + 1 + X_URL_LENGTH <= X_LIMIT,
    ) ?? cta;
  return { text, url: gridUrl };
}

export function linkedInPost(copy: ShareCopy, gridUrl: string): SharePost {
  return {
    text: join(
      lead(copy, copy.list),
      `My grid: ${gridUrl}`,
      `${copy.question} ${copy.cta}: ${PUBLIC_URL}`,
    ),
  };
}

export function blueskyPost(copy: ShareCopy, gridUrl: string): SharePost {
  const cta = `${copy.question} ${copy.cta}: ${PUBLIC_URL}`;
  const grid = `My grid: ${gridUrl}`;
  // Keep the grid link when possible: Bluesky turns it into the image card.
  const candidates = [
    join(lead(copy, copy.list), grid, cta),
    join(lead(copy, undefined), copy.summary, grid, cta),
    join(lead(copy, undefined), grid, cta),
    join(lead(copy, copy.list), cta),
    join(lead(copy, undefined), cta),
  ];
  const text =
    candidates.find((candidate) => [...candidate].length <= BLUESKY_LIMIT) ??
    cta;
  return { text };
}
