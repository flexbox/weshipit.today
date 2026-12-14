import {
  actionInput,
  businessInput,
  contactInput,
  issuesOf,
  jobPostingInput,
  normalizeDomain,
  normalizeLinkedinProfile,
} from './schemas';

const ID = '3f1c2d4e-5a6b-4c7d-8e9f-0a1b2c3d4e5f';

describe('normalizeDomain', () => {
  it.each([
    ['example.com', 'example.com'],
    ['  Example.COM ', 'example.com'],
    ['https://www.example.com/jobs?x=1', 'example.com'],
    ['http://example.com:8080', 'example.com'],
    ['www.example.co.uk', 'example.co.uk'],
    ['careers.example.com/fr', 'careers.example.com'],
    ['jane@example.com', 'example.com'],
    ['example.com.', 'example.com'],
  ])('%s → %s', (input, expected) => {
    expect(normalizeDomain(input)).toBe(expected);
  });

  it.each(['', 'localhost', 'exa mple.com', '-example.com', 'https://'])(
    'refuses "%s"',
    (input) => {
      expect(normalizeDomain(input)).toBeNull();
    },
  );
});

describe('normalizeLinkedinProfile', () => {
  it.each([
    [
      'https://www.linkedin.com/in/jane-doe/',
      'https://www.linkedin.com/in/jane-doe',
    ],
    [
      'https://fr.linkedin.com/in/jane-doe?trk=public',
      'https://www.linkedin.com/in/jane-doe',
    ],
    ['http://linkedin.com/in/jane', 'https://www.linkedin.com/in/jane'],
  ])('%s → %s', (input, expected) => {
    expect(normalizeLinkedinProfile(input)).toBe(expected);
  });

  it.each([
    'https://www.linkedin.com/company/acme',
    'https://www.linkedin.com/in/jane/details/experience',
    'https://example.com/in/jane',
    'jane-doe',
  ])('refuses %s', (input) => {
    expect(normalizeLinkedinProfile(input)).toBeNull();
  });
});

describe('businessInput', () => {
  it('normalises the domain and trims the name', () => {
    expect(
      businessInput.parse({
        domain: 'https://www.Example.com',
        name: ' Acme ',
      }),
    ).toMatchObject({ domain: 'example.com', name: 'Acme' });
  });

  it('asks for the evidence when React Native is confirmed', () => {
    const result = businessInput.safeParse({
      domain: 'example.com',
      name: 'Acme',
      rn_confirmed: true,
    });
    expect(result.success).toBe(false);
    expect(result.error && issuesOf(result.error)).toContain('rn_evidence_url');
  });

  it('asks for the source of a funding round', () => {
    expect(
      businessInput.safeParse({
        domain: 'example.com',
        last_funding_amount_eur: 5_000_000,
        name: 'Acme',
      }).success,
    ).toBe(false);
  });

  it('refuses an invalid domain', () => {
    expect(
      businessInput.safeParse({ domain: 'not a domain', name: 'Acme' }).success,
    ).toBe(false);
  });
});

describe('jobPostingInput', () => {
  it('defaults to a posting seen live', () => {
    expect(
      jobPostingInput.parse({
        business_id: ID,
        source: 'wttj',
        title: 'Développeur React Native',
        url: 'https://jobs.example.com/acme/rn',
      }).seen,
    ).toBe('live');
  });

  it.each(['ftp://example.com/x', 'javascript:alert(1)', 'jobs.example.com'])(
    'refuses the URL %s',
    (url) => {
      expect(
        jobPostingInput.safeParse({
          business_id: ID,
          source: 'other',
          title: 'Dev',
          url,
        }).success,
      ).toBe(false);
    },
  );
});

describe('contactInput', () => {
  const base = {
    business_id: ID,
    first_name: 'Jane',
    last_name: 'Doe',
    source_url: 'https://example.com/team',
  };

  it('refuses a contact without a source', () => {
    const { source_url: _source, ...withoutSource } = base;
    expect(contactInput.safeParse(withoutSource).success).toBe(false);
    expect(contactInput.safeParse({ ...base, source_url: '' }).success).toBe(
      false,
    );
  });

  it('normalises the email and the LinkedIn profile', () => {
    expect(
      contactInput.parse({
        ...base,
        email: 'Jane@Example.com',
        linkedin_url: 'https://fr.linkedin.com/in/jane-doe/',
        title: '  ',
      }),
    ).toMatchObject({
      email: 'jane@example.com',
      linkedin_url: 'https://www.linkedin.com/in/jane-doe',
      title: null,
    });
  });

  it('refuses a LinkedIn URL that is not a profile', () => {
    expect(
      contactInput.safeParse({
        ...base,
        linkedin_url: 'https://www.linkedin.com/company/acme',
      }).success,
    ).toBe(false);
  });
});

describe('actionInput', () => {
  it('needs a signal and a body', () => {
    expect(
      actionInput.safeParse({ business_id: ID, draft_body: ' ', signal: 'x' })
        .success,
    ).toBe(false);
    expect(
      actionInput.parse({
        business_id: ID,
        draft_body: 'Bonjour',
        draft_subject: '',
        signal: 'Offre publiée il y a 3 jours',
      }).draft_subject,
    ).toBeNull();
  });
});
