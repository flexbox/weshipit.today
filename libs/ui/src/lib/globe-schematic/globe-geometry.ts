/**
 * The geometry of the globe schematic: an orthographic projection, which shows
 * the Earth as seen from far away. No dependency, so it stays a few lines.
 */

const RADIANS = Math.PI / 180;

export interface GlobeView {
  centerX: number;
  centerY: number;
  radius: number;
  /** The longitude and latitude that face the viewer, in degrees. */
  longitude: number;
  latitude: number;
}

/** A line on the globe: the x, y, z of each point on a sphere of radius 1. */
export type GlobeLine = Float32Array;

/** Turns `longitude, latitude` pairs in degrees into a line on the sphere. */
export function toGlobeLine(coordinates: number[]): GlobeLine {
  const line = new Float32Array((coordinates.length / 2) * 3);
  for (let i = 0; i < coordinates.length / 2; i++) {
    const longitude = coordinates[i * 2] * RADIANS;
    const latitude = coordinates[i * 2 + 1] * RADIANS;
    line[i * 3] = Math.cos(latitude) * Math.sin(longitude);
    line[i * 3 + 1] = Math.sin(latitude);
    line[i * 3 + 2] = Math.cos(latitude) * Math.cos(longitude);
  }
  return line;
}

/** The meridians and parallels, one every `step` degrees. */
export function graticule(step = 30, precision = 5): GlobeLine[] {
  const lines: GlobeLine[] = [];
  for (let longitude = -180; longitude < 180; longitude += step) {
    const meridian: number[] = [];
    for (let latitude = -90; latitude <= 90; latitude += precision) {
      meridian.push(longitude, latitude);
    }
    lines.push(toGlobeLine(meridian));
  }
  for (let latitude = -90 + step; latitude < 90; latitude += step) {
    const parallel: number[] = [];
    for (let longitude = -180; longitude <= 180; longitude += precision) {
      parallel.push(longitude, latitude);
    }
    lines.push(toGlobeLine(parallel));
  }
  return lines;
}

const round = (value: number) => Math.round(value * 10) / 10;

/**
 * Where a place lands on the sheet. `depth` goes from 1 (facing the viewer)
 * to -1 (the far side); 0 is the edge of the disc.
 */
export function projectPoint(
  longitude: number,
  latitude: number,
  view: GlobeView,
) {
  const [x, y, depth] = rotate(
    toGlobeLine([longitude, latitude]),
    0,
    turnOf(view),
  );
  return {
    depth,
    x: round(view.centerX + view.radius * x),
    y: round(view.centerY - view.radius * y),
  };
}

/**
 * The SVG path of the lines for a view: the half that faces the viewer and
 * the half seen through the globe. A line that crosses the edge of the disc
 * is cut there.
 */
export function tracePaths(lines: GlobeLine[], view: GlobeView) {
  const turn = turnOf(view);
  const at = (x: number, y: number) =>
    `${round(view.centerX + view.radius * x)} ${round(view.centerY - view.radius * y)}`;

  let front = '';
  let back = '';

  for (const line of lines) {
    let [previousX, previousY, previousDepth] = [0, 0, 0];

    for (let i = 0; i < line.length; i += 3) {
      const [x, y, depth] = rotate(line, i, turn);
      const point = at(x, y);
      const facing = depth >= 0;

      if (i === 0) {
        if (facing) front += `M${point}`;
        else back += `M${point}`;
      } else if (facing === previousDepth >= 0) {
        if (facing) front += `L${point}`;
        else back += `L${point}`;
      } else {
        // The segment crosses the edge: find the crossing, then push it onto
        // the circle, where every point of the edge is.
        const t = previousDepth / (previousDepth - depth);
        const edgeX = previousX + t * (x - previousX);
        const edgeY = previousY + t * (y - previousY);
        const length = Math.hypot(edgeX, edgeY) || 1;
        const edge = at(edgeX / length, edgeY / length);

        if (facing) {
          back += `L${edge}`;
          front += `M${edge}L${point}`;
        } else {
          front += `L${edge}`;
          back += `M${edge}L${point}`;
        }
      }

      previousX = x;
      previousY = y;
      previousDepth = depth;
    }
  }

  return { back, front };
}

type Turn = [sinLon: number, cosLon: number, sinLat: number, cosLat: number];

const turnOf = (view: GlobeView): Turn => [
  Math.sin(view.longitude * RADIANS),
  Math.cos(view.longitude * RADIANS),
  Math.sin(view.latitude * RADIANS),
  Math.cos(view.latitude * RADIANS),
];

/** Spins the globe to the view's longitude, then tilts it to its latitude. */
function rotate(
  line: GlobeLine,
  i: number,
  [sinLon, cosLon, sinLat, cosLat]: Turn,
): [x: number, y: number, depth: number] {
  const x = line[i] * cosLon - line[i + 2] * sinLon;
  const z = line[i] * sinLon + line[i + 2] * cosLon;
  return [
    x,
    line[i + 1] * cosLat - z * sinLat,
    line[i + 1] * sinLat + z * cosLat,
  ];
}
