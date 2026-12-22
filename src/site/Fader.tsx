// A fader is a radio group: one native radio at every stop, so arrow keys, screen readers and voice
// control work as they do in any form. The cap and its track are drawn beside the stops; dragging the
// cap only picks the nearest stop. The strongest choice is at the top, where a mixing desk has it.
import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react';

export type Stop = { id: string; name: string; note?: ReactNode; available: boolean };

export function Fader({ name, stops, value, onPick }: { name: string; /** From less to more. */ stops: Stop[]; value: string | null; onPick(id: string): void }) {
  const track = useRef<HTMLDivElement>(null);
  const down = [...stops].reverse();
  const at = down.findIndex((s) => s.id === value);
  const n = down.length;
  const pick = (e: PointerEvent) => {
    const r = track.current!.getBoundingClientRect();
    const i = Math.min(n - 1, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * n)));
    const s = down[i]!;
    if (s.available && s.id !== value) onPick(s.id);
  };
  return (
    <div className="fader" style={{ ['--stops' as string]: n, ['--at' as string]: at < 0 ? n - 1 : at } as CSSProperties} data-set={at >= 0 ? '' : undefined}>
      <div ref={track} className="fader-track" aria-hidden="true"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); pick(e); }}
        onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) pick(e); }}>
        <span className="fader-slot" />
        <span className="fader-lights">{down.map((s, i) => <i key={s.id} className={at >= 0 && i >= at && i < n - 1 ? 'on' : undefined} />)}</span>
        <span className="fader-cap"><span /></span>
      </div>
      <div className="fader-stops">
        {down.map((s) => (
          <label key={s.id} className="stop">
            <input type="radio" name={name} checked={s.id === value} disabled={!s.available} onChange={() => onPick(s.id)} />
            <span>{s.name}</span>{(!s.available || s.note) && <> <span className="fig">{s.available ? s.note : 'sold out'}</span></>}
          </label>
        ))}
      </div>
    </div>
  );
}
