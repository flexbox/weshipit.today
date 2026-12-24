/** @jest-environment node */
import { createHunterClient, HunterError } from './hunter';

function fakeFetch(
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
) {
  return jest.fn(
    async () =>
      new Response(body === null ? null : JSON.stringify(body), {
        headers,
        status,
      }),
  ) as unknown as typeof fetch & jest.Mock;
}

const person = { domain: 'example.com', firstName: 'Jane', lastName: 'Doe' };

describe('Hunter client', () => {
  it('sends the key in a header, never in the URL', async () => {
    const fetchImpl = fakeFetch(200, { data: { email: null } });
    await createHunterClient('secret-key', fetchImpl).findEmail(person);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(String(url)).toBe(
      'https://api.hunter.io/v2/email-finder?domain=example.com&first_name=Jane&last_name=Doe',
    );
    expect(String(url)).not.toContain('secret-key');
    expect(init.headers['X-API-KEY']).toBe('secret-key');
  });

  it('reads a found email, its score and what it cost', async () => {
    const fetchImpl = fakeFetch(
      200,
      {
        data: {
          email: 'Jane@Example.com',
          score: 97,
          verification: { date: '2026-12-01', status: 'valid' },
        },
      },
      { 'X-Credits-Used': '1' },
    );
    await expect(
      createHunterClient('k', fetchImpl).findEmail(person),
    ).resolves.toEqual({
      credits: 1,
      email: 'jane@example.com',
      found: true,
      score: 97,
      verification: 'valid',
    });
  });

  it('charges nothing when no email is found', async () => {
    await expect(
      createHunterClient(
        'k',
        fakeFetch(200, { data: { email: null } }),
      ).findEmail(person),
    ).resolves.toEqual({ claimed: false, credits: 0, found: false });
    await expect(
      createHunterClient('k', fakeFetch(404, { errors: [] })).findEmail(person),
    ).resolves.toEqual({ claimed: false, credits: 0, found: false });
  });

  it('reports a person who asked Hunter to stop', async () => {
    await expect(
      createHunterClient(
        'k',
        fakeFetch(451, { errors: [{ code: 451, id: 'claimed_email' }] }),
      ).findEmail(person),
    ).resolves.toEqual({ claimed: true, credits: 0, found: false });
  });

  it.each([
    [401, { errors: [{ id: 'authentication_failed' }] }, 'auth'],
    [429, { errors: [{ id: 'usage_limit' }] }, 'quota'],
    [403, { errors: [{ id: 'too_many_requests' }] }, 'rate_limit'],
    [400, { errors: [{ id: 'wrong_params' }] }, 'invalid'],
    [503, null, 'unavailable'],
  ])('turns a %s into a HunterError', async (status, body, kind) => {
    const call = createHunterClient('k', fakeFetch(status, body)).findEmail(
      person,
    );
    await expect(call).rejects.toBeInstanceOf(HunterError);
    await expect(call).rejects.toMatchObject({ kind });
  });

  it('turns a network failure into a HunterError', async () => {
    const fetchImpl = jest.fn(async () => {
      throw new TypeError('fetch failed');
    }) as unknown as typeof fetch;
    await expect(
      createHunterClient('k', fetchImpl).findEmail(person),
    ).rejects.toMatchObject({ kind: 'unavailable' });
  });

  it('reads a verification', async () => {
    await expect(
      createHunterClient(
        'k',
        fakeFetch(200, { data: { score: 88, status: 'accept_all' } }),
      ).verifyEmail('jane@example.com'),
    ).resolves.toEqual({
      credits: 0.5,
      done: true,
      score: 88,
      status: 'accept_all',
    });
  });

  it('says when a verification is still running', async () => {
    await expect(
      createHunterClient('k', fakeFetch(202, { data: {} })).verifyEmail(
        'jane@example.com',
      ),
    ).resolves.toEqual({ credits: 0, done: false });
  });

  it('reads what the plan has left, with one pool or two', async () => {
    await expect(
      createHunterClient(
        'k',
        fakeFetch(200, {
          data: {
            requests: {
              searches: { available: 50, used: 20 },
              verifications: { available: 100, remaining: 90, used: 10 },
            },
            reset_date: '2026-12-22',
          },
        }),
      ).account(),
    ).resolves.toEqual({
      resetDate: '2026-12-22',
      searchesRemaining: 30,
      verificationsRemaining: 90,
    });
    await expect(
      createHunterClient(
        'k',
        fakeFetch(200, {
          data: { requests: { credits: { remaining: 12 } } },
        }),
      ).account(),
    ).resolves.toMatchObject({ searchesRemaining: 12 });
  });

  describe('Domain Search', () => {
    const search = {
      domain: 'example.com',
      jobTitles: ['CTO', 'Co-founder'],
      limit: 2,
    };

    it('filters by job title with a small limit, key in a header', async () => {
      const fetchImpl = fakeFetch(200, { data: { emails: [] } });
      await createHunterClient('secret-key', fetchImpl).searchDomain(search);
      const [url, init] = fetchImpl.mock.calls[0];
      expect(String(url)).toBe(
        'https://api.hunter.io/v2/domain-search?domain=example.com&job_titles=CTO%2CCo-founder&limit=2&type=personal',
      );
      expect(init.headers['X-API-KEY']).toBe('secret-key');
    });

    it('reads named people, their sources and what it cost', async () => {
      const fetchImpl = fakeFetch(
        200,
        {
          data: {
            emails: [
              {
                confidence: 94,
                first_name: 'Jane',
                last_name: 'Doe',
                linkedin: 'jane-doe',
                position: 'Co-founder & CTO',
                sources: [
                  { still_on_page: false, uri: 'https://old.example.com/a' },
                  { still_on_page: true, uri: 'https://example.com/team' },
                ],
                value: 'Jane@Example.com',
                verification: { status: 'valid' },
              },
              // No name: dropped, but still charged.
              { confidence: 80, first_name: null, value: 'x@example.com' },
            ],
          },
        },
        { 'X-Credits-Used': '2' },
      );
      await expect(
        createHunterClient('k', fetchImpl).searchDomain(search),
      ).resolves.toEqual({
        credits: 2,
        people: [
          {
            confidence: 94,
            email: 'jane@example.com',
            firstName: 'Jane',
            lastName: 'Doe',
            linkedin: 'https://www.linkedin.com/in/jane-doe',
            position: 'Co-founder & CTO',
            sources: ['https://example.com/team', 'https://old.example.com/a'],
            verification: 'valid',
          },
        ],
      });
    });

    it('counts 1 credit per address when the response says nothing', async () => {
      const result = await createHunterClient(
        'k',
        fakeFetch(200, {
          data: {
            emails: [
              { first_name: 'A', last_name: 'B', value: 'a@example.com' },
              { first_name: 'C', last_name: 'D', value: 'c@example.com' },
            ],
          },
        }),
      ).searchDomain(search);
      expect(result.credits).toBe(2);
      expect(result.people).toHaveLength(2);
    });

    it('charges nothing when nobody is found', async () => {
      await expect(
        createHunterClient(
          'k',
          fakeFetch(200, { data: { emails: [] } }),
        ).searchDomain(search),
      ).resolves.toEqual({ credits: 0, people: [] });
    });

    it('turns a refused key into an auth error', async () => {
      await expect(
        createHunterClient(
          'k',
          fakeFetch(401, { errors: [{ details: 'bad key' }] }),
        ).searchDomain(search),
      ).rejects.toMatchObject({ kind: 'auth' });
    });
  });
});
