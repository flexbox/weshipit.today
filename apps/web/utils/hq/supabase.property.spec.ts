/**
 * @jest-environment node
 */
import fc from 'fast-check';

const mockCreateClient = jest.fn((url: string, key: string) => ({ key, url }));
jest.mock('@supabase/supabase-js', () => ({
  createClient: (url: string, key: string) => mockCreateClient(url, key),
}));
jest.mock('@supabase/ssr', () => ({}));

import { env, hqAuthKeys } from './supabase';

const ENV = { ...process.env };
afterEach(() => {
  process.env = { ...ENV };
});

/** The vars the Supabase Vercel integration overwrites with davidl-fr's. */
const UNPREFIXED = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
  'SUPABASE_URL',
  'SUPABASE_ANON_KEY',
  'SUPABASE_PUBLISHABLE_KEY',
  'SUPABASE_SECRET_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
];

const value = fc.stringMatching(/^[\x21-\x7e]{1,40}$/);
const maybe = fc.option(value, { nil: undefined });

describe('HQ Supabase config (53268600)', () => {
  it('53268600: hqAuthKeys reads only HQ_SUPABASE_*: the unprefixed vars never change it', () => {
    fc.assert(
      fc.property(
        value,
        value,
        fc.tuple(...UNPREFIXED.map(() => maybe)),
        (url, key, noise) => {
          process.env = {
            ...ENV,
            HQ_SUPABASE_PUBLISHABLE_KEY: key,
            HQ_SUPABASE_URL: url,
          };
          UNPREFIXED.forEach((name, i) => {
            if (noise[i] === undefined) delete process.env[name];
            else process.env[name] = noise[i];
          });
          expect(hqAuthKeys()).toEqual({ key, url });
        },
      ),
      {
        examples: [
          [
            'https://hq.supabase.co',
            'sb_publishable_hq',
            UNPREFIXED.map(() => 'davidl-fr-value'),
          ],
        ],
      },
    );
  });

  it('53268600: hqAuthKeys throws when an HQ var is missing, whatever the unprefixed vars hold', () => {
    fc.assert(
      fc.property(fc.boolean(), value, (dropUrl, noise) => {
        process.env = {
          ...ENV,
          HQ_SUPABASE_PUBLISHABLE_KEY: 'k',
          HQ_SUPABASE_URL: 'u',
        };
        delete process.env[
          dropUrl ? 'HQ_SUPABASE_URL' : 'HQ_SUPABASE_PUBLISHABLE_KEY'
        ];
        UNPREFIXED.forEach((name) => (process.env[name] = noise));
        expect(() => hqAuthKeys()).toThrow(/HQ_SUPABASE_/);
      }),
    );
  });

  // Proof: env() reads process.env[name] once and throws iff it is falsy;
  // env values are strings, and the only falsy string is ''. Otherwise it
  // returns the value it read, unchanged.
  it('env throws for unset or empty values and otherwise returns the value unchanged', () => {
    fc.assert(
      fc.property(
        fc.stringMatching(/^[A-Z_]{3,20}$/),
        fc.option(fc.string(), { nil: undefined }),
        (name, v) => {
          fc.pre(!(name in ENV));
          process.env = { ...ENV };
          if (v === undefined) delete process.env[name];
          else process.env[name] = v;
          if (!v) expect(() => env(name)).toThrow(name);
          else expect(env(name)).toBe(v);
        },
      ),
    );
  });

  it('53268600: getHqAdmin builds its client from HQ_SUPABASE_URL and HQ_SUPABASE_SECRET_KEY only', () => {
    fc.assert(
      fc.property(value, value, value, (url, secret, noise) => {
        jest.isolateModules(() => {
          process.env = {
            ...ENV,
            HQ_SUPABASE_SECRET_KEY: secret,
            HQ_SUPABASE_URL: url,
            NEXT_PUBLIC_SUPABASE_URL: noise,
            SUPABASE_SECRET_KEY: noise,
          };
          mockCreateClient.mockClear();
          // eslint-disable-next-line @typescript-eslint/no-var-requires
          const { getHqAdmin } = require('./supabase');
          getHqAdmin();
          expect(mockCreateClient).toHaveBeenCalledWith(url, secret);
        });
      }),
    );
  });
});
