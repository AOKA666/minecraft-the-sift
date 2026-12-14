import type { ReactElement } from "react";

/** The sieve plate: the design's one content graphic. Every hole is a record;
 * filled holes are confirmed facts, outlined ones are community-reported. */
export default function SievePlate({ title }: { title: string }) {
  const cols = 8;
  const rows = 10;
  const confirmed = new Set([2, 5, 12, 18, 27, 33, 44, 51, 58, 66, 74]);
  const outlined = new Set([4, 9, 15, 21, 30, 38, 47, 55, 62, 70, 77]);
  const holes: ReactElement[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const index = row * cols + col;
      const cx = 28 + col * 32;
      const cy = 30 + row * 32;
      if (confirmed.has(index)) {
        holes.push(<circle key={index} cx={cx} cy={cy} r={7} fill="var(--accent)" />);
      } else if (outlined.has(index)) {
        holes.push(<circle key={index} cx={cx} cy={cy} r={7} fill="none" stroke="var(--accent-line)" strokeWidth={2} />);
      } else {
        holes.push(<circle key={index} cx={cx} cy={cy} r={6} fill="#1d434e" />);
      }
    }
  }
  return (
    <svg className="sieve-svg" viewBox="0 0 280 372" role="img" aria-label={title}>
      <title>{title}</title>
      <rect x={0} y={0} width={280} height={372} rx={16} fill="var(--surface)" stroke="var(--line)" strokeWidth={1.5} />
      {holes}
    </svg>
  );
}
