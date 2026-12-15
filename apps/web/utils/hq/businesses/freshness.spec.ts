import {
  applyVerdict,
  classifyPage,
  type FetchedPage,
  isLinkedinUrl,
  readValidThrough,
  redirectedToList,
  saysFilled,
  visibleText,
} from './freshness';

const NOW = new Date('2026-12-14T08:00:00Z');
const URL_POSTING =
  'https://jobs.example.com/companies/acme/jobs/react-native-dev';

const jsonLd = (data: unknown) =>
  `<script type="application/ld+json">${JSON.stringify(data)}</script>`;

const LIVE_HTML = `<!doctype html><html><head><title>Développeur React Native</title>
${jsonLd({
  '@context': 'https://schema.org',
  '@type': 'JobPosting',
  title: 'Développeur React Native',
  validThrough: '2027-02-01T00:00:00Z',
})}
</head><body><h1>Développeur React Native</h1><p>Rejoins l’équipe mobile.</p>
<button>Postuler</button></body></html>`;

const EXPIRED_JSON_LD_HTML = `<html><head>
${jsonLd({
  '@graph': [
    { '@type': 'Organization', name: 'Acme' },
    {
      '@type': ['JobPosting'],
      title: 'Développeur React Native',
      validThrough: '2026-11-30',
    },
  ],
})}
</head><body><h1>Développeur React Native</h1></body></html>`;

const FILLED_HTML = `<html><body><main>
<h1>Développeur React Native</h1>
<div class="banner">Cette offre&nbsp;n&rsquo;est plus disponible.</div>
</main></body></html>`;

const page = (overrides: Partial<FetchedPage> = {}): FetchedPage => ({
  finalUrl: URL_POSTING,
  html: LIVE_HTML,
  now: NOW,
  requestedUrl: URL_POSTING,
  status: 200,
  ...overrides,
});

describe('isLinkedinUrl', () => {
  it.each([
    ['https://www.linkedin.com/jobs/view/123', true],
    ['https://fr.linkedin.com/jobs/view/123', true],
    ['https://linkedin.com/in/someone', true],
    ['https://notlinkedin.com/jobs/1', false],
    ['https://jobs.example.com/linkedin.com', false],
    ['not a url', false],
  ])('%s → %s', (url, expected) => {
    expect(isLinkedinUrl(url)).toBe(expected);
  });
});

describe('redirectedToList', () => {
  it.each([
    ['https://jobs.example.com/companies/acme/jobs', true],
    ['https://jobs.example.com/companies/acme/jobs/', true],
    ['https://jobs.example.com/companies/acme', true],
    ['https://jobs.example.com/', true],
    ['https://www.example.com', true],
    [URL_POSTING, false],
    [`${URL_POSTING}/`, false],
    [`${URL_POSTING}?utm_source=x`, false],
    ['https://jobs.example.com/fr/companies/acme/jobs/react-native-dev', false],
    ['https://jobs.example.com/companies/acme/jobs/react-native-dev-2', false],
  ])('to %s → %s', (finalUrl, expected) => {
    expect(redirectedToList(URL_POSTING, finalUrl)).toBe(expected);
  });
});

describe('readValidThrough', () => {
  it('reads the date of a JobPosting', () => {
    expect(readValidThrough(LIVE_HTML)).toBe('2027-02-01T00:00:00.000Z');
  });

  it('finds a JobPosting inside @graph', () => {
    expect(readValidThrough(EXPIRED_JSON_LD_HTML)).toBe(
      '2026-11-30T00:00:00.000Z',
    );
  });

  it('ignores other types, broken JSON and unreadable dates', () => {
    expect(
      readValidThrough(
        jsonLd({ '@type': 'Event', validThrough: '2020-01-01' }),
      ),
    ).toBeNull();
    expect(
      readValidThrough('<script type="application/ld+json">{oops</script>'),
    ).toBeNull();
    expect(
      readValidThrough(jsonLd({ '@type': 'JobPosting', validThrough: 'soon' })),
    ).toBeNull();
    expect(readValidThrough('<p>no data</p>')).toBeNull();
  });

  it('keeps the latest date when the page lists several postings', () => {
    expect(
      readValidThrough(
        jsonLd([
          { '@type': 'JobPosting', validThrough: '2026-01-01' },
          { '@type': 'JobPosting', validThrough: '2027-01-01' },
        ]),
      ),
    ).toBe('2027-01-01T00:00:00.000Z');
  });
});

describe('saysFilled', () => {
  it.each([
    'Cette offre est pourvue',
    'Cette offre a été pourvue.',
    'Le poste a déjà été pourvu',
    'Cette offre n’est plus disponible',
    'Cette annonce n&#39;est plus en ligne',
    'Offre expirée',
    'Cette annonce est clôturée',
    'This job is no longer available',
    'This position is no longer open.',
    'We are no longer accepting applications',
    'This position has been filled',
    'This job has expired',
  ])('recognises "%s"', (sentence) => {
    expect(saysFilled(`<main><p>${sentence}</p></main>`)).toBe(true);
  });

  it.each([
    'Postule avant que le poste soit pris',
    'Notre ancienne API n’est plus disponible. Tu la remplaceras.',
    'Support for this SDK is no longer available',
    'Nous avons pourvu trois postes cette année',
  ])('does not react to "%s"', (sentence) => {
    expect(saysFilled(`<main><p>${sentence}</p></main>`)).toBe(false);
  });

  it('ignores text inside scripts and styles', () => {
    expect(
      saysFilled(
        '<script>var label = "Cette offre est pourvue";</script><p>Postuler</p>',
      ),
    ).toBe(false);
  });
});

describe('visibleText', () => {
  it('drops tags, comments and extra spaces', () => {
    expect(
      visibleText('<h1>Offre</h1><!-- note -->\n<p>React&nbsp;Native</p>'),
    ).toBe('offre react native');
  });
});

describe('classifyPage', () => {
  it('keeps a posting that answers 200 with a future date', () => {
    expect(classifyPage(page())).toEqual({
      validThrough: '2027-02-01T00:00:00.000Z',
      verdict: 'live',
    });
  });

  it('keeps a plain page with no data', () => {
    expect(classifyPage(page({ html: '<h1>Dev React Native</h1>' }))).toEqual({
      validThrough: null,
      verdict: 'live',
    });
  });

  it.each([404, 410])('expires a %s', (status) => {
    expect(classifyPage(page({ html: '', status }))).toEqual({
      reason: 'not_found',
      validThrough: null,
      verdict: 'expired',
    });
  });

  it('expires a posting whose validThrough is past', () => {
    expect(classifyPage(page({ html: EXPIRED_JSON_LD_HTML }))).toEqual({
      reason: 'valid_through',
      validThrough: '2026-11-30T00:00:00.000Z',
      verdict: 'expired',
    });
  });

  it('expires a page that says the role was filled', () => {
    expect(classifyPage(page({ html: FILLED_HTML }))).toEqual({
      reason: 'filled',
      validThrough: null,
      verdict: 'expired',
    });
  });

  it('expires a posting redirected to its list or to the home page', () => {
    expect(
      classifyPage(
        page({ finalUrl: 'https://jobs.example.com/companies/acme/jobs' }),
      ),
    ).toMatchObject({ reason: 'redirected', verdict: 'expired' });
    expect(
      classifyPage(page({ finalUrl: 'https://jobs.example.com/' })),
    ).toMatchObject({ reason: 'redirected', verdict: 'expired' });
  });

  it.each([401, 403, 429, 999])('cannot read a site answering %s', (status) => {
    expect(classifyPage(page({ html: '', status }))).toEqual({
      verdict: 'blocked',
    });
  });

  it('cannot read a posting redirected to a login page', () => {
    expect(
      classifyPage(
        page({ finalUrl: 'https://jobs.example.com/login?next=%2Fjobs' }),
      ),
    ).toEqual({ verdict: 'blocked' });
  });

  it.each([500, 502, 503, 400])('counts a %s as a failed check', (status) => {
    expect(classifyPage(page({ html: '', status }))).toEqual({
      verdict: 'failed',
    });
  });
});

describe('applyVerdict', () => {
  const live = { check_failures: 0, status: 'live' } as const;

  it('resets the failures of a posting read live', () => {
    expect(
      applyVerdict(
        { check_failures: 1, status: 'unverifiable' },
        { validThrough: null, verdict: 'live' },
      ),
    ).toEqual({
      check_failures: 0,
      expired_reason: null,
      status: 'live',
      valid_through: null,
    });
  });

  it('expires with the reason found', () => {
    expect(
      applyVerdict(live, {
        reason: 'filled',
        validThrough: null,
        verdict: 'expired',
      }),
    ).toEqual({
      check_failures: 0,
      expired_reason: 'filled',
      status: 'expired',
    });
  });

  it('marks a blocked site as unverifiable', () => {
    expect(applyVerdict(live, { verdict: 'blocked' })).toEqual({
      check_failures: 0,
      expired_reason: null,
      status: 'unverifiable',
    });
  });

  it('keeps the posting after one failure, expires it after two', () => {
    expect(applyVerdict(live, { verdict: 'failed' })).toEqual({
      check_failures: 1,
      expired_reason: null,
      status: 'live',
    });
    expect(
      applyVerdict(
        { check_failures: 1, status: 'live' },
        { verdict: 'failed' },
      ),
    ).toEqual({
      check_failures: 2,
      expired_reason: 'unreachable',
      status: 'expired',
    });
  });
});
