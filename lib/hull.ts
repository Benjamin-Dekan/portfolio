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

/* ------------------------------------------------ the 3/4 view (3D) */

// The same hull in gentle perspective, seen from a little above and off the
// bow, so the bow comes toward you (and draws a little bigger than the stern)
// and you can see into the open top. The camera is rolled just enough that
// the waterline sits level, so the boat rests on the sea line the way it does
// in the flat drawing. y > 0 is the far side. From up here only the inside of
// the far side shows, through the open top, so its lines are clipped to that
// opening, the way hidden lines are left off a drawing.

const YAW = (-25 * Math.PI) / 180; // negative turns the bow toward the viewer
const PITCH = (12 * Math.PI) / 180; // looks down into the open hull
const DISTANCE = 2.2; // camera to midships, in boat lengths; nearer = more perspective
const KEEL_LOW = -0.165; // the deepest point of the keel

type P3 = readonly [number, number, number];

const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const FORWARD: P3 = [Math.sin(YAW) * Math.cos(PITCH), Math.cos(YAW) * Math.cos(PITCH), -Math.sin(PITCH)];
const RIGHT: P3 = [Math.cos(YAW), -Math.sin(YAW), 0];
const UP: P3 = [Math.sin(YAW) * Math.sin(PITCH), Math.cos(YAW) * Math.sin(PITCH), Math.cos(PITCH)];
const CAMERA: P3 = [0.5 - DISTANCE * FORWARD[0], -DISTANCE * FORWARD[1], -DISTANCE * FORWARD[2]];

/** Perspective view of a hull point as [across, up], in LOA units at midships. */
function lens(p: P3): Pt {
  const q: P3 = [p[0] - 0.5, p[1], p[2]];
  const scale = DISTANCE / (DISTANCE + dot(q, FORWARD));
  return [dot(q, RIGHT) * scale, dot(q, UP) * scale];
}

// How far to roll the camera so the two ends of the waterline sit level.
const [aftEnd, foreEnd] = [lens([AP, 0, 0]), lens([FP, 0, 0])];
const ROLL = Math.atan2(foreEnd[1] - aftEnd[1], foreEnd[0] - aftEnd[0]);

/** Project a hull point to [across, up] on the page, in LOA units. */
function look(p: P3): Pt {
  const [a, b] = lens(p);
  return [a * Math.cos(ROLL) + b * Math.sin(ROLL), b * Math.cos(ROLL) - a * Math.sin(ROLL)];
}

/* How much of the near side you can see. Going down a section from the deck
   edge, the hull faces you until it turns under (under the counter, where the
   bottom is nearly flat); below that it's hidden. From the first section that
   faces you all the way down, the keel is the bottom edge of the drawing. */

const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: P3, b: P3): P3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/** A point on the near side: s runs from the deck edge (0) to the keel (1). */
function nearPoint(x: number, s: number): P3 {
  const [y, z] = bezier(section(x), s);
  return [x, -y, z];
}

/** Positive where the near side faces the camera. */
function facing(x: number, s: number): number {
  const h = 1e-3;
  const along = sub(nearPoint(Math.min(1, x + h), s), nearPoint(Math.max(0, x - h), s));
  const down = sub(nearPoint(x, Math.min(1, s + h)), nearPoint(x, Math.max(0, s - h)));
  return dot(cross(down, along), sub(CAMERA, nearPoint(x, s)));
}

const seenCache = new Map<number, number>();
/** How far down the near side at x can be seen, as s. */
function seenTo(x: number): number {
  const hit = seenCache.get(x);
  if (hit !== undefined) return hit;
  let seen = 1;
  let prev = facing(x, 0);
  for (let i = 1; i <= 60; i++) {
    const cur = facing(x, i / 60);
    if (cur < 0) {
      seen = (i - 1 + prev / (prev - cur)) / 60;
      break;
    }
    prev = cur;
  }
  seenCache.set(x, seen);
  return seen;
}

/** Where, going forward from the transom, the keel itself comes into view. */
const KEEL_SHOWS = DENSE.find((x) => seenTo(x) === 1) ?? 0;

/** How far down the near side at x can be seen, as s (1 = down to the keel). */
const visibleTo = (x: number) => (x >= KEEL_SHOWS ? 1 : seenTo(x));

/** Height of the lowest part of the near side you can see at x. */
const seenDownTo = (x: number) => bezier(section(x), visibleTo(x))[1];

/** The parts of a near-side line that can be seen. */
function seenRuns(pts: P3[]): P3[][] {
  const out: P3[][] = [];
  let cur: P3[] = [];
  for (const p of pts) {
    if (p[2] >= seenDownTo(p[0]) - 1e-4) cur.push(p);
    else {
      if (cur.length > 1) out.push(cur);
      cur = [];
    }
  }
  if (cur.length > 1) out.push(cur);
  return out;
}

/** A near-side section from the deck edge down as far as it can be seen. */
function nearSection(x: number): P3[] {
  const end = visibleTo(x);
  return [
    ...samples(x)
      .filter((_, i) => i / 60 < end)
      .map(([y, z]) => [x, -y, z] as P3),
    nearPoint(x, end),
  ];
}

/** Lightly smooths a sampled line. Where the keel drops away fast just ahead
    of the rudder, the hull's sections change shape quickly and the lines that
    run fore and aft pick up small kinks there; flat, the drawing hides them. */
function smoothed(run: Pt[], reach = 8): Pt[] {
  return run.map(([x], i) => {
    const r = Math.min(reach, i, run.length - 1 - i);
    let sum = 0;
    for (let j = i - r; j <= i + r; j++) sum += run[j][1];
    return [x, sum / (2 * r + 1)] as Pt;
  });
}

// The near side, then what shows of the far side: its deck edge in full
// ("rim"), the rest only through the opening.
const LAYERS = ["hull", "fine", "dwl", "rudder", "rim", "farHull", "farFine", "farDwl"] as const;
type Layer = (typeof LAYERS)[number];

function buildOblique() {
  const lines: { layer: Layer; pts: P3[] }[] = [];
  const add = (layer: Layer, pts: P3[]) => {
    if (pts.length > 1) lines.push({ layer, pts });
  };
  const deckEdge = (side: number) => DENSE.map((x) => [x, side * halfBeam(x), sheer(x)] as P3);

  for (const side of [-1, 1]) {
    const far = side === 1;
    const fine: Layer = far ? "farFine" : "fine";
    // Near-side lines stop where the hull turns away; far-side ones are
    // clipped to the open top when drawn.
    const addSeen = (layer: Layer, pts: P3[]) => {
      for (const run of far ? [pts] : seenRuns(pts)) add(layer, run);
    };
    const sectionLine = (x: number) => (far ? samples(x).map(([y, z]) => [x, y, z] as P3) : nearSection(x));

    add(far ? "rim" : "hull", deckEdge(side));
    add(far ? "farHull" : "hull", sectionLine(0)); // the transom's edge

    // Stations, waterlines and buttocks wrapped around the hull.
    for (const x of STATIONS) add(fine, sectionLine(x));
    for (const z of WATERLINES) {
      for (const run of runs(DENSE, (x) => (keel(x) <= z && sheer(x) >= z ? breadthAt(x, z) : null))) {
        addSeen(fine, smoothed(run).map(([x, y]) => [x, side * y, z] as P3));
      }
    }
    for (const b of BUTTOCKS) {
      for (const run of runs(DENSE, (x) => (halfBeam(x) > b ? heightAt(x, b) : null))) {
        addSeen(fine, smoothed(run).map(([x, z]) => [x, side * b, z] as P3));
      }
    }
    for (const run of runs(DENSE, (x) => (keel(x) <= 0 && sheer(x) >= 0 ? breadthAt(x, 0) : null))) {
      addSeen(far ? "farDwl" : "dwl", smoothed(run).map(([x, y]) => [x, side * y, 0] as P3));
    }
  }

  // Top of the transom, from one deck edge across to the other.
  add("rim", [
    [0, -halfBeam(0), sheer(0)],
    [0, halfBeam(0), sheer(0)],
  ]);
  // The bottom edge of the boat as you see it: the keel and stem, except at
  // the stern, where it's the near side turning under.
  add("hull", DENSE.map((x) => nearPoint(x, visibleTo(x))));
  // Rudder stock, raked up from the heel of the keel to the deck.
  add("rudder", [
    [0.212, 0, keel(0.212)],
    [0.152, 0, sheer(0.152)],
  ]);

  // Length overall dimensioned above the boat, and the station numbers on a
  // baseline under the keel, both running parallel to the centerline.
  const dimZ = 0.165;
  const tick = 0.012;
  const dims: P3[] = [
    [0, 0, dimZ],
    [1, 0, dimZ],
    [0, 0, dimZ - tick],
    [0, 0, dimZ + tick],
    [1, 0, dimZ - tick],
    [1, 0, dimZ + tick],
  ];
  const baseline = STATIONS.map((x) => [x, 0, KEEL_LOW] as P3);

  const flat = lines.map((l) => ({ layer: l.layer, pts: l.pts.map(look) }));
  const all = [...flat.flatMap((l) => l.pts), ...dims.map(look), ...baseline.map(look)];
  const minX = Math.min(...all.map((p) => p[0]));
  const maxX = Math.max(...all.map((p) => p[0]));
  const minUp = Math.min(...all.map((p) => p[1]));
  const maxUp = Math.max(...all.map((p) => p[1]));

  const margin = 30;
  const top = 18;
  const labelGap = 28;
  const toPage = ([a, up]: Pt): Pt => [margin + (a - minX) * W, top + (maxUp - up) * W];
  const at = (p: P3) => toPage(look(p));

  const paths = {} as Record<Layer, string>;
  for (const layer of LAYERS) {
    paths[layer] = flat
      .filter((l) => l.layer === layer)
      .map((l) => polyline(l.pts.map(toPage)))
      .join("");
  }

  // The open top: along the near deck edge, back along the far one, and
  // across the transom.
  const opening = `${polyline([...deckEdge(-1), ...deckEdge(1).reverse()].map(at))}Z`;

  const [d0, d1, t0a, t0b, t1a, t1b] = dims.map(at);
  const dimension = `M${f(d0[0])} ${f(d0[1])}L${f(d1[0])} ${f(d1[1])}M${f(t0a[0])} ${f(t0a[1])}L${f(t0b[0])} ${f(t0b[1])}M${f(t1a[0])} ${f(t1a[1])}L${f(t1b[0])} ${f(t1b[1])}`;
  const angle = (Math.atan2(d1[1] - d0[1], d1[0] - d0[0]) * 180) / Math.PI;

  // The sea line runs through both ends of the waterline (level, after the
  // roll), and the near side of the waterline bows toward you in front of it.
  const dwlY = at([AP, 0, 0])[1];

  // Everything above the water is solid, so the sea line passes behind the
  // boat instead of showing through it: the near side down to the waterline
  // (or to its bottom edge, where that's above the water), plus the open top.
  const waterBreadth = new Map(
    runs(DENSE, (x) => (keel(x) <= 0 ? breadthAt(x, 0) : null)).flatMap((run) => smoothed(run)),
  );
  const topsides: P3[] = [
    ...DENSE.map((x): P3 => (seenDownTo(x) >= 0 ? nearPoint(x, visibleTo(x)) : [x, -(waterBreadth.get(x) ?? 0), 0])),
    ...deckEdge(-1).reverse(),
    ...nearSection(0),
  ];
  const solid = `${polyline(topsides.map(at))}Z${opening}`;

  return {
    // As with the flat drawing, the frame is wider than the boat; that ratio
    // is what sets the boat's size on the page.
    width: Math.round(((maxX - minX) * W + 2 * margin) / 0.72),
    height: Math.round(top + (maxUp - minUp) * W + labelGap + 6),
    dwlY,
    paths,
    opening,
    solid,
    stationLabels: baseline.map((p, i) => {
      const [x, y] = at(p);
      return { index: i, x, y: y + labelGap };
    }),
    loa: {
      path: dimension,
      x: (d0[0] + d1[0]) / 2,
      y: (d0[1] + d1[1]) / 2,
      angle,
      label: `LOA ${LOA_M.toFixed(2)} m`,
    },
    dwlMark: { x: margin + 20, y: dwlY },
  };
}

export const oblique = buildOblique();
