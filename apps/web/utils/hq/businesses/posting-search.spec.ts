import {
  boardsIn,
  careersLinks,
  guessWttjSlugs,
  isDeveloperTitle,
  pagePostings,
  postingPages,
  rankPostings,
  readBoardFeed,
  relevanceOf,
  relevantPostings,
  sameSite,
  searchNotice,
  titleFromWttjSlug,
  titleKey,
  uniqueWttjJobs,
  wttjCandidates,
  wttjJobOf,
  wttjJobSitemaps,
  wttjJobUrls,
  wttjSlugsIn,
} from './posting-search';

const jsonLd = (data: unknown) =>
  `<script type="application/ld+json">${JSON.stringify(data)}</script>`;

describe('relevanceOf', () => {
  it.each([
    ['Développeur React Native (H/F)', 'react_native'],
    ['Senior React-Native Engineer', 'react_native'],
    ['Staff Mobile Engineer', 'mobile'],
    ['Développeuse iOS', 'mobile'],
    ['Ingénieur·e Android senior', 'mobile'],
    ['Head of Mobile', 'mobile'],
    ['Engineering Manager Mobile', 'mobile'],
    ['Responsable des applications mobiles', 'mobile'],
  ])('keeps « %s » as %s', (title, expected) => {
    expect(relevanceOf(title)).toBe(expected);
  });

  it.each([
    'Account Executive',
    'Mobile Marketing Manager',
    'Product Manager Mobile',
    'Chef de projet mobile',
    'Technicien de maintenance mobile',
    'Senior Backend Engineer',
    'Chargé de mobilité internationale',
    'Guide : encaissement mobile en magasin',
  ])('leaves « %s » out', (title) => {
    expect(relevanceOf(title)).toBeNull();
  });

  it('reads the text of a developer posting for React Native', () => {
    const text = '<p>Notre app est en <b>React&nbsp;Native</b> et Expo.</p>';
    expect(relevanceOf('Fullstack Developer', text)).toBe('description');
    expect(relevanceOf('Senior Software Engineer', 'Python et Django')).toBe(
      null,
    );
  });

  it('does not keep a posting that only mentions the app', () => {
    const text = 'Vous vendez notre application React Native.';
    expect(relevanceOf('Product Manager', text)).toBeNull();
    expect(relevanceOf('Office Manager', text)).toBeNull();
  });
});

describe('isDeveloperTitle', () => {
  it('says which postings are worth opening', () => {
    expect(isDeveloperTitle('Senior Software Engineer')).toBe(true);
    expect(isDeveloperTitle('Développeur fullstack')).toBe(true);
    expect(isDeveloperTitle('Sales Engineer')).toBe(false);
    expect(isDeveloperTitle('Comptable')).toBe(false);
  });
});

describe('titleKey', () => {
  it('reads one job under two spellings as the same', () => {
    expect(titleKey('Développeur React Native (H/F)')).toBe(
      titleKey('developpeur react native'),
    );
    expect(titleKey('Staff Mobile Engineer')).toBe(
      titleKey('Staff mobile engineer'),
    );
    expect(titleKey('Lead Mobile - F/H/X')).toBe(titleKey('Lead mobile'));
  });

  it('keeps two jobs apart', () => {
    expect(titleKey('Développeur iOS')).not.toBe(
      titleKey('Développeur Android'),
    );
  });
});

describe('relevantPostings and rankPostings', () => {
  const seen = [
    {
      description: 'Stack : React Native.',
      publishedAt: '2026-12-01T00:00:00.000Z',
      title: 'Fullstack Developer',
      url: 'https://jobs.example.com/3',
    },
    {
      description: null,
      publishedAt: '2026-11-01T00:00:00.000Z',
      title: 'Lead Mobile',
      url: 'https://jobs.example.com/2',
    },
    {
      description: null,
      publishedAt: null,
      title: '  Développeur   React Native ',
      url: 'https://jobs.example.com/1',
    },
    {
      description: null,
      publishedAt: null,
      title: 'Account Manager',
      url: 'https://jobs.example.com/4',
    },
  ];

  it('keeps the postings that count, with a clean title', () => {
    const found = relevantPostings(seen, 'other');
    expect(found.map((posting) => posting.title)).toEqual([
      'Fullstack Developer',
      'Lead Mobile',
      'Développeur React Native',
    ]);
    expect(found.every((posting) => posting.source === 'other')).toBe(true);
  });

  it('never keeps a LinkedIn address, nor one that is not a web page', () => {
    const found = relevantPostings(
      [
        { ...seen[2], url: 'https://www.linkedin.com/jobs/view/1' },
        { ...seen[2], url: 'javascript:alert(1)' },
        { ...seen[2], url: '' },
      ],
      'other',
    );
    expect(found).toEqual([]);
  });

  it('puts React Native first, then mobile, then a mention in the text', () => {
    const ranked = rankPostings(relevantPostings(seen, 'other'));
    expect(ranked.map((posting) => posting.relevance)).toEqual([
      'react_native',
      'mobile',
      'description',
    ]);
  });

  it('keeps one line per address and per title, the first one given', () => {
    const [first] = relevantPostings([seen[1]], 'other');
    const ranked = rankPostings([
      first,
      { ...first, source: 'wttj', url: 'https://www.example.org/lead-mobile' },
      { ...first, title: 'Another title for the same address' },
    ]);
    expect(ranked).toEqual([first]);
  });
});

describe('careersLinks', () => {
  const html = `
    <a href="/produit">Produit</a>
    <a href="/equipe">Nous connaître <span>On recrute</span></a>
    <a href="https://careers.acme.example/">Carrières</a>
    <a href="/fr/jobs/">Jobs</a>
    <a href="https://other.example/careers">Careers</a>
    <a href="/careers.pdf">Careers</a>
    <a href="mailto:jobs@acme.example">Jobs</a>
    <a href="#jobs">Jobs</a>`;

  it('gives the pages of the site that may list postings, surest first', () => {
    expect(
      careersLinks(html, 'https://www.acme.example/', 'acme.example'),
    ).toEqual([
      // Said by the link's text and by its address, the shorter first.
      'https://careers.acme.example/',
      'https://www.acme.example/fr/jobs/',
      // Said by the text alone.
      'https://www.acme.example/equipe',
    ]);
  });

  it('follows the site where its home page really is', () => {
    expect(
      careersLinks(
        '<a href="/jobs">Jobs</a>',
        'https://home.acme-app.example/fr',
        'acme.example',
      ),
    ).toEqual(['https://home.acme-app.example/jobs']);
  });

  it('gives nothing for a page without such a link', () => {
    expect(
      careersLinks(
        '<a href="/prix">Prix</a>',
        'https://acme.example/',
        'acme.example',
      ),
    ).toEqual([]);
  });
});

describe('boardsIn', () => {
  it.each([
    [
      '<a href="https://jobs.lever.co/acme">Jobs</a>',
      'https://api.lever.co/v0/postings/acme?mode=json',
      'Lever',
    ],
    [
      '<a href="https://jobs.eu.lever.co/acme/123">Job</a>',
      'https://api.eu.lever.co/v0/postings/acme?mode=json',
      'Lever',
    ],
    [
      '<iframe src="https://jobs.ashbyhq.com/acme"></iframe>',
      'https://api.ashbyhq.com/posting-api/job-board/acme',
      'Ashby',
    ],
    [
      '<script src="https://boards.greenhouse.io/embed/job_board/js?for=acme"></script>',
      'https://boards-api.greenhouse.io/v1/boards/acme/jobs?content=true',
      'Greenhouse',
    ],
    [
      '<a href="https://job-boards.greenhouse.io/acme/jobs/1">Job</a>',
      'https://boards-api.greenhouse.io/v1/boards/acme/jobs?content=true',
      'Greenhouse',
    ],
    [
      '<a href="https://apply.workable.com/acme/">Jobs</a>',
      'https://apply.workable.com/api/v1/widget/accounts/acme?details=true',
      'Workable',
    ],
    [
      '<a href="https://careers.smartrecruiters.com/Acme">Jobs</a>',
      'https://api.smartrecruiters.com/v1/companies/Acme/postings?limit=100',
      'SmartRecruiters',
    ],
    [
      '<a href="https://acme.teamtailor.com/jobs">Jobs</a>',
      'https://acme.teamtailor.com/jobs.rss',
      'acme.teamtailor.com',
    ],
    [
      '<link rel="alternate" type="application/rss+xml" href="https://careers.acme.example/jobs.rss">',
      'https://careers.acme.example/jobs.rss',
      'careers.acme.example',
    ],
  ])('finds the board in %s', (html, feedUrl, label) => {
    expect(boardsIn(html)).toEqual([
      expect.objectContaining({ feedUrl, label }),
    ]);
  });

  it('reads an address escaped in a script', () => {
    const html = '<script>{"url":"https:\\/\\/jobs.lever.co\\/acme"}</script>';
    expect(boardsIn(html).map((board) => board.kind)).toEqual(['lever']);
  });

  it('gives one board per feed, and none for the product’s own pages', () => {
    const html = `
      <a href="https://jobs.lever.co/acme/1">A</a>
      <a href="https://jobs.lever.co/acme/2">B</a>
      <a href="https://apply.workable.com/j/ABC123">C</a>
      <a href="https://app.teamtailor.com/companies/x">D</a>
      <a href="https://www.teamtailor.com/">E</a>`;
    expect(boardsIn(html).map((board) => board.feedUrl)).toEqual([
      'https://api.lever.co/v0/postings/acme?mode=json',
    ]);
  });
});

describe('readBoardFeed', () => {
  it('reads a Lever feed, lists included', () => {
    const body = JSON.stringify([
      {
        additionalPlain: '',
        createdAt: 1764766581364,
        descriptionPlain: 'Rejoins-nous.',
        hostedUrl: 'https://jobs.lever.co/acme/1',
        lists: [{ content: '<li>React Native</li>', text: 'Stack' }],
        text: 'Software Engineer',
      },
    ]);
    const [posting] = readBoardFeed('lever', body) ?? [];
    expect(posting).toMatchObject({
      publishedAt: '2025-12-03T12:56:21.364Z',
      title: 'Software Engineer',
      url: 'https://jobs.lever.co/acme/1',
    });
    expect(relevanceOf(posting.title, posting.description)).toBe('description');
  });

  it('reads an Ashby feed, without the postings it hides', () => {
    const body = JSON.stringify({
      jobs: [
        {
          descriptionPlain: 'Build the app.',
          isListed: true,
          jobUrl: 'https://jobs.ashbyhq.com/acme/1',
          publishedAt: '2026-12-01T10:00:00.000+00:00',
          title: 'Mobile Engineer',
        },
        {
          isListed: false,
          jobUrl: 'https://jobs.ashbyhq.com/acme/2',
          title: 'Hidden',
        },
      ],
    });
    expect(readBoardFeed('ashby', body)).toEqual([
      {
        description: 'Build the app.',
        publishedAt: '2026-12-01T10:00:00.000Z',
        title: 'Mobile Engineer',
        url: 'https://jobs.ashbyhq.com/acme/1',
      },
    ]);
  });

  it('reads a Greenhouse feed, whose text comes escaped', () => {
    const body = JSON.stringify({
      jobs: [
        {
          absolute_url: 'https://acme.example/jobs?gh_jid=1',
          content: '&lt;p&gt;React&amp;nbsp;Native&lt;/p&gt;',
          first_published: '2026-11-06T10:32:55-05:00',
          title: 'Frontend Engineer',
        },
      ],
    });
    const [posting] = readBoardFeed('greenhouse', body) ?? [];
    expect(posting.url).toBe('https://acme.example/jobs?gh_jid=1');
    expect(relevanceOf(posting.title, posting.description)).toBe('description');
  });

  it('reads a Workable feed', () => {
    const body = JSON.stringify({
      jobs: [
        {
          description: '<p>iOS and Android</p>',
          published_on: '2026-05-29',
          title: 'Android Developer',
          url: 'https://apply.workable.com/j/ABC123',
        },
      ],
    });
    expect(readBoardFeed('workable', body)).toEqual([
      {
        description: '<p>iOS and Android</p>',
        publishedAt: '2026-05-29T00:00:00.000Z',
        title: 'Android Developer',
        url: 'https://apply.workable.com/j/ABC123',
      },
    ]);
  });

  it('reads a SmartRecruiters feed and builds the public address', () => {
    const body = JSON.stringify({
      content: [
        {
          company: { identifier: 'Acme' },
          id: '744000168877639',
          name: 'Développeur iOS',
          releasedDate: '2026-12-24T10:14:50.980Z',
        },
      ],
    });
    expect(readBoardFeed('smartrecruiters', body)).toEqual([
      {
        description: null,
        publishedAt: '2026-12-24T10:14:50.980Z',
        title: 'Développeur iOS',
        url: 'https://jobs.smartrecruiters.com/Acme/744000168877639',
      },
    ]);
  });

  it('reads the RSS feed of a Teamtailor site', () => {
    const body = `<?xml version="1.0"?><rss><channel>
      <item>
        <title>Sales &amp; Ops Intern</title>
        <description>&lt;p&gt;Vente&lt;/p&gt;</description>
        <pubDate>Wed, 07 Oct 2026 10:47:46 +0200</pubDate>
        <link>https://careers.acme.example/jobs/1-sales</link>
      </item>
      <item>
        <title><![CDATA[Staff Mobile Engineer]]></title>
        <link>https://careers.acme.example/jobs/2-staff-mobile-engineer</link>
      </item>
    </channel></rss>`;
    expect(readBoardFeed('teamtailor', body)).toEqual([
      {
        description: '<p>Vente</p>',
        publishedAt: '2026-10-07T08:47:46.000Z',
        title: 'Sales & Ops Intern',
        url: 'https://careers.acme.example/jobs/1-sales',
      },
      {
        description: null,
        publishedAt: null,
        title: 'Staff Mobile Engineer',
        url: 'https://careers.acme.example/jobs/2-staff-mobile-engineer',
      },
    ]);
  });

  it.each([
    ['lever', '<html>Not found</html>'],
    ['lever', '{"ok":false}'],
    ['ashby', '[]'],
    ['greenhouse', '{"status":404,"error":"Job not found"}'],
    ['workable', 'null'],
    ['smartrecruiters', '{}'],
    ['teamtailor', '<html><body>Sign in</body></html>'],
  ] as const)(
    'says a %s answer that is not the feed is unreadable',
    (kind, body) => {
      expect(readBoardFeed(kind, body)).toBeNull();
    },
  );

  it('gives an empty list for a board with nothing open', () => {
    expect(readBoardFeed('lever', '[]')).toEqual([]);
    expect(
      readBoardFeed('teamtailor', '<rss><channel></channel></rss>'),
    ).toEqual([]);
  });
});

describe('postings described on a page', () => {
  const posting = {
    '@type': 'JobPosting',
    datePosted: '2026-11-16T07:29:04Z',
    description: '<p>React Native</p>',
    hiringOrganization: {
      '@type': 'Organization',
      sameAs: 'https://www.acme.example',
    },
    title: 'Staff Mobile Engineer',
  };

  it('reads the title, the date and the website of the company', () => {
    expect(postingPages(jsonLd(posting))).toEqual([
      {
        description: '<p>React Native</p>',
        organizationDomain: 'acme.example',
        publishedAt: '2026-11-16T07:29:04.000Z',
        title: 'Staff Mobile Engineer',
        url: null,
      },
    ]);
  });

  it('gives a posting without address the address of its page', () => {
    expect(
      pagePostings(jsonLd(posting), 'https://acme.example/jobs/1').map(
        (seen) => seen.url,
      ),
    ).toEqual(['https://acme.example/jobs/1']);
  });

  it('leaves out postings without address on a page that lists several', () => {
    const html = jsonLd([
      posting,
      { ...posting, title: 'Lead Mobile', url: '/jobs/2' },
    ]);
    expect(pagePostings(html, 'https://acme.example/jobs')).toEqual([
      expect.objectContaining({
        title: 'Lead Mobile',
        url: 'https://acme.example/jobs/2',
      }),
    ]);
  });

  it('reads nothing from a page without a posting', () => {
    expect(postingPages('<h1>Carrières</h1>')).toEqual([]);
    expect(postingPages(jsonLd({ '@type': 'Organization' }))).toEqual([]);
  });
});

describe('Welcome to the Jungle', () => {
  const origin = 'https://www.welcometothejungle.com';

  it('finds the company pages a site links to', () => {
    const html = `
      <a href="${origin}/fr/companies/acme">Carrières</a>
      <a href="${origin}/en/companies/acme/jobs">Jobs</a>
      <a href="${origin}/fr/companies-v1/acme-labs/jobs">Jobs</a>
      <a href="${origin}/fr/jobs">Tous les jobs</a>`;
    expect(wttjSlugsIn(html)).toEqual(['acme', 'acme-labs']);
  });

  it('guesses a company page from the name and the domain', () => {
    expect(guessWttjSlugs('Acme Santé', 'go-acme.example')).toEqual([
      'acme-sante',
      'go-acme',
    ]);
    expect(guessWttjSlugs('Acme', 'acme.example')).toEqual(['acme']);
  });

  it('keeps the sitemaps of postings from the index', () => {
    const index = `<sitemapindex>
      <sitemap><loc>${origin}/sitemaps/job-listings.0.xml.gz</loc></sitemap>
      <sitemap><loc>${origin}/sitemaps/job-listings.1.xml.gz</loc></sitemap>
      <sitemap><loc>${origin}/sitemaps/articles.0.xml.gz</loc></sitemap>
      <sitemap><loc>https://elsewhere.example/sitemaps/job-listings.9.xml.gz</loc></sitemap>
    </sitemapindex>`;
    expect(wttjJobSitemaps(index)).toEqual([
      `${origin}/sitemaps/job-listings.0.xml.gz`,
      `${origin}/sitemaps/job-listings.1.xml.gz`,
    ]);
  });

  it('reads the addresses of the postings a sitemap lists', () => {
    const xml = `<urlset>
      <url><loc>${origin}/fr/companies/acme/jobs/lead-mobile_paris</loc></url>
      <url><loc>${origin}/fr/companies/acme</loc></url>
      <url><loc>https://elsewhere.example/fr/companies/acme/jobs/x_paris</loc></url>
    </urlset>`;
    expect(wttjJobUrls(xml)).toEqual([
      `${origin}/fr/companies/acme/jobs/lead-mobile_paris`,
    ]);
  });

  it('reads a posting from its address', () => {
    expect(
      wttjJobOf(
        `${origin}/fr/companies/acme/jobs/developpeur-react-native-h-f_paris_ACME_x1`,
      ),
    ).toEqual({
      companySlug: 'acme',
      jobSlug: 'developpeur-react-native-h-f_paris_ACME_x1',
      locale: 'fr',
      title: 'Developpeur React Native (H/F)',
      url: `${origin}/fr/companies/acme/jobs/developpeur-react-native-h-f_paris_ACME_x1`,
    });
    expect(wttjJobOf(`${origin}/fr/companies/acme`)).toBeNull();
    expect(wttjJobOf('https://example.com/fr/companies/a/jobs/b')).toBeNull();
  });

  it.each([
    ['staff-mobile-engineer_paris_ACME_0KmLykG', 'Staff mobile engineer'],
    ['developpeur-ios-android_lyon', 'Developpeur iOS Android'],
    ['lead-dev-f-h-x_paris', 'Lead dev (H/F)'],
    ['d0ce148d-f37b-4157-909a-ebb4d88d96fa', null],
    ['_paris', null],
  ])('reads the title of %s', (slug, title) => {
    expect(titleFromWttjSlug(slug)).toBe(title);
  });

  const job = (path: string) => {
    const found = wttjJobOf(`${origin}${path}`);
    if (!found) throw new Error(`not a posting: ${path}`);
    return found;
  };

  it('keeps one line per posting, the French page first', () => {
    const jobs = uniqueWttjJobs([
      job('/en/companies/acme/jobs/lead-mobile_paris'),
      job('/fr/companies/acme/jobs/lead-mobile_paris'),
      job('/en/companies/acme/jobs/ios-engineer_paris'),
    ]);
    expect(jobs.map((found) => found.url)).toEqual([
      `${origin}/fr/companies/acme/jobs/lead-mobile_paris`,
      `${origin}/en/companies/acme/jobs/ios-engineer_paris`,
    ]);
  });

  it('opens the likeliest postings first, and never a sales one', () => {
    const jobs = [
      job('/fr/companies/acme/jobs/account-manager_paris'),
      job('/fr/companies/acme/jobs/d0ce148d-f37b-4157-909a-ebb4d88d96fa'),
      job('/fr/companies/acme/jobs/senior-software-engineer_paris'),
      job('/fr/companies/acme/jobs/developpeur-react-native_paris'),
    ];
    expect(wttjCandidates(jobs).map((found) => found.jobSlug)).toEqual([
      'developpeur-react-native_paris',
      'senior-software-engineer_paris',
      'd0ce148d-f37b-4157-909a-ebb4d88d96fa',
    ]);
  });
});

describe('sameSite', () => {
  it('reads a domain and a host under it as one company', () => {
    expect(sameSite('acme.example', 'acme.example')).toBe(true);
    expect(sameSite('careers.acme.example', 'acme.example')).toBe(true);
    expect(sameSite('acme.example', 'www.acme.example')).toBe(true);
    expect(sameSite('notacme.example', 'acme.example')).toBe(false);
    expect(sameSite('acme.example.org', 'acme.example')).toBe(false);
  });
});

describe('searchNotice', () => {
  const base = {
    added: [],
    domain: 'acme.example',
    refreshed: 0,
    sources: [],
    unreadable: [],
  };

  it('names what was found', () => {
    expect(
      searchNotice({
        ...base,
        added: [
          { title: 'Lead Mobile', url: 'https://www.careers.acme.example/1' },
        ],
      }),
    ).toBe('Une offre trouvée : Lead Mobile (careers.acme.example).');
    expect(
      searchNotice({
        ...base,
        added: [
          { title: 'Lead Mobile', url: 'https://jobs.lever.co/acme/1' },
          { title: 'Dev iOS', url: 'https://jobs.lever.co/acme/2' },
        ],
        refreshed: 1,
      }),
    ).toBe(
      '2 offres trouvées : Lead Mobile (jobs.lever.co), Dev iOS (jobs.lever.co). Une offre déjà enregistrée est toujours en ligne.',
    );
  });

  it('says when the postings found were all known', () => {
    expect(searchNotice({ ...base, refreshed: 2 })).toBe(
      'Aucune nouvelle offre. 2 offres déjà enregistrées sont toujours en ligne.',
    );
  });

  it('says what was read when nothing counts', () => {
    expect(
      searchNotice({
        ...base,
        sources: [
          { count: 48, label: 'careers.acme.example' },
          { count: 12, label: 'Welcome to the Jungle' },
        ],
      }),
    ).toBe(
      'Aucune offre React Native ou mobile parmi les 60 offres lues (careers.acme.example, Welcome to the Jungle).',
    );
    expect(
      searchNotice({ ...base, sources: [{ count: 1, label: 'Lever' }] }),
    ).toBe(
      'Aucune offre React Native ou mobile parmi la seule offre lue (Lever).',
    );
    expect(
      searchNotice({ ...base, sources: [{ count: 0, label: 'Lever' }] }),
    ).toBe('Aucune offre en ligne sur Lever.');
  });

  it('says when nothing could be read, and what refused', () => {
    expect(
      searchNotice({
        ...base,
        unreadable: ['acme.example (403)', 'acme.example (403)'],
      }),
    ).toBe(
      'Aucune page d’offres trouvée pour acme.example : ajouter l’offre à la main. Illisible : acme.example (403).',
    );
  });
});
