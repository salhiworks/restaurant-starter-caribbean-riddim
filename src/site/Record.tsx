// The order as a record: five bands of groove, one for every step, and a needle that stands in the
// band the kitchen is at. Only the engine's order status moves it; the record turns while someone
// is working on the order, and stands still before and after.
import { INKS, type Ink } from '../lib/posters';

const C = 300;           // the record's middle, in the drawing's own units
const PIVOT = [604, 46]; // where the arm turns
const ARM = 352;
/** Where the grooves of each step run: [outer edge, inner edge]. */
const BANDS = [[284, 254], [249, 219], [214, 184], [179, 149], [144, 114]] as const;
const REST = 330;

/** The arm's turn (in degrees) that puts the needle at a distance from the middle of the record. */
function turn(r: number) {
  const dx = C - PIVOT[0]!, dy = C - PIVOT[1]!, d = Math.hypot(dx, dy);
  const open = Math.acos((ARM * ARM + d * d - r * r) / (2 * ARM * d));
  return ((Math.atan2(dy, dx) - open) * 180) / Math.PI - 90; // the arm is drawn hanging straight down
}

export function Record({ step, playing, ink, side, title }: { /** 0 to 4, or -1 for a needle at rest. */ step: number; playing: boolean; ink: Ink; side: string; title: string }) {
  const at = BANDS[step];
  return (
    <div className="record" aria-hidden="true" data-playing={playing ? '' : undefined} data-step={step} data-ink={INKS.includes(ink) && ink !== 'black' ? ink : 'coral-mango'}>
      <svg viewBox="0 0 680 620" className="record-still">
        <circle cx={C + 10} cy={C + 12} r="298" className="record-under" />
        <circle cx={C} cy={C} r="298" className="record-disc" />
        {BANDS.map(([a, b], i) => (
          <g key={i} className={i < step ? 'band is-played' : i === step ? 'band is-now' : 'band'}>
            <circle cx={C} cy={C} r={(a + b) / 2} strokeWidth={a - b} className="band-ground" />
            {Array.from({ length: 9 }, (_, k) => <circle key={k} cx={C} cy={C} r={a - 1.6 - k * ((a - b - 3) / 8)} className="groove" />)}
          </g>
        ))}
      </svg>
      <div className="record-label"><div className="record-label-ink" /><p><b>{side}</b><span>{title}</span></p><i /></div>
      <div className="record-shine" />
      <svg viewBox="0 0 680 620" className="record-arm">
        <g style={{ transform: `rotate(${turn(at ? (at[0] + at[1]) / 2 : REST)}deg)`, transformOrigin: `${PIVOT[0]}px ${PIVOT[1]}px` }}>
          <path d={`M${PIVOT[0]! - 6} ${PIVOT[1]! - 34}h12v${ARM + 6}h-12z`} className="arm-tube" />
          <path d={`M${PIVOT[0]! - 13} ${PIVOT[1]! + ARM - 58}h26v48l-7 20h-12l-7-20z`} className="arm-head" />
          <path d={`M${PIVOT[0]! - 16} ${PIVOT[1]! - 44}h32v30h-32z`} className="arm-head" />
        </g>
        <circle cx={PIVOT[0]} cy={PIVOT[1]} r="24" className="arm-base" /><circle cx={PIVOT[0]} cy={PIVOT[1]} r="9" className="arm-pin" />
      </svg>
    </div>
  );
}
