export type Connector = {
  id: string;
  /** SVG path `d` for the elbow between two rounds. */
  d: string;
  /** Part of the hovered team's route. */
  onPath: boolean;
};

/** The lines between rounds, drawn behind the match boxes. */
export function BracketLine({
  width,
  height,
  connectors,
}: {
  width: number;
  height: number;
  connectors: Connector[];
}) {
  // Route lines go last so they sit on top of the plain ones.
  const ordered = [...connectors].sort(
    (a, b) => Number(a.onPath) - Number(b.onPath),
  );
  return (
    <svg
      width={width}
      height={height}
      className="pointer-events-none absolute inset-0"
      aria-hidden
      fill="none"
    >
      {ordered.map((c) => (
        <path
          key={c.id}
          d={c.d}
          className={c.onPath ? "stroke-marker" : "stroke-paper/70"}
          strokeWidth={c.onPath ? 4 : 1.5}
        />
      ))}
    </svg>
  );
}
