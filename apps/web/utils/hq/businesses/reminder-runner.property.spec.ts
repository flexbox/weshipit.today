/** @jest-environment node */
import fc from 'fast-check';

const mockNotifySlack = jest.fn();
const mockLoadBundles = jest.fn();
const mockTaskLastCallAt = jest.fn();

jest.mock('../slack', () => ({
  // The message itself is built with the real helpers of the module.
  ...jest.requireActual('../slack'),
  notifySlack: (...args: unknown[]) => mockNotifySlack(...args),
}));
jest.mock('./repository', () => ({
  loadBundles: (...args: unknown[]) => mockLoadBundles(...args),
  taskLastCallAt: (...args: unknown[]) => mockTaskLastCallAt(...args),
}));

// eslint-disable-next-line import/first
import { sendMondayReminder, SlackRefusedError } from './reminder-runner';
// eslint-disable-next-line import/first
import type { Db } from './repository';

const db = {} as Db;
const NOW = new Date('2026-12-14T08:00:00Z');

const anyError = fc.oneof(
  fc.string().map((message) => new Error(message)),
  fc.string().map((message) => new TypeError(message)),
  fc.record({ code: fc.string(), message: fc.string() }),
);

describe('sendMondayReminder (3c3d142d)', () => {
  it('3c3d142d: whatever Slack throws comes out as a SlackRefusedError that keeps the cause', async () => {
    await fc.assert(
      fc.asyncProperty(anyError, async (thrown) => {
        mockLoadBundles.mockResolvedValue([]);
        mockTaskLastCallAt.mockResolvedValue(null);
        mockNotifySlack.mockRejectedValue(thrown);

        const failure = await sendMondayReminder(
          db,
          'https://hq.example.com/hq/businesses',
          NOW,
        ).catch((error: unknown) => error);

        expect(failure).toBeInstanceOf(SlackRefusedError);
        expect((failure as Error).cause).toBe(thrown);
      }),
    );
  });

  it('3c3d142d: an error while counting the session comes out as itself, never as a Slack refusal, and nothing is posted', async () => {
    await fc.assert(
      fc.asyncProperty(
        anyError,
        fc.constantFrom('bundles', 'last call'),
        async (thrown, failing) => {
          mockNotifySlack.mockReset();
          mockLoadBundles.mockResolvedValue([]);
          mockTaskLastCallAt.mockResolvedValue(null);
          (failing === 'bundles'
            ? mockLoadBundles
            : mockTaskLastCallAt
          ).mockRejectedValue(thrown);

          const failure = await sendMondayReminder(
            db,
            'https://hq.example.com/hq/businesses',
            NOW,
          ).catch((error: unknown) => error);

          expect(failure).toBe(thrown);
          expect(failure).not.toBeInstanceOf(SlackRefusedError);
          expect(mockNotifySlack).not.toHaveBeenCalled();
        },
      ),
    );
  });
});
