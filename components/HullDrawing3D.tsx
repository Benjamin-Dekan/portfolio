import { oblique } from "@/lib/hull";

// The hero artwork in 3D: the same hull as the flat drawing (HullDrawing.tsx),
// bow turned toward the viewer and seen a little from above, resting on the
// sea line. The far side only shows through the open top and is drawn
// fainter, so the shape reads in depth. It draws itself in once on load and
// is otherwise just a picture.

const delay = (seconds: number) => ({ ["--delay" as string]: `${seconds}s` });

export function HullDrawing3D() {
  const { paths, loa, dwlMark } = oblique;

  return (
    <div
      className="lp-wrap"
      style={{ ["--dwl" as string]: `${(oblique.dwlY / oblique.height) * 100}%` }}
    >
      <svg
        className="lp"
        viewBox={`0 0 ${oblique.width} ${oblique.height}`}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <clipPath id="lp-opening">
            <path d={oblique.opening} />
          </clipPath>
        </defs>

        {/* the boat above the water hides the sea line behind it */}
        <path className="lp-solid" d={oblique.solid} />

        {/* inside of the far side, seen over the near deck edge */}
        <g clipPath="url(#lp-opening)">
          <path className="lp-fine lp-far lp-draw" style={delay(0.9)} d={paths.farFine} pathLength={1} />
          <path className="lp-dwl lp-far lp-draw" style={delay(0.6)} d={paths.farDwl} pathLength={1} />
          <path className="lp-hull lp-far lp-draw" style={delay(0.6)} d={paths.farHull} pathLength={1} />
        </g>
        <path className="lp-hull lp-far lp-draw" style={delay(0.3)} d={paths.rim} pathLength={1} />

        <path className="lp-fine lp-draw" style={delay(0.6)} d={paths.fine} pathLength={1} />
        <path className="lp-fine lp-dash lp-fade" style={delay(1.4)} d={paths.rudder} />
        <path className="lp-dwl lp-draw" style={delay(0.3)} d={paths.dwl} pathLength={1} />
        <path className="lp-hull lp-draw" style={{ ["--dur" as string]: "2.2s" }} d={paths.hull} pathLength={1} />

        <g className="lp-text lp-fade" style={delay(1.6)}>
          {oblique.stationLabels.map((s) => (
            <text key={s.index} x={s.x} y={s.y} textAnchor="middle">
              {s.index}
            </text>
          ))}
          <path className="lp-fine" d={loa.path} />
          <text
            className="lp-text-bg"
            x={loa.x}
            y={loa.y + 4}
            textAnchor="middle"
            transform={`rotate(${loa.angle.toFixed(2)} ${loa.x.toFixed(1)} ${loa.y.toFixed(1)})`}
          >
            {loa.label}
          </text>
          <path className="lp-mark" d={`M${dwlMark.x - 6} ${dwlMark.y - 11}h12l-6 9z`} />
          <text x={dwlMark.x + 12} y={dwlMark.y - 4}>
            DWL
          </text>
        </g>
      </svg>
    </div>
  );
}
