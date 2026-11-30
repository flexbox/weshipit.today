import { visitorEmailKey } from './idempotency';

describe('visitorEmailKey', () => {
  const lead = '7f1c2e9a-0000-4000-8000-000000000000';
  const duo = {
    meta: { answers: 'r1:n,w3:n', score: 80 },
    source: 'audit:iphone-duo-readiness',
  };

  it('is the same for the same submission, whatever the key order', () => {
    expect(visitorEmailKey(lead, duo)).toBe(
      visitorEmailKey(lead, {
        meta: { score: 80, answers: 'r1:n,w3:n' },
        source: 'audit:iphone-duo-readiness',
      }),
    );
  });

  it('changes when the Self-Audit is retaken with other answers', () => {
    expect(
      visitorEmailKey(lead, { ...duo, meta: { answers: 'r1:n', score: 90 } }),
    ).not.toBe(visitorEmailKey(lead, duo));
  });

  it('changes for another form with the same lead', () => {
    expect(
      visitorEmailKey(lead, { ...duo, source: 'audit:security' }),
    ).not.toBe(visitorEmailKey(lead, duo));
  });

  it('starts with the lead id', () => {
    expect(visitorEmailKey(lead, duo)).toMatch(
      new RegExp(`^visitor-${lead}-[0-9a-f]{16}$`),
    );
  });
});
