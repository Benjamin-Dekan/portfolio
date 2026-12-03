import { drawing } from "@/lib/hull";

// The hero artwork: the hull's side profile from lib/hull.ts. It draws itself
// in once on load and is otherwise just a picture.

const delay = (seconds: number) => ({ ["--delay" as string]: `${seconds}s` });

export function HullDrawing() {
  const { profile } = drawing;
  const [start, end] = drawing.profileX;

  return (
    <div
      className="lp-wrap"
      style={{ ["--dwl" as string]: `${(drawing.dwlY / drawing.height) * 100}%` }}
    >
      <svg
        className="lp"
        viewBox={`0 0 ${drawing.width} ${drawing.height}`}
        aria-hidden="true"
        focusable="false"
      >
        <path className="lp-fine lp-draw" style={delay(0.5)} d={profile.stations} pathLength={1} />
        <path className="lp-fine lp-draw" style={delay(0.7)} d={profile.waterlines} pathLength={1} />
        <path className="lp-fine lp-draw" style={delay(0.9)} d={profile.buttocks} pathLength={1} />
        <path className="lp-fine lp-dash lp-fade" style={delay(1.4)} d={profile.rudder} />
        <path className="lp-dwl lp-draw" style={delay(0.3)} d={profile.dwl} pathLength={1} />
        <path className="lp-hull lp-draw" style={{ ["--dur" as string]: "2.2s" }} d={profile.outline} pathLength={1} />

        <g className="lp-text lp-fade" style={delay(1.6)}>
          {drawing.stationLabels.map((s) => (
            <text key={s.index} x={s.x} y={drawing.stationLabelY} textAnchor="middle">
              {s.index}
            </text>
          ))}
          <path
            className="lp-fine"
            d={`M${start} ${drawing.loaY}H${end}M${start} ${drawing.loaY - 6}v12M${end} ${drawing.loaY - 6}v12`}
          />
          <text className="lp-text-bg" x={(start + end) / 2} y={drawing.loaY + 4} textAnchor="middle">
            LOA {drawing.loa.toFixed(2)} m
          </text>
          <path className="lp-mark" d={`M${start + 14} ${drawing.dwlY - 11}h12l-6 9z`} />
          <text x={start + 32} y={drawing.dwlY - 4}>
            DWL
          </text>
        </g>
      </svg>
    </div>
  );
}
