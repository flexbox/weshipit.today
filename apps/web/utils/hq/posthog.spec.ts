import { leadFailureEvent } from './posthog';

describe('leadFailureEvent', () => {
  it('names the event after what failed and leaves the address out', () => {
    const event = leadFailureEvent({
      failed: 'email',
      leadId: 'abc',
      reason: new Error('Shipmail answered 500'),
      score: 54,
      source: 'audit:iphone-duo-readiness',
    });
    expect(event).toEqual({
      distinct_id: 'lead_abc',
      event: 'lead_email_failed',
      properties: {
        $process_person_profile: false,
        lead_id: 'abc',
        magnet: null,
        reason: 'Shipmail answered 500',
        score: 54,
        source: 'audit:iphone-duo-readiness',
      },
    });
    expect(JSON.stringify(event)).not.toContain('@');
  });

  it('truncates a long reason', () => {
    const event = leadFailureEvent({
      failed: 'audience',
      leadId: 'abc',
      reason: 'x'.repeat(1000),
      source: 'r-page',
    });
    expect(event.event).toBe('lead_audience_failed');
    expect(event.properties.reason).toHaveLength(300);
  });
});
