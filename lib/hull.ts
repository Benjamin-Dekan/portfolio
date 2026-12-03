// The hull behind the artwork: a classic 30 ft yacht described by a few
// functions, from which the hero drawing (the side profile) and the plan view
// in the footer are computed, so all the lines agree.
//
// Model units are fractions of the length overall (LOA).
//   x: 0 at the transom, 1 at the stem head
//   y: half-breadth, 0 on the centerline
//   z: 0 at the design waterline (DWL), positive up

type Pt = readonly [number, number];
type Cubic = readonly [Pt, Pt, Pt, Pt];

const LOA_M = 9.14; // 30 ft

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ---------------------------------------------------------------- hull */

/** Height of the deck edge above the waterline. Lowest just aft of midships. */
const sheer = (x: number) => 0.085 + 0.12 * (x - 0.42) ** 2;

/** Half-breadth at the sheer: fine bow, full middle, narrow transom. */
const halfBeam = (x: number) =>
  x >= 0.5
    ? 0.15 * Math.pow(Math.max(0, 1 - ((x - 0.5) / 0.5) ** 2), 0.62)
    : 0.15 * (0.42 + 0.58 * Math.pow(1 - ((0.5 - x) / 0.5) ** 2, 0.85));

/** Monotone cubic (Fritsch–Carlson) through points, so it never overshoots. */
function monotone(points: Pt[]) {
  const n = points.length;
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  const m: number[] = new Array(n);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      m[i] = t * a * d[i];
      m[i + 1] = t * b * d[i];
    }
  }
  return (x: number) => {
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] +
      (t3 - 2 * t2 + t) * h * m[i] +
      (-2 * t3 + 3 * t2) * ys[i + 1] +
      (t3 - t2) * h * m[i + 1]
    );
  };
}

/** Centerline profile: counter stern, full keel with a raked heel, cutaway forefoot, spoon bow. */
const keel = monotone([
  [0.0, 0.045],
  [0.06, 0.03],
  [0.11, 0.0],
  [0.155, -0.032],
  [0.185, -0.07],
  [0.2, -0.125],
  [0.212, -0.158],
  [0.26, -0.165],
  [0.4, -0.162],
  [0.52, -0.145],
  [0.63, -0.112],
  [0.73, -0.07],
  [0.82, -0.03],
  [0.89, 0.0],
  [0.95, 0.05],
  [1.0, sheer(1)],
]);

/** Ends of the waterline length. */
const AP = 0.11;
const FP = 0.89;

/**
 * One cross-section as a cubic from the sheer down to the keel.
 * Deep sections get a wineglass shape (vertical into the keel);
 * shallow ones under the overhangs get a round U, turning to a V at the bow.
 */
function section(x: number): Cubic {
  const zt = sheer(x);
  const zb = keel(x);
  const b = halfBeam(x);
  const h = zt - zb;
  const k = clamp((-zb - 0.03) / 0.09);
  const vee = clamp((x - 0.62) / 0.3);
  const t = 0.0085 * k;
  const p1: Pt = [b, zt - h * lerp(0.55, 0.62, k)];
  const shallow: Pt = [lerp(b * 0.42, b * 0.1, vee), lerp(zb, zb + h * 0.18, vee)];
  const p2: Pt = [lerp(shallow[0], t, k), lerp(shallow[1], zb + h * 0.62, k)];
  return [[b, zt], p1, p2, [t, zb]];
}

function bezier(c: Cubic, s: number): Pt {
  const u = 1 - s;
  const a = u * u * u;
  const b = 3 * u * u * s;
  const cc = 3 * u * s * s;
  const d = s * s * s;
  return [
    a * c[0][0] + b * c[1][0] + cc * c[2][0] + d * c[3][0],
    a * c[0][1] + b * c[1][1] + cc * c[2][1] + d * c[3][1],
  ];
}

const sampleCache = new Map<number, Pt[]>();
function samples(x: number): Pt[] {
  const hit = sampleCache.get(x);
  if (hit) return hit;
  const c = section(x);
  const pts = Array.from({ length: 61 }, (_, i) => bezier(c, i / 60));
  sampleCache.set(x, pts);
  return pts;
}

/** Half-breadth of the hull at height z, or null if the section doesn't reach z. */
function breadthAt(x: number, z: number): number | null {
  const pts = samples(x);
  if (z > pts[0][1] || z < pts[pts.length - 1][1]) return null;
  for (let i = 0; i < pts.length - 1; i++) {
    const [y0, z0] = pts[i];
    const [y1, z1] = pts[i + 1];
    if (z <= z0 && z >= z1) return lerp(y0, y1, (z0 - z) / (z0 - z1 || 1));
  }
  return null;
}

/** Height where the hull crosses the plane at half-breadth y, or null. */
function heightAt(x: number, y: number): number | null {
  const pts = samples(x);
  if (y > pts[0][0] || y < pts[pts.length - 1][0]) return null;
  for (let i = 0; i < pts.length - 1; i++) {
    const [y0, z0] = pts[i];
    const [y1, z1] = pts[i + 1];
    if (y <= y0 && y >= y1) return lerp(z0, z1, (y0 - y) / (y0 - y1 || 1));
  }
  return null;
}

/* ------------------------------------------------------------- drawing */

// Drawing coordinates (SVG user units). The profile is 1000 units long.
const W = 1000;
const X0 = 30;
const DWL_Y = 150;

const STATIONS = Array.from({ length: 11 }, (_, i) => FP - (i * (FP - AP)) / 10);
const WATERLINES = [-0.12, -0.08, -0.04, 0.04, 0.08];
const BUTTOCKS = [0.035, 0.07, 0.105];

const px = (x: number) => X0 + x * W;
const pz = (z: number) => DWL_Y - z * W;
const f = (n: number) => (Math.round(n * 10) / 10).toString();

function polyline(points: Pt[]): string {
  return points.map(([a, b], i) => `${i ? "L" : "M"}${f(a)} ${f(b)}`).join("");
}

/** Split a sampled curve into runs where it exists. */
function runs(xs: number[], fn: (x: number) => number | null): Pt[][] {
  const out: Pt[][] = [];
  let cur: Pt[] = [];
  for (const x of xs) {
    const v = fn(x);
    if (v === null) {
      if (cur.length > 1) out.push(cur);
      cur = [];
    } else cur.push([x, v]);
  }
  if (cur.length > 1) out.push(cur);
  return out;
}

const DENSE = Array.from({ length: 401 }, (_, i) => i / 400);

function buildProfile() {
  // Outline: sheer from transom to stem, back along the keel, up the transom.
  const sheerLine = DENSE.map((x) => [px(x), pz(sheer(x))] as Pt);
  const keelLine = [...DENSE].reverse().map((x) => [px(x), pz(keel(x))] as Pt);
  const outline = `${polyline([...sheerLine, ...keelLine])}Z`;

  const stations = STATIONS.map((x) => `M${f(px(x))} ${f(pz(sheer(x)))}V${f(pz(keel(x)))}`).join("");

  const waterlines = WATERLINES.map((z) => {
    const inside = DENSE.filter((x) => keel(x) <= z && sheer(x) >= z);
    if (inside.length < 2) return "";
    return `M${f(px(inside[0]))} ${f(pz(z))}H${f(px(inside[inside.length - 1]))}`;
  }).join("");

  const dwlInside = DENSE.filter((x) => keel(x) <= 0);
  const dwl = `M${f(px(dwlInside[0]))} ${f(pz(0))}H${f(px(dwlInside[dwlInside.length - 1]))}`;

  const buttocks = BUTTOCKS.flatMap((y) =>
    runs(DENSE, (x) => (halfBeam(x) > y ? heightAt(x, y) : null)).map((run) =>
      polyline(run.map(([x, z]) => [px(x), pz(z)] as Pt)),
    ),
  ).join("");

  // Rudder stock, raked to follow the after edge of the keel.
  const rudder = `M${f(px(0.197))} ${f(pz(-0.152))}L${f(px(0.152))} ${f(pz(sheer(0.152)))}`;

  return { outline, stations, waterlines, dwl, buttocks, rudder };
}

/** Plan view of the whole hull (both halves), for the footer. */
export function planView(width: number) {
  const s = width;
  const cy = 0.16 * s;
  const X = (x: number) => x * s;
  const Y = (y: number) => cy - y * s;
  const deck = DENSE.map((x) => [X(x), Y(halfBeam(x))] as Pt);
  const deckLower = [...DENSE].reverse().map((x) => [X(x), Y(-halfBeam(x))] as Pt);
  const outline = `${polyline([...deck, ...deckLower])}Z`;
  const lines = [...WATERLINES, 0].flatMap((z) =>
    runs(DENSE, (x) => (keel(x) <= z && sheer(x) >= z ? breadthAt(x, z) : null)).flatMap((run) => [
      polyline(run.map(([x, y]) => [X(x), Y(y)] as Pt)),
      polyline(run.map(([x, y]) => [X(x), Y(-y)] as Pt)),
    ]),
  ).join("");
  const stations = STATIONS.map((x) => `M${f(X(x))} ${f(Y(halfBeam(x)))}V${f(Y(-halfBeam(x)))}`).join("");
  const centerline = `M${f(X(0))} ${f(cy)}H${f(X(1))}`;
  return { outline, lines, stations, centerline, height: 2 * cy };
}

export const drawing = {
  // The frame is wider than the boat (it used to hold a second view), which
  // is what sets the boat's size on the page. Keep it to keep that size.
  width: X0 + W + 415,
  height: pz(-0.165) + 44,
  dwlY: DWL_Y,
  profileX: [px(0), px(1)] as const,
  stationLabels: STATIONS.map((x, i) => ({ index: i, x: px(x) })),
  stationLabelY: pz(-0.165) + 30,
  loaY: pz(sheer(1)) - 26,
  loa: LOA_M,
  profile: buildProfile(),
};
