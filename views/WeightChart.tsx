import { axisTicks } from "@/lib/chart";

type Props = { points: { at: number; weight: number }[]; labels: string[]; yearly: boolean };

// Plot area inside the 1120 x 692 viewBox, from the Penpot design
const LEFT = 88;
const WIDTH = 984;
const TOP = 64;
const HEIGHT = 532;

export function WeightChart({ points, labels, yearly }: Props) {
  if (points.length === 0) {
    return <p className="p-6 text-sm text-muted">No weights logged for this workout in this {yearly ? "year" : "month"}.</p>;
  }

  const ticks = axisTicks(points.map((p) => p.weight));
  const x = (at: number) => LEFT + ((at - 1) / (labels.length - 1)) * WIDTH;
  const y = (weight: number) => TOP + HEIGHT * (1 - (weight - ticks[0]) / (ticks[5] - ticks[0]));
  const describe = (p: Props["points"][number]) => `${yearly ? "" : "Day "}${labels[p.at - 1]}: ${p.weight} kg`;
  const last = points[points.length - 1];

  return (
    <>
      <svg viewBox="0 0 1120 692" className="w-full min-w-[700px] fill-muted text-sm" aria-hidden>
        <text x={24} y={33}>Weight (kg)</text>
        {ticks.map((tick, i) => (
          <g key={tick}>
            <line x1={LEFT} x2={LEFT + WIDTH} y1={y(tick)} y2={y(tick)} className={i ? "stroke-line" : "stroke-edge"} />
            <text x={LEFT - 18} y={y(tick) + 5} textAnchor="end">{tick}</text>
          </g>
        ))}
        {labels.map((label, i) => (yearly || i % 2 === 0) && (
          <text key={label} x={x(i + 1)} y={624} textAnchor="middle">{label}</text>
        ))}
        <text x={LEFT + WIDTH / 2} y={662} textAnchor="middle">{yearly ? "Months" : "Days"}</text>
        <polyline points={points.map((p) => `${x(p.at)},${y(p.weight)}`).join(" ")} className="fill-none stroke-accent" strokeWidth={2.5} />
        {points.map((p) => (
          <g key={p.at} className="group">
            <circle cx={x(p.at)} cy={y(p.weight)} r={16} className="fill-transparent" />
            <circle cx={x(p.at)} cy={y(p.weight)} r={6} className="fill-accent stroke-panel" strokeWidth={2} />
            <text
              x={x(p.at)} y={y(p.weight) - 15} textAnchor="middle"
              className={`pointer-events-none fill-ink stroke-panel text-base font-semibold [paint-order:stroke] ${p === last ? "" : "opacity-0 group-hover:opacity-100"}`}
              strokeWidth={4}
            >
              {p.weight} kg
            </text>
          </g>
        ))}
      </svg>
      <ul className="sr-only">
        {points.map((p) => <li key={p.at}>{describe(p)}</li>)}
      </ul>
    </>
  );
}
