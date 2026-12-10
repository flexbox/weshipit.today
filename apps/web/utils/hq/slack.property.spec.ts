/**
 * @jest-environment node
 */
import fc from 'fast-check';
import { notifySlack } from './slack';

const ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ENV };
  jest.restoreAllMocks();
});

const message = fc.record({ text: fc.string({ maxLength: 200 }) });
const nonProduction = fc.oneof(
  fc.constantFrom('development', 'test', 'preview', '', 'Production'),
  fc.string({ maxLength: 12 }).filter((s) => s !== 'production'),
);

describe('notifySlack without HQ_SLACK_WEBHOOK_URL (102e1bd5)', () => {
  it('102e1bd5: rejects in production, never calling fetch', async () => {
    await fc.assert(
      fc.asyncProperty(
        message,
        fc.constantFrom(undefined, ''),
        async (payload, url) => {
          process.env = { ...ENV, NODE_ENV: 'production' };
          if (url === undefined) delete process.env.HQ_SLACK_WEBHOOK_URL;
          else process.env.HQ_SLACK_WEBHOOK_URL = url;
          const fetchSpy = jest.fn();
          global.fetch = fetchSpy;
          await expect(notifySlack(payload)).rejects.toThrow(
            /HQ_SLACK_WEBHOOK_URL/,
          );
          expect(fetchSpy).not.toHaveBeenCalled();
        },
      ),
      { examples: [[{ text: 'Nouveau lead' }, undefined]] },
    );
  });

  it('102e1bd5: resolves without calling fetch for any other NODE_ENV', async () => {
    jest.spyOn(console, 'info').mockImplementation(() => undefined);
    await fc.assert(
      fc.asyncProperty(message, nonProduction, async (payload, nodeEnv) => {
        process.env = { ...ENV, NODE_ENV: nodeEnv } as NodeJS.ProcessEnv;
        delete process.env.HQ_SLACK_WEBHOOK_URL;
        const fetchSpy = jest.fn();
        global.fetch = fetchSpy;
        await expect(notifySlack(payload)).resolves.toBeUndefined();
        expect(fetchSpy).not.toHaveBeenCalled();
      }),
    );
  });
});
