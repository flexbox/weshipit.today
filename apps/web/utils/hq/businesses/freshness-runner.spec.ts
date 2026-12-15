/** @jest-environment node */
import { FRESHNESS_USER_AGENT } from './freshness';
import {
  fetchPosting,
  freshnessNotice,
  isPublicHttpUrl,
} from './freshness-runner';

const now = new Date('2026-12-14T08:00:00Z');

const html = (body: string, status = 200) =>
  new Response(`<html><body>${body}</body></html>`, {
    headers: { 'content-type': 'text/html; charset=utf-8' },
    status,
  });

const redirect = (location: string) =>
  new Response(null, { headers: { location }, status: 302 });

/** Answers each URL from a table; an unknown URL is a 404. */
function site(pages: Record<string, () => Response>) {
  return jest.fn(async (input: RequestInfo | URL) =>
    (pages[String(input)] ?? (() => html('not found', 404)))(),
  ) as unknown as typeof fetch & jest.Mock;
}

describe('isPublicHttpUrl', () => {
  it.each(['https://jobs.example.com/offers/1', 'http://example.com/careers'])(
    'accepts %s',
    (url) => {
      expect(isPublicHttpUrl(url)).toBe(true);
    },
  );

  it.each([
    'http://127.0.0.1/x',
    'http://10.0.0.8/x',
    'http://169.254.169.254/latest/meta-data',
    'http://[::1]/x',
    'http://localhost/x',
    'http://intranet/x',
    'http://db.internal/x',
    'http://printer.local/x',
    'file:///etc/passwd',
    'ftp://example.com/x',
    'not a url',
  ])('refuses %s', (url) => {
    expect(isPublicHttpUrl(url)).toBe(false);
  });
});

describe('fetchPosting', () => {
  it('reads a live page and says who is visiting', async () => {
    const fetchImpl = site({
      'https://jobs.example.com/1': () => html('<h1>Développeur mobile</h1>'),
    });

    const verdict = await fetchPosting('https://jobs.example.com/1', now, {
      fetchImpl,
    });

    expect(verdict?.verdict).toBe('live');
    const [, init] = fetchImpl.mock.calls[0];
    expect(init.headers['User-Agent']).toBe(FRESHNESS_USER_AGENT);
    expect(init.redirect).toBe('manual');
  });

  it('follows a redirect to the same posting', async () => {
    const fetchImpl = site({
      'https://example.com/jobs/1': () =>
        redirect('https://jobs.example.com/jobs/1'),
      'https://jobs.example.com/jobs/1': () => html('<h1>Poste</h1>'),
    });

    const verdict = await fetchPosting('https://example.com/jobs/1', now, {
      fetchImpl,
    });

    expect(verdict?.verdict).toBe('live');
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it('reads a redirect to the list of postings as an expired posting', async () => {
    const fetchImpl = site({
      'https://jobs.example.com/jobs': () => html('<h1>Nos offres</h1>'),
      'https://jobs.example.com/jobs/1': () => redirect('/jobs'),
    });

    expect(
      await fetchPosting('https://jobs.example.com/jobs/1', now, { fetchImpl }),
    ).toMatchObject({ reason: 'redirected', verdict: 'expired' });
  });

  it('reads a missing page as an expired posting', async () => {
    expect(
      await fetchPosting('https://jobs.example.com/gone', now, {
        fetchImpl: site({}),
      }),
    ).toMatchObject({ reason: 'not_found', verdict: 'expired' });
  });

  it('never opens LinkedIn, even after a redirect', async () => {
    const fetchImpl = site({
      'https://jobs.example.com/1': () =>
        redirect('https://www.linkedin.com/jobs/view/1'),
    });

    expect(
      await fetchPosting('https://www.linkedin.com/jobs/view/1', now, {
        fetchImpl,
      }),
    ).toEqual({ verdict: 'blocked' });
    expect(fetchImpl).not.toHaveBeenCalled();

    expect(
      await fetchPosting('https://jobs.example.com/1', now, { fetchImpl }),
    ).toEqual({ verdict: 'blocked' });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('never visits a private address, even after a redirect', async () => {
    const fetchImpl = site({
      'https://jobs.example.com/1': () =>
        redirect('http://169.254.169.254/latest/meta-data'),
    });

    expect(
      await fetchPosting('http://127.0.0.1:5432/', now, { fetchImpl }),
    ).toEqual({ verdict: 'failed' });
    expect(fetchImpl).not.toHaveBeenCalled();

    expect(
      await fetchPosting('https://jobs.example.com/1', now, { fetchImpl }),
    ).toEqual({ verdict: 'failed' });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('gives up on a redirect loop', async () => {
    const fetchImpl = site({
      'https://jobs.example.com/1': () => redirect('/1'),
    });

    expect(
      await fetchPosting('https://jobs.example.com/1', now, { fetchImpl }),
    ).toEqual({ verdict: 'failed' });
    expect(fetchImpl).toHaveBeenCalledTimes(6);
  });

  it('reads a network error as a failed visit', async () => {
    const fetchImpl = jest.fn(async () => {
      throw new Error('connect ETIMEDOUT');
    }) as unknown as typeof fetch;

    expect(
      await fetchPosting('https://jobs.example.com/1', now, { fetchImpl }),
    ).toEqual({ verdict: 'failed' });
  });

  it('does not read a page that is not HTML', async () => {
    const fetchImpl = site({
      'https://jobs.example.com/1.pdf': () =>
        new Response('Cette offre n’est plus disponible.', {
          headers: { 'content-type': 'application/pdf' },
        }),
    });

    expect(
      (
        await fetchPosting('https://jobs.example.com/1.pdf', now, {
          fetchImpl,
        })
      )?.verdict,
    ).toBe('live');
  });

  it('says nothing about a page still loading when the run stops', async () => {
    const stop = new AbortController();
    // A site that never answers: only the signal ends the request.
    const fetchImpl = jest.fn(
      (_input: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () =>
            reject(new Error('aborted')),
          );
        }),
    ) as unknown as typeof fetch & jest.Mock;

    const visit = fetchPosting('https://jobs.example.com/1', now, {
      fetchImpl,
      stop: stop.signal,
    });
    stop.abort();

    expect(await visit).toBeNull();
  });

  it('opens no page once the run has stopped', async () => {
    const fetchImpl = site({ 'https://jobs.example.com/1': () => html('ok') });

    expect(
      await fetchPosting('https://jobs.example.com/1', now, {
        fetchImpl,
        stop: AbortSignal.abort(),
      }),
    ).toBeNull();
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});

describe('freshnessNotice', () => {
  const none = {
    checked: 0,
    expired: 0,
    failed: 0,
    live: 0,
    notSaved: 0,
    postponed: 0,
    synced: 0,
    unverifiable: 0,
  };

  it('says so when there is no posting to check', () => {
    expect(freshnessNotice(none)).toBe(
      'Contrôle terminé : aucune offre à vérifier.',
    );
  });

  it('counts what the check read', () => {
    expect(
      freshnessNotice({
        ...none,
        checked: 7,
        expired: 1,
        // Three postings that did not answer, whatever the number of sites.
        failed: 3,
        live: 2,
        unverifiable: 1,
      }),
    ).toBe(
      'Contrôle terminé : 7 offres vérifiées (2 en ligne, 1 expirée, 1 illisible, 3 injoignables).',
    );
  });

  it('does not call a run empty when its results were not saved', () => {
    expect(freshnessNotice({ ...none, notSaved: 2 })).toBe(
      'Contrôle terminé, mais rien n’est enregistré. 2 résultats non enregistrés : la base a refusé l’écriture.',
    );
    expect(freshnessNotice({ ...none, checked: 1, live: 1, notSaved: 1 })).toBe(
      'Contrôle terminé : 1 offre vérifiée (1 en ligne, 0 expirée, 0 illisible, 0 injoignable). 1 résultat non enregistré : la base a refusé l’écriture.',
    );
  });

  it('says how many postings wait for the next day', () => {
    expect(
      freshnessNotice({ ...none, checked: 1, live: 1, postponed: 3 }),
    ).toBe(
      'Contrôle terminé : 1 offre vérifiée (1 en ligne, 0 expirée, 0 illisible, 0 injoignable). 3 offres remises à demain, faute de temps.',
    );
  });
});
