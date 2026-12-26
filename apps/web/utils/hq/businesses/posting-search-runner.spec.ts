/** @jest-environment node */
import { gzipSync } from 'node:zlib';
import type { JobPosting } from './model';
import { WTTJ_SITEMAP_INDEX } from './posting-search';
import {
  findJobPostings,
  MAX_POSTINGS_PER_SEARCH,
  type PostingSearch,
  SEARCH_USER_AGENT,
  searchPostings,
} from './posting-search-runner';
import {
  disqualify,
  loadBundle,
  upsertBusiness,
  upsertJobPosting,
} from './repository';
import { businessInput, jobPostingInput } from './schemas';
import { FakeDb } from './testing/fake-db';

const html = (body: string, status = 200) =>
  new Response(`<html><body>${body}</body></html>`, {
    headers: { 'content-type': 'text/html; charset=utf-8' },
    status,
  });

const json = (data: unknown) =>
  new Response(JSON.stringify(data), {
    headers: { 'content-type': 'application/json' },
  });

const xml = (body: string) =>
  new Response(body, { headers: { 'content-type': 'application/xml' } });

const redirect = (location: string) =>
  new Response(null, { headers: { location }, status: 302 });

/** The page a firewall answers in place of the one asked. */
const challenge = () =>
  new Response('', {
    headers: { 'x-amzn-waf-action': 'challenge' },
    status: 202,
  });

const jsonLd = (data: unknown) =>
  `<script type="application/ld+json">${JSON.stringify(data)}</script>`;

/** Answers each URL from a table; an unknown URL is a 404. */
function site(pages: Record<string, () => Response>) {
  return jest.fn(async (input: RequestInfo | URL) =>
    (pages[String(input)] ?? (() => html('not found', 404)))(),
  ) as unknown as typeof fetch & jest.Mock;
}

const visited = (fetchImpl: jest.Mock) =>
  fetchImpl.mock.calls.map(([url]) => String(url));

const WTTJ = 'https://www.welcometothejungle.com';
const SITEMAP = `${WTTJ}/sitemaps/job-listings.0.xml.gz`;

/** The sitemaps of Welcome to the Jungle, listing the given posting pages. */
const wttj = (paths: string[]) => ({
  [WTTJ_SITEMAP_INDEX]: () =>
    xml(
      `<sitemapindex><sitemap><loc>${SITEMAP}</loc></sitemap></sitemapindex>`,
    ),
  [SITEMAP]: () =>
    xml(
      `<urlset>${paths.map((path) => `<url><loc>${WTTJ}${path}</loc></url>`).join('')}</urlset>`,
    ),
});

const wttjPage = (title: string, site_: string, description = '') =>
  html(
    jsonLd({
      '@type': 'JobPosting',
      datePosted: '2026-11-16T07:29:04Z',
      description,
      hiringOrganization: { '@type': 'Organization', sameAs: site_ },
      title,
    }),
  );

const acme = { domain: 'acme.example', name: 'Acme' };
const quick = { sameHostDelayMs: 0 };

describe('searchPostings', () => {
  it('follows the site to its careers page, its board, and the feed', async () => {
    const fetchImpl = site({
      'https://acme.example/': () => redirect('https://www.acme.example/'),
      'https://www.acme.example/': () =>
        html('<a href="/careers">On recrute</a>'),
      'https://www.acme.example/careers': () =>
        html('<a href="https://jobs.lever.co/acme">Voir les offres</a>'),
      'https://api.lever.co/v0/postings/acme?mode=json': () =>
        json([
          {
            createdAt: 1764766581364,
            descriptionPlain: 'Vente.',
            hostedUrl: 'https://jobs.lever.co/acme/1',
            text: 'Account Executive',
          },
          {
            createdAt: 1764766581364,
            descriptionPlain: 'Notre app.',
            hostedUrl: 'https://jobs.lever.co/acme/2',
            text: 'Développeur React Native',
          },
        ]),
    });

    const result = await searchPostings(acme, { ...quick, fetchImpl });

    expect(result).toEqual({
      postings: [
        {
          publishedAt: '2025-12-03T12:56:21.364Z',
          relevance: 'react_native',
          source: 'other',
          title: 'Développeur React Native',
          url: 'https://jobs.lever.co/acme/2',
        },
      ],
      sources: [{ count: 2, label: 'Lever' }],
      unreadable: [],
    });
  });

  it('says who is visiting, on every request', async () => {
    const fetchImpl = site({
      'https://acme.example/': () => html('<a href="/jobs">Jobs</a>'),
      'https://acme.example/jobs': () => html('Rien pour le moment.'),
    });

    await searchPostings(acme, { ...quick, fetchImpl });

    expect(fetchImpl.mock.calls.length).toBeGreaterThan(1);
    for (const [, init] of fetchImpl.mock.calls) {
      expect(init.headers['User-Agent']).toBe(SEARCH_USER_AGENT);
      expect(init.redirect).toBe('manual');
    }
    expect(SEARCH_USER_AGENT).toContain('weshipit-hq');
    expect(SEARCH_USER_AGENT).toContain('https://weshipit.today');
  });

  it('reads the postings a careers page describes itself', async () => {
    const fetchImpl = site({
      'https://acme.example/': () => html('<a href="/jobs">Jobs</a>'),
      'https://acme.example/jobs': () =>
        html(
          jsonLd([
            {
              '@type': 'JobPosting',
              title: 'Lead Mobile',
              url: '/jobs/lead-mobile',
            },
            {
              '@type': 'JobPosting',
              title: 'Comptable',
              url: '/jobs/comptable',
            },
          ]),
        ),
    });

    const result = await searchPostings(acme, { ...quick, fetchImpl });

    expect(result.postings.map((posting) => posting.url)).toEqual([
      'https://acme.example/jobs/lead-mobile',
    ]);
    expect(result.sources).toEqual([{ count: 2, label: 'acme.example' }]);
  });

  it('tries the usual addresses when the home page links nowhere', async () => {
    const fetchImpl = site({
      'https://acme.example/': () => html('<h1>Acme</h1>'),
      'https://acme.example/careers': () =>
        html('<a href="https://jobs.ashbyhq.com/acme">Jobs</a>'),
      'https://api.ashbyhq.com/posting-api/job-board/acme': () =>
        json({
          jobs: [
            {
              jobUrl: 'https://jobs.ashbyhq.com/acme/1',
              title: 'iOS Engineer',
            },
          ],
        }),
    });

    const result = await searchPostings(
      { domain: 'acme.example', name: 'Zzz' },
      { ...quick, fetchImpl },
    );

    expect(visited(fetchImpl)).toContain('https://acme.example/jobs');
    expect(result.postings.map((posting) => posting.title)).toEqual([
      'iOS Engineer',
    ]);
  });

  it('says what refused or broke, and keeps what the rest gave', async () => {
    const fetchImpl = site({
      'https://acme.example/': () =>
        html(`
          <a href="https://jobs.lever.co/acme">Lever</a>
          <a href="https://acme.teamtailor.com/jobs">Jobs</a>`),
      'https://acme.teamtailor.com/jobs.rss': () =>
        xml(
          '<rss><channel><item><title>Android Developer</title><link>https://acme.teamtailor.com/jobs/1</link></item></channel></rss>',
        ),
      'https://api.lever.co/v0/postings/acme?mode=json': () =>
        html('Service unavailable', 503),
    });

    const result = await searchPostings(
      { domain: 'acme.example', name: 'Zzz' },
      { ...quick, fetchImpl },
    );

    expect(result.postings.map((posting) => posting.title)).toEqual([
      'Android Developer',
    ]);
    expect(result.unreadable).toEqual(['Lever']);
    expect(result.sources).toEqual([
      { count: 1, label: 'acme.teamtailor.com' },
    ]);
  });

  it('says so when the site itself refuses the visit', async () => {
    const fetchImpl = site({
      'https://acme.example/': () => html('Forbidden', 403),
    });

    const result = await searchPostings(
      { domain: 'acme.example', name: 'Zzz' },
      { ...quick, fetchImpl },
    );

    expect(result).toEqual({
      postings: [],
      sources: [],
      unreadable: ['acme.example (403)'],
    });
  });

  it('never opens LinkedIn nor a private address, even through a redirect', async () => {
    const fetchImpl = site({
      'https://acme.example/': () =>
        html(`
          <a href="/jobs">Jobs</a>
          <a href="/careers">Careers</a>
          <a href="https://www.linkedin.com/company/acme/jobs">Jobs</a>`),
      'https://acme.example/careers': () =>
        redirect('http://169.254.169.254/latest/meta-data'),
      'https://acme.example/jobs': () =>
        redirect('https://www.linkedin.com/company/acme/jobs'),
    });

    const result = await searchPostings(
      { domain: 'acme.example', name: 'Zzz' },
      { ...quick, fetchImpl },
    );

    expect(result.postings).toEqual([]);
    for (const url of visited(fetchImpl)) {
      expect(url).not.toContain('linkedin.com');
      expect(url).not.toContain('169.254');
    }
  });

  it('keeps a job once when the board and Welcome to the Jungle both list it', async () => {
    const fetchImpl = site({
      'https://acme.example/': () =>
        html(`
          <a href="https://jobs.lever.co/acme">Jobs</a>
          <a href="${WTTJ}/fr/companies/acme">On recrute</a>`),
      'https://api.lever.co/v0/postings/acme?mode=json': () =>
        json([
          {
            hostedUrl: 'https://jobs.lever.co/acme/1',
            text: 'Staff Mobile Engineer',
          },
        ]),
      ...wttj(['/fr/companies/acme/jobs/staff-mobile-engineer_paris']),
      [`${WTTJ}/fr/companies/acme/jobs/staff-mobile-engineer_paris`]: () =>
        wttjPage('Staff Mobile Engineer', 'https://acme.example'),
    });

    const result = await searchPostings(acme, { ...quick, fetchImpl });

    expect(result.postings.map((posting) => posting.url)).toEqual([
      'https://jobs.lever.co/acme/1',
    ]);
    expect(result.sources).toEqual([
      { count: 1, label: 'Lever' },
      { count: 1, label: 'Welcome to the Jungle' },
    ]);
  });
});

describe('searchPostings on Welcome to the Jungle', () => {
  const linked = {
    'https://acme.example/': () =>
      html(`<a href="${WTTJ}/fr/companies/acme/jobs">On recrute</a>`),
  };

  it('reads the sitemap, then the page of each likely posting', async () => {
    const fetchImpl = site({
      ...linked,
      ...wttj([
        '/fr/companies/acme/jobs/developpeur-react-native-h-f_paris',
        '/en/companies/acme/jobs/developpeur-react-native-h-f_paris',
        '/fr/companies/acme/jobs/senior-software-engineer_paris',
        '/fr/companies/acme/jobs/account-manager_paris',
        '/fr/companies/other/jobs/developpeur-react-native_lyon',
      ]),
      [`${WTTJ}/fr/companies/acme/jobs/developpeur-react-native-h-f_paris`]:
        () =>
          wttjPage(
            'Développeur React Native (H/F)',
            'https://www.acme.example',
          ),
      [`${WTTJ}/fr/companies/acme/jobs/senior-software-engineer_paris`]: () =>
        wttjPage(
          'Senior Software Engineer',
          'https://www.acme.example',
          '<p>Stack : Node, React Native.</p>',
        ),
    });

    const result = await searchPostings(acme, { ...quick, fetchImpl });

    expect(result.postings).toEqual([
      {
        publishedAt: '2026-11-16T07:29:04.000Z',
        relevance: 'react_native',
        source: 'wttj',
        title: 'Développeur React Native (H/F)',
        url: `${WTTJ}/fr/companies/acme/jobs/developpeur-react-native-h-f_paris`,
      },
      {
        publishedAt: '2026-11-16T07:29:04.000Z',
        relevance: 'description',
        source: 'wttj',
        title: 'Senior Software Engineer',
        url: `${WTTJ}/fr/companies/acme/jobs/senior-software-engineer_paris`,
      },
    ]);
    expect(result.sources).toEqual([
      { count: 3, label: 'Welcome to the Jungle' },
    ]);
    // The sales posting and the other company are never opened.
    expect(
      visited(fetchImpl).filter((url) => url.includes('/jobs/')),
    ).toHaveLength(2);
  });

  it('unpacks a sitemap sent as the .gz file it is', async () => {
    const packed = gzipSync(
      `<urlset><url><loc>${WTTJ}/fr/companies/acme/jobs/lead-mobile_paris</loc></url></urlset>`,
    );
    const fetchImpl = site({
      ...linked,
      ...wttj([]),
      [SITEMAP]: () =>
        new Response(packed, {
          headers: { 'content-type': 'application/gzip' },
        }),
      [`${WTTJ}/fr/companies/acme/jobs/lead-mobile_paris`]: challenge,
    });

    const result = await searchPostings(acme, { ...quick, fetchImpl });

    expect(result.postings.map((posting) => posting.title)).toEqual([
      'Lead mobile',
    ]);
  });

  it('stops opening pages once the site asks to, and keeps the address’s title', async () => {
    const fetchImpl = site({
      ...linked,
      ...wttj([
        '/fr/companies/acme/jobs/developpeur-react-native-h-f_paris',
        '/fr/companies/acme/jobs/lead-mobile_paris',
        '/fr/companies/acme/jobs/senior-software-engineer_paris',
      ]),
      [`${WTTJ}/fr/companies/acme/jobs/developpeur-react-native-h-f_paris`]:
        challenge,
      [`${WTTJ}/fr/companies/acme/jobs/lead-mobile_paris`]: challenge,
    });

    const result = await searchPostings(acme, { ...quick, fetchImpl });

    expect(result.postings.map((posting) => posting.title)).toEqual([
      'Developpeur React Native (H/F)',
      'Lead mobile',
    ]);
    expect(
      visited(fetchImpl).filter((url) => url.includes('/jobs/')),
    ).toHaveLength(1);
  });

  it('leaves out a posting the site no longer has', async () => {
    const fetchImpl = site({
      ...linked,
      ...wttj([
        '/fr/companies/acme/jobs/lead-mobile_paris',
        '/fr/companies/acme/jobs/developpeur-ios_paris',
      ]),
      [`${WTTJ}/fr/companies/acme/jobs/developpeur-ios_paris`]: () =>
        wttjPage('Développeur iOS', 'https://acme.example'),
    });

    const result = await searchPostings(acme, { ...quick, fetchImpl });

    expect(result.postings.map((posting) => posting.title)).toEqual([
      'Développeur iOS',
    ]);
  });

  it('trusts a guessed company page once a posting names the website', async () => {
    const fetchImpl = site({
      'https://acme.example/': () => html('<h1>Acme</h1>'),
      ...wttj([
        '/fr/companies/acme/jobs/lead-mobile_paris',
        '/fr/companies/acme/jobs/developpeur-android_paris',
      ]),
      [`${WTTJ}/fr/companies/acme/jobs/lead-mobile_paris`]: () =>
        wttjPage('Lead Mobile', 'https://www.acme.example/fr'),
      [`${WTTJ}/fr/companies/acme/jobs/developpeur-android_paris`]: challenge,
    });

    const result = await searchPostings(acme, { ...quick, fetchImpl });

    expect(result.postings.map((posting) => posting.title)).toEqual([
      'Lead Mobile',
      'Developpeur Android',
    ]);
    expect(result.unreadable).toEqual([]);
  });

  it('keeps nothing from another company of the same name', async () => {
    const fetchImpl = site({
      'https://acme.example/': () => html('<h1>Acme</h1>'),
      ...wttj(['/fr/companies/acme/jobs/developpeur-react-native_paris']),
      [`${WTTJ}/fr/companies/acme/jobs/developpeur-react-native_paris`]: () =>
        wttjPage('Développeur React Native', 'https://acme-conseil.example'),
    });

    const result = await searchPostings(acme, { ...quick, fetchImpl });

    expect(result).toEqual({ postings: [], sources: [], unreadable: [] });
  });

  it('keeps nothing under a guessed name nothing confirms, and says so', async () => {
    const fetchImpl = site({
      'https://acme.example/': () => html('<h1>Acme</h1>'),
      ...wttj(['/fr/companies/acme/jobs/developpeur-react-native_paris']),
      [`${WTTJ}/fr/companies/acme/jobs/developpeur-react-native_paris`]:
        challenge,
    });

    const result = await searchPostings(acme, { ...quick, fetchImpl });

    expect(result).toEqual({
      postings: [],
      sources: [],
      unreadable: ['Welcome to the Jungle'],
    });
  });

  it('says how many postings a confirmed company has, even with none to keep', async () => {
    const fetchImpl = site({
      'https://acme.example/': () => html('<h1>Acme</h1>'),
      ...wttj([
        '/fr/companies/acme/jobs/account-manager_paris',
        '/fr/companies/acme/jobs/comptable_paris',
      ]),
      [`${WTTJ}/fr/companies/acme/jobs/account-manager_paris`]: () =>
        wttjPage('Account Manager', 'https://acme.example'),
    });

    const result = await searchPostings(acme, { ...quick, fetchImpl });

    expect(result).toEqual({
      postings: [],
      sources: [{ count: 2, label: 'Welcome to the Jungle' }],
      unreadable: [],
    });
  });

  it('says so when the sitemaps of a linked company can’t be read', async () => {
    const fetchImpl = site({
      ...linked,
      [WTTJ_SITEMAP_INDEX]: () => html('Forbidden', 403),
    });

    const result = await searchPostings(acme, { ...quick, fetchImpl });

    expect(result.unreadable).toEqual(['Welcome to the Jungle']);
  });

  it('downloads the sitemaps once for several businesses', async () => {
    const fetchImpl = site({
      ...linked,
      'https://beta.example/': () =>
        html(`<a href="${WTTJ}/fr/companies/beta">Jobs</a>`),
      ...wttj([
        '/fr/companies/acme/jobs/account-manager_paris',
        '/fr/companies/beta/jobs/comptable_paris',
      ]),
    });

    await searchPostings(acme, { ...quick, fetchImpl });
    const second = await searchPostings(
      { domain: 'beta.example', name: 'Beta' },
      { ...quick, fetchImpl },
    );

    expect(second.sources).toEqual([
      { count: 1, label: 'Welcome to the Jungle' },
    ]);
    expect(visited(fetchImpl).filter((url) => url === SITEMAP)).toHaveLength(1);
  });

  it('gives what it has when time runs out', async () => {
    const fetchImpl = jest.fn(
      (_input: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () =>
            reject(new Error('aborted')),
          );
        }),
    ) as unknown as typeof fetch;

    const result = await searchPostings(acme, {
      ...quick,
      fetchImpl,
      timeBudgetMs: 20,
    });

    expect(result).toEqual({
      postings: [],
      sources: [],
      unreadable: ['acme.example'],
    });
  });
});

describe('findJobPostings', () => {
  const now = new Date('2026-12-26T09:00:00.000Z');

  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => jest.restoreAllMocks());

  const found = (
    index: number,
    title = `Développeur React Native ${index}`,
  ) => ({
    publishedAt: null,
    relevance: 'react_native' as const,
    source: 'other' as const,
    title,
    url: `https://jobs.example.com/acme/${index}`,
  });

  const searchOf = (result: Partial<PostingSearch>) =>
    jest.fn(async () => ({
      postings: [],
      sources: [],
      unreadable: [],
      ...result,
    }));

  async function world() {
    const fake = new FakeDb({ now: () => now });
    const db = fake.client;
    const { business } = await upsertBusiness(
      db,
      businessInput.parse({ domain: 'acme.example', name: 'Acme' }),
    );
    return { business, db, fake };
  }

  const postings = (fake: FakeDb) =>
    fake.rows<JobPosting>('business_job_postings');

  it('records what the search found, and says it in the history', async () => {
    const { business, db, fake } = await world();
    const search = searchOf({
      postings: [
        found(1, 'Lead Mobile'),
        { ...found(2, 'Dev iOS'), source: 'wttj' },
      ],
      sources: [{ count: 9, label: 'Lever' }],
    });

    const result = await findJobPostings(db, business.id, 'owner', {
      now,
      search,
    });

    expect(search).toHaveBeenCalledWith({
      domain: 'acme.example',
      name: 'Acme',
    });
    expect(result).toMatchObject({
      message:
        '2 offres trouvées : Lead Mobile (jobs.example.com), Dev iOS (jobs.example.com).',
      refreshed: 0,
      refused: null,
    });
    expect(
      postings(fake).map(({ source, status, title, url }) => ({
        source,
        status,
        title,
        url,
      })),
    ).toEqual([
      {
        source: 'other',
        status: 'live',
        title: 'Lead Mobile',
        url: found(1).url,
      },
      { source: 'wttj', status: 'live', title: 'Dev iOS', url: found(2).url },
    ]);
    expect(
      fake
        .rows('business_activities')
        .map(({ actor, type }) => ({ actor, type })),
    ).toEqual([
      { actor: 'owner', type: 'posting_detected' },
      { actor: 'owner', type: 'posting_detected' },
    ]);
  });

  it(`records ${MAX_POSTINGS_PER_SEARCH} new postings at most, the best first`, async () => {
    const { business, db, fake } = await world();
    const search = searchOf({
      postings: Array.from({ length: 8 }, (_, index) => found(index + 1)),
    });

    const result = await findJobPostings(db, business.id, 'owner', {
      now,
      search,
    });

    expect(result.added).toHaveLength(MAX_POSTINGS_PER_SEARCH);
    expect(postings(fake).map((posting) => posting.url)).toEqual(
      [1, 2, 3, 4, 5].map((index) => found(index).url),
    );
  });

  it('marks a posting already recorded as seen again, and keeps its title', async () => {
    const { business, db, fake } = await world();
    await upsertJobPosting(
      db,
      jobPostingInput.parse({
        business_id: business.id,
        source: 'other',
        title: 'Développeur React Native (H/F)',
        url: found(1).url,
      }),
      'task',
      new Date('2026-12-01T09:00:00.000Z'),
    );
    const search = searchOf({
      postings: [found(1, 'Developpeur React Native')],
    });

    const result = await findJobPostings(db, business.id, 'owner', {
      now,
      search,
    });

    expect(result).toMatchObject({
      added: [],
      message:
        'Aucune nouvelle offre. Une offre déjà enregistrée est toujours en ligne.',
      refreshed: 1,
    });
    const [posting] = postings(fake);
    expect(posting.title).toBe('Développeur React Native (H/F)');
    expect(new Date(posting.last_seen_at).toISOString()).toBe(
      now.toISOString(),
    );
    // Seen again is not news: no note in the history.
    expect(fake.rows('business_activities').map(({ type }) => type)).toEqual([
      'posting_detected',
    ]);
  });

  it('brings back a posting that had expired', async () => {
    const { business, db, fake } = await world();
    await upsertJobPosting(
      db,
      jobPostingInput.parse({
        business_id: business.id,
        seen: 'expired',
        source: 'other',
        title: 'Lead Mobile',
        url: found(1).url,
      }),
      'task',
    );

    await findJobPostings(db, business.id, 'owner', {
      now,
      search: searchOf({ postings: [found(1, 'Lead Mobile')] }),
    });

    expect(postings(fake)[0]).toMatchObject({
      expired_reason: null,
      status: 'live',
    });
  });

  it('does not record the same job again under another address', async () => {
    const { business, db, fake } = await world();
    await upsertJobPosting(
      db,
      jobPostingInput.parse({
        business_id: business.id,
        source: 'wttj',
        title: 'Staff Mobile Engineer (H/F)',
        url: 'https://www.example.org/staff-mobile-engineer',
      }),
      'task',
    );

    const result = await findJobPostings(db, business.id, 'owner', {
      now,
      search: searchOf({
        postings: [found(1, 'Staff mobile engineer'), found(2, 'Lead Mobile')],
      }),
    });

    expect(result.added.map((posting) => posting.title)).toEqual([
      'Lead Mobile',
    ]);
    expect(postings(fake)).toHaveLength(2);
  });

  it('skips a posting recorded on another business, and keeps the others', async () => {
    const { business, db, fake } = await world();
    const { business: other } = await upsertBusiness(
      db,
      businessInput.parse({ domain: 'beta.example', name: 'Beta' }),
    );
    await upsertJobPosting(
      db,
      jobPostingInput.parse({
        business_id: other.id,
        source: 'other',
        title: 'Lead Mobile',
        url: found(1).url,
      }),
      'task',
    );

    const result = await findJobPostings(db, business.id, 'owner', {
      now,
      search: searchOf({
        postings: [found(1, 'Lead Mobile'), found(2, 'Dev iOS')],
      }),
    });

    expect(result.added.map((posting) => posting.title)).toEqual(['Dev iOS']);
    expect(
      postings(fake).filter((posting) => posting.business_id === business.id),
    ).toHaveLength(1);
  });

  it('leaves a note in the history when the search changes nothing', async () => {
    const { business, db, fake } = await world();

    const result = await findJobPostings(db, business.id, 'owner', {
      now,
      search: searchOf({
        sources: [{ count: 12, label: 'Welcome to the Jungle' }],
        unreadable: ['Lever'],
      }),
    });

    const message =
      'Aucune offre React Native ou mobile parmi les 12 offres lues (Welcome to the Jungle). Illisible : Lever.';
    expect(result).toMatchObject({ added: [], message, refreshed: 0 });
    expect(postings(fake)).toEqual([]);
    expect(
      fake
        .rows('business_activities')
        .map(({ actor, detail, type }) => ({ actor, detail, type })),
    ).toEqual([
      {
        actor: 'owner',
        detail: { text: `Recherche d’offres. ${message}` },
        type: 'note',
      },
    ]);
  });

  it('searches nothing for a business set aside', async () => {
    const { business, db, fake } = await world();
    await disqualify(db, business.id, 'Hors cible');
    const before = fake.snapshot();
    const search = searchOf({ postings: [found(1)] });

    const result = await findJobPostings(db, business.id, 'owner', {
      now,
      search,
    });

    expect(search).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      added: [],
      message: 'Entreprise écartée : aucune recherche.',
      refused: 'disqualified',
    });
    expect(fake.snapshot()).toBe(before);
  });

  it('refuses a business that does not exist', async () => {
    const { db } = await world();

    await expect(
      findJobPostings(db, '00000000-0000-4000-8000-000000000000', 'owner', {
        search: searchOf({}),
      }),
    ).rejects.toThrow('Entreprise introuvable.');
  });

  it('makes a business that only lacked a posting count one as live', async () => {
    const { business, db } = await world();

    await findJobPostings(db, business.id, 'owner', {
      now,
      search: searchOf({ postings: [found(1, 'Lead Mobile')] }),
    });

    const bundle = await loadBundle(db, business.id);
    expect(bundle?.postings.map((posting) => posting.status)).toEqual(['live']);
  });
});
