import {
  blueskyPost,
  linkedInPost,
  nineShareCopy,
  PUBLIC_URL,
  xPost,
  yearsShareCopy,
} from './share-text';

const GRID_URL = 'https://9frameworks.weshipit.today/g?f=sass,rails,react';

describe('share-text', () => {
  it('lists the nine picks in order', () => {
    const copy = nineShareCopy({
      slots: [{ id: 'sass' }, null, { id: 'rails' }, { id: '~Legend State' }],
      title: '',
    });

    expect(copy.list).toBe('Sass → Ruby on Rails → Legend State');
  });

  it('collapses repeated years into a range', () => {
    const copy = yearsShareCopy({
      picks: ['jquery', 'react', 'react', 'react', null, 'expo'],
      start: 2014,
      title: '',
    });

    expect(copy.list).toBe('2014 jQuery\n2015–2017 React\n2019 Expo');
  });

  it('always ends with the site link', () => {
    const copy = nineShareCopy({ slots: [{ id: 'react' }], title: '' });

    for (const post of [
      xPost(copy, GRID_URL),
      linkedInPost(copy, GRID_URL),
      blueskyPost(copy, GRID_URL),
    ]) {
      expect(post.text.endsWith(PUBLIC_URL)).toBe(true);
    }
  });

  it('drops the list when a post would run over the limit', () => {
    const copy = yearsShareCopy({
      picks: Array.from({ length: 30 }, (_, index) =>
        index % 2 ? 'react' : 'typescript',
      ),
      start: 1997,
      title: '',
    });

    expect(xPost(copy, GRID_URL).text).toContain(
      'Started with TypeScript in 1997, 2026 was React.',
    );
    expect([...blueskyPost(copy, GRID_URL).text].length).toBeLessThanOrEqual(
      300,
    );
    expect(linkedInPost(copy, GRID_URL).text).toContain('React');
  });
});
