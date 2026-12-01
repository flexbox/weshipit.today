import fs from 'node:fs';
import path from 'node:path';
import { getCaseStudy, getCaseStudySlugs } from '../utils/case-studies';
import { customers } from './customers';

const appDir = path.resolve(__dirname, '..');

describe('customers', () => {
  it('have a unique slug', () => {
    const slugs = customers.map((customer) => customer.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('have a logo file named after their slug', () => {
    const missing = customers
      .map((customer) => customer.logo)
      .filter((logo) => !fs.existsSync(path.join(appDir, 'public', logo)));
    expect(missing).toEqual([]);
  });
});

describe('case studies', () => {
  const cwd = jest.spyOn(process, 'cwd').mockReturnValue(appDir);
  afterAll(() => cwd.mockRestore());

  it('are named after a customer', () => {
    const slugs = customers.map((customer) => customer.slug);
    expect(getCaseStudySlugs().filter((slug) => !slugs.includes(slug))).toEqual(
      [],
    );
  });

  it.each(getCaseStudySlugs())('%s has the fields the page reads', (slug) => {
    const study = getCaseStudy(slug);
    expect(study?.title).toBeTruthy();
    expect(study?.seoDescription).toBeTruthy();
    for (const fact of study?.facts ?? []) {
      expect(fact.label).toBeTruthy();
      expect(fact.value).toBeTruthy();
    }
    expect(study?.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    for (const item of study?.faq ?? []) {
      expect(item.question).toBeTruthy();
      expect(item.answer).toBeTruthy();
    }
  });
});
