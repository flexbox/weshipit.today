/**
 * @jest-environment node
 */
import fc from 'fast-check';
import { audienceFor, type AudienceName, target } from './audience';
import {
  isNewsletterSource,
  NEWSLETTER_PAGE_SOURCE,
  NEWSLETTER_SOURCE,
} from './emails';

const ENV = { ...process.env };
afterEach(() => {
  process.env = { ...ENV };
});

const VAR: Record<AudienceName, string> = {
  leads: 'SHIPMAIL_LEADS_AUDIENCE_ID',
  newsletter: 'SHIPMAIL_NEWSLETTER_AUDIENCE_ID',
};

const name = fc.constantFrom<AudienceName>('newsletter', 'leads');
/** Unset, empty, or a value. */
const maybe = fc.oneof(
  fc.constant(undefined),
  fc.constant(''),
  fc.stringMatching(/^[a-zA-Z0-9_-]{1,24}$/),
);

function setEnv(
  nodeEnv: string,
  key: string | undefined,
  id: string | undefined,
  audience: AudienceName,
) {
  process.env = { ...ENV, NODE_ENV: nodeEnv } as NodeJS.ProcessEnv;
  delete process.env.SHIPMAIL_API_KEY;
  delete process.env[VAR.leads];
  delete process.env[VAR.newsletter];
  if (key !== undefined) process.env.SHIPMAIL_API_KEY = key;
  if (id !== undefined) process.env[VAR[audience]] = id;
}

describe('target (aaf85cc6)', () => {
  it('aaf85cc6: throws in production when the key or the audience id is missing', () => {
    fc.assert(
      fc.property(name, maybe, maybe, (audience, key, id) => {
        fc.pre(!key || !id);
        setEnv('production', key, id, audience);
        expect(() => target(audience)).toThrow(VAR[audience]);
      }),
      { examples: [['leads', 'sk_live', undefined]] },
    );
  });

  it('aaf85cc6: returns null outside production when the key or the id is missing', () => {
    fc.assert(
      fc.property(
        name,
        maybe,
        maybe,
        fc.constantFrom('development', 'test', 'preview'),
        (audience, key, id, nodeEnv) => {
          fc.pre(!key || !id);
          setEnv(nodeEnv, key, id, audience);
          expect(target(audience)).toBeNull();
        },
      ),
    );
  });

  it('aaf85cc6: returns {id, shipmail} whenever both are set, in any environment', () => {
    fc.assert(
      fc.property(
        name,
        fc.stringMatching(/^[a-zA-Z0-9_]{1,24}$/),
        fc.stringMatching(/^[a-zA-Z0-9_-]{1,24}$/),
        fc.constantFrom('production', 'development', 'test'),
        (audience, key, id, nodeEnv) => {
          setEnv(nodeEnv, key, id, audience);
          const result = target(audience);
          expect(result?.id).toBe(id);
          expect(result?.shipmail).toBeTruthy();
        },
      ),
    );
  });
});

describe('audienceFor', () => {
  // Proof: audienceFor is `isNewsletterSource(s) ? 'newsletter' : 'leads'`,
  // a total two-valued function of a boolean. The test covers both
  // newsletter sources by example and arbitrary strings for the rest.
  it('is always newsletter or leads, and newsletter exactly for newsletter sources', () => {
    fc.assert(
      fc.property(fc.string(), (source) => {
        const audience = audienceFor(source);
        expect(['newsletter', 'leads']).toContain(audience);
        expect(audience === 'newsletter').toBe(isNewsletterSource(source));
      }),
      {
        examples: [
          [NEWSLETTER_SOURCE],
          [NEWSLETTER_PAGE_SOURCE],
          ['audit:security'],
        ],
      },
    );
  });
});
