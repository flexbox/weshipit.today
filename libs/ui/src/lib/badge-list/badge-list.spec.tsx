import { render } from '@testing-library/react';

import BadgeList from './badge-list';

describe('BadgeList', () => {
  it('should render successfully when its an empty array', () => {
    const { baseElement } = render(<BadgeList tags={[]} />);
    expect(baseElement).toBeTruthy();
  });

  it('should render successfully', () => {
    const { baseElement } = render(<BadgeList tags={['iOS', 'Android']} />);
    expect(baseElement).toBeTruthy();
  });
});
