import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { GlobeSchematic } from './globe-schematic';

const locations = [
  { label: 'USA', latitude: 42.6, longitude: -83.1 },
  { label: 'France', latitude: 48.9, longitude: 2.4 },
  // Sydney: on the far side of the first frame.
  { label: 'Australia', latitude: -33.9, longitude: 151.2 },
];

const reducedMotion = (matches: boolean) => {
  window.matchMedia = jest.fn().mockReturnValue({
    addEventListener: jest.fn(),
    matches,
    removeEventListener: jest.fn(),
  });
};

beforeEach(() => reducedMotion(false));

test('the server sends a finished first frame', () => {
  const html = renderToStaticMarkup(
    <GlobeSchematic locations={locations} title="Where our customers are" />,
  );
  expect(html).toContain('aria-label="Where our customers are"');
  expect(html).toContain('FRANCE');
  // The graticule is drawn, and every marker is placed.
  expect(html).toMatch(/<path d="M[\d.]+ [\d.]+L/);
  expect(html.match(/class="gs-marker"/g)).toHaveLength(3);
});

test('a marker on the far side is marked as such, so it dims', () => {
  const { container } = render(<GlobeSchematic locations={locations} />);
  const sides = [...container.querySelectorAll('.gs-marker')].map(
    (marker) => (marker as SVGGElement).dataset['side'],
  );
  expect(sides).toEqual(['front', 'front', 'back']);
});

test('the button pauses the globe and starts it again', () => {
  render(<GlobeSchematic locations={locations} />);
  fireEvent.click(screen.getByRole('button', { name: 'Pause the globe' }));
  fireEvent.click(screen.getByRole('button', { name: 'Spin the globe' }));
  expect(screen.getByRole('button', { name: 'Pause the globe' })).toBeTruthy();
});

test('the globe stays still for a reader who asked for less motion', () => {
  reducedMotion(true);
  render(<GlobeSchematic locations={locations} />);
  expect(screen.getByRole('button', { name: 'Spin the globe' })).toBeTruthy();
});

test('the coastlines load after the first render', async () => {
  const { container } = render(<GlobeSchematic locations={locations} />);
  const paths = () => container.querySelectorAll('path[data-draw]').length;
  const before = paths();
  await act(async () => {
    await import('./land');
  });
  expect(paths()).toBe(before + 2);
});
