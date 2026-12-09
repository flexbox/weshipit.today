import { render, screen } from '@testing-library/react';

import { Timeline } from './timeline';

describe('Timeline', () => {
  it('renders an ordered list with a time marker per step', () => {
    render(
      <Timeline>
        <Timeline.Item time="7:30">
          <Timeline.Content>Morning</Timeline.Content>
        </Timeline.Item>
        <Timeline.Item time="18:30">
          <Timeline.Content>Evening</Timeline.Content>
        </Timeline.Item>
      </Timeline>,
    );
    expect(screen.getByRole('list').tagName).toBe('OL');
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0].textContent).toContain('7:30');
    expect(items[1].textContent).toContain('Evening');
  });

  it('alternates sides through odd/even, not props', () => {
    render(
      <Timeline>
        <Timeline.Item time="1">
          <Timeline.Content>Text</Timeline.Content>
          <Timeline.Visual>Visual</Timeline.Visual>
        </Timeline.Item>
      </Timeline>,
    );
    expect(screen.getByText('Text').className).toContain(
      'md:group-odd/timeline-item:col-start-1',
    );
    expect(screen.getByText('Visual').className).toContain(
      'md:group-even/timeline-item:col-start-1',
    );
  });
});
