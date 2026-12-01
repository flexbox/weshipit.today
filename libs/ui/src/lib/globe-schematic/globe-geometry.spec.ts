import {
  GlobeView,
  graticule,
  projectPoint,
  toGlobeLine,
  tracePaths,
} from './globe-geometry';

const view: GlobeView = {
  centerX: 200,
  centerY: 200,
  latitude: 20,
  longitude: -30,
  radius: 100,
};

const points = (path: string) =>
  [...path.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [
    Number(x),
    Number(y),
  ]);

const fromCenter = ([x, y]: number[]) =>
  Math.hypot(x - view.centerX, y - view.centerY);

test('the place the view looks at lands in the middle of the disc', () => {
  const { depth, x, y } = projectPoint(-30, 20, view);
  expect([x, y]).toEqual([200, 200]);
  expect(depth).toBeCloseTo(1);
});

test('east is to the right and north is up', () => {
  expect(projectPoint(0, 20, view).x).toBeGreaterThan(200);
  expect(projectPoint(-30, 50, view).y).toBeLessThan(200);
});

test('a place on the other side of the Earth has a negative depth', () => {
  expect(projectPoint(150, -20, view).depth).toBeCloseTo(-1);
  expect(projectPoint(2.4, 48.9, view).depth).toBeGreaterThan(0);
});

test('a line that goes round the Earth is cut at the edge of the disc', () => {
  // The equator, from the facing side to the far side.
  const equator = toGlobeLine([-30, 0, 30, 0, 90, 0, 150, 0]);
  const { back, front } = tracePaths([equator], view);

  const frontPoints = points(front);
  const backPoints = points(back);
  // Both halves meet at the same point, and that point is on the circle.
  expect(frontPoints.at(-1)).toEqual(backPoints[0]);
  expect(fromCenter(backPoints[0])).toBeCloseTo(view.radius, 0);
  // Nothing is drawn outside the disc.
  for (const point of [...frontPoints, ...backPoints]) {
    expect(fromCenter(point)).toBeLessThanOrEqual(view.radius + 0.1);
  }
});

test('the graticule has 12 meridians and 5 parallels', () => {
  expect(graticule()).toHaveLength(17);
});
