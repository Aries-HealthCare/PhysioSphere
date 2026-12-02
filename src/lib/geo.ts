export type Vec3Tuple = [number, number, number];

export const ORIGIN_MUMBAI = {
  name: "Mumbai",
  lat: 19.076,
  lon: 72.8777,
} as const;

/**
 * Converts geographic latitude/longitude (degrees) to right-handed 3D Cartesian coordinates
 * matching standard Three.js sphere orientation.
 */
export function latLonToVector3(
  lat: number,
  lon: number,
  radius: number
): Vec3Tuple {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return [x, y, z];
}

/**
 * Computes elevated quadratic geodesic arc points connecting two geographic coordinates.
 */
export function computeGeodesicArcPoints(
  fromLat: number,
  fromLon: number,
  toLat: number,
  toLon: number,
  radius: number,
  segments = 44,
  altitude = 0.52
): Vec3Tuple[] {
  const start = latLonToVector3(fromLat, fromLon, radius);
  const end = latLonToVector3(toLat, toLon, radius);

  // Midpoint pushed outward along radial normal
  const midX = (start[0] + end[0]) * 0.5;
  const midY = (start[1] + end[1]) * 0.5;
  const midZ = (start[2] + end[2]) * 0.5;
  const midLen = Math.hypot(midX, midY, midZ) || 1;
  const chordDist = Math.hypot(
    end[0] - start[0],
    end[1] - start[1],
    end[2] - start[2]
  );
  const dynamicPeak =
    radius +
    altitude * Math.min(1.35, Math.max(0.55, chordDist / (radius * 1.35)));
  // Solve B(0.5) = 0.5 * mid + 0.5 * ctrl = unitMid * dynamicPeak
  const ctrlMag = Math.max(dynamicPeak, 2 * dynamicPeak - midLen);
  const ctrl: Vec3Tuple = [
    (midX / midLen) * ctrlMag,
    (midY / midLen) * ctrlMag,
    (midZ / midLen) * ctrlMag,
  ];

  const points: Vec3Tuple[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const inv = 1 - t;
    const x = inv * inv * start[0] + 2 * inv * t * ctrl[0] + t * t * end[0];
    const y = inv * inv * start[1] + 2 * inv * t * ctrl[1] + t * t * end[1];
    const z = inv * inv * start[2] + 2 * inv * t * ctrl[2] + t * t * end[2];
    points.push([x, y, z]);
  }
  return points;
}

// Compact simplified continent polygons ([lon, lat]) for crisp dot-matrix globe rendering
const CONTINENT_POLYGONS: ReadonlyArray<ReadonlyArray<[number, number]>> = [
  // North America
  [
    [-166, 60], [-162, 68], [-140, 70], [-124, 70], [-95, 68], [-82, 63],
    [-64, 60], [-54, 52], [-60, 45], [-70, 42], [-76, 35], [-81, 25],
    [-83, 30], [-90, 29], [-97, 26], [-97, 19], [-88, 21], [-83, 15],
    [-79, 9], [-85, 10], [-93, 15], [-105, 20], [-112, 28], [-118, 34],
    [-124, 42], [-125, 49], [-136, 57], [-152, 60],
  ],
  // Greenland
  [
    [-52, 60], [-42, 60], [-20, 70], [-24, 77], [-50, 77], [-68, 74], [-55, 66],
  ],
  // South America
  [
    [-79, 9], [-72, 11], [-61, 10], [-50, 1], [-35, -6], [-38, -14],
    [-42, -23], [-52, -33], [-64, -42], [-68, -54], [-74, -52], [-73, -38],
    [-71, -20], [-81, -5], [-79, 2],
  ],
  // Europe (Western, Central, Northern, Southern)
  [
    [-9, 37], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 54], [10, 57],
    [5, 61], [15, 69], [28, 70], [42, 66], [48, 56], [40, 46], [30, 46],
    [28, 41], [23, 37], [16, 40], [12, 44], [6, 43], [0, 39], [-5, 36],
  ],
  // UK & Ireland
  [
    [-10, 52], [-6, 55], [-5, 58], [-2, 58], [1, 53], [1, 51], [-5, 50], [-10, 52],
  ],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 36], [10, 37], [12, 33], [24, 32], [33, 31],
    [43, 12], [51, 11], [41, -2], [40, -15], [35, -24], [28, -33], [18, -34],
    [14, -22], [12, -6], [9, 4], [2, 6], [-8, 5], [-16, 11],
  ],
  // Madagascar
  [
    [44, -25], [47, -25], [50, -13], [47, -15], [44, -20],
  ],
  // Arabian Peninsula & Middle East
  [
    [34, 31], [36, 36], [44, 37], [50, 30], [56, 26], [60, 22], [53, 16],
    [44, 13], [39, 21], [35, 29],
  ],
  // India & Eurasia / Asia
  [
    [44, 38], [52, 46], [58, 60], [72, 70], [105, 73], [138, 70], [168, 66],
    [162, 55], [142, 52], [134, 42], [122, 38], [121, 31], [116, 23],
    [108, 16], [104, 10], [100, 14], [97, 18], [89, 22], [85, 19],
    [80, 13], [77, 8], [73, 16], [69, 23], [61, 25], [53, 30], [45, 34],
  ],
  // Southeast Asia & Maritime (Sumatra / Java / Borneo / Philippines)
  [
    [96, 5], [105, -6], [114, -8], [118, 4], [115, 7], [104, 2],
  ],
  // Japan
  [
    [130, 31], [135, 34], [140, 36], [145, 44], [141, 45], [137, 37], [131, 34],
  ],
  // Australia
  [
    [114, -22], [122, -17], [130, -12], [136, -12], [142, -11], [149, -20],
    [153, -28], [150, -37], [141, -38], [135, -34], [124, -34], [115, -34],
    [113, -26],
  ],
  // New Zealand
  [
    [167, -46], [172, -43], [178, -37], [175, -35], [171, -41], [166, -45],
  ],
];

function pointInPolygon(
  lon: number,
  lat: number,
  polygon: ReadonlyArray<[number, number]>
): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const intersects =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

function generateWorldLandDots(): ReadonlyArray<[number, number]> {
  // Golden-angle Fibonacci sphere distribution filtered against continent polygons
  const samples = 4400;
  const goldenRatio = (1 + Math.sqrt(5)) / 2;
  const dots: [number, number][] = [];

  for (let i = 0; i < samples; i++) {
    const y = 1 - (2 * (i + 0.5)) / samples;
    const lat = (Math.asin(Math.max(-1, Math.min(1, y))) * 180) / Math.PI;
    if (lat < -58 || lat > 76) continue;
    const rawLon = (((i / goldenRatio) % 1) * 360) - 180;
    const lon = rawLon > 180 ? rawLon - 360 : rawLon;

    for (const poly of CONTINENT_POLYGONS) {
      if (pointInPolygon(lon, lat, poly)) {
        dots.push([Number(lat.toFixed(2)), Number(lon.toFixed(2))]);
        break;
      }
    }
  }
  return dots;
}

export const WORLD_LAND_DOTS: ReadonlyArray<[number, number]> =
  generateWorldLandDots();

/**
 * Returns true when a point on a sphere (centered at `center`) lies on the camera-facing
 * hemisphere so floating HTML badges are occluded when rotated to the back side.
 */
export function isPointOnFrontHemisphere(
  pointWorld: Vec3Tuple,
  cameraPos: Vec3Tuple,
  center: Vec3Tuple = [0, 0, 0]
): boolean {
  const nx = pointWorld[0] - center[0];
  const ny = pointWorld[1] - center[1];
  const nz = pointWorld[2] - center[2];
  const nLen = Math.hypot(nx, ny, nz) || 1;

  const vx = cameraPos[0] - center[0];
  const vy = cameraPos[1] - center[1];
  const vz = cameraPos[2] - center[2];
  const vLen = Math.hypot(vx, vy, vz) || 1;

  const dot = (nx * vx + ny * vy + nz * vz) / (nLen * vLen);
  return dot > 0.12;
}
