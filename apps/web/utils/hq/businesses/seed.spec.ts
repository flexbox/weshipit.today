import { parseSeed } from './seed';

const entry = {
  city: 'Paris',
  domain: 'https://www.Example.com/careers',
  headcount: 50,
  name: 'Example',
  note: 'Offre React Native vue en novembre.',
};

describe('parseSeed', () => {
  it('reads an entry and normalizes its domain', () => {
    const result = parseSeed([entry]);

    expect(result).toEqual({
      entries: [
        {
          business: {
            city: 'Paris',
            domain: 'example.com',
            headcount: 50,
            name: 'Example',
          },
          disqualifiedReason: null,
          note: 'Offre React Native vue en novembre.',
          postings: [],
        },
      ],
      ok: true,
    });
  });

  it('keeps a posting and a reason to set the business aside', () => {
    const result = parseSeed([
      {
        disqualified_reason: 'Redressement judiciaire',
        domain: 'example.org',
        name: 'Other',
        postings: [
          {
            source: 'wttj',
            title: 'Développeur React Native',
            url: 'https://jobs.example.org/1',
          },
        ],
      },
    ]);

    expect(result.ok && result.entries[0]).toMatchObject({
      disqualifiedReason: 'Redressement judiciaire',
      postings: [{ source: 'wttj', url: 'https://jobs.example.org/1' }],
    });
  });

  it('refuses a file that is not a list', () => {
    expect(parseSeed({ businesses: [] })).toEqual({
      errors: ['Le fichier doit contenir une liste.'],
      ok: false,
    });
  });

  it('refuses a misspelled field instead of dropping it', () => {
    const result = parseSeed([{ ...entry, headcout: 50 }]);

    expect(result).toEqual({
      errors: ['Entrée 1 (Example) : champ inconnu headcout.'],
      ok: false,
    });
  });

  it('refuses the same domain twice', () => {
    const result = parseSeed([entry, { domain: 'example.com', name: 'Again' }]);

    expect(result).toEqual({
      errors: ['Entrée 2 (Again) : le domaine example.com est en double.'],
      ok: false,
    });
  });

  it('reports every invalid entry, not only the first', () => {
    const result = parseSeed([
      { domain: 'not a domain', name: 'One' },
      { domain: 'example.com', name: 'Two', postings: [{ url: 'nope' }] },
      'three',
    ]);

    expect(result.ok).toBe(false);
    expect(!result.ok && result.errors).toHaveLength(3);
  });

  it('refuses a claim without its source', () => {
    const noEvidence = parseSeed([
      { domain: 'example.com', name: 'One', rn_confirmed: true },
    ]);
    const noFundingSource = parseSeed([
      { domain: 'example.com', last_funding_amount_eur: 1000, name: 'One' },
    ]);

    expect(!noEvidence.ok && noEvidence.errors[0]).toContain('rn_evidence_url');
    expect(!noFundingSource.ok && noFundingSource.errors[0]).toContain(
      'last_funding_source_url',
    );
  });

  it('has no field for a contact or an email', () => {
    const result = parseSeed([
      { ...entry, contacts: [{ email: 'someone@example.com' }] },
    ]);

    expect(result).toEqual({
      errors: ['Entrée 1 (Example) : champ inconnu contacts.'],
      ok: false,
    });
  });
});
