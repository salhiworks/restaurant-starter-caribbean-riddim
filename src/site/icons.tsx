// Marks cut like the type: blunt ends, one weight.
export const Plus = () => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 3h4v5h5v4h-5v5H8v-5H3V8h5z" /></svg>;
export const Arrow = () => <svg viewBox="0 0 20 20" aria-hidden="true" className="arrow"><path d="M2 8h9V3l7 7-7 7v-5H2z" /></svg>;

export function CloseButton({ onClick, label = 'Close' }: { onClick(): void; label?: string }) {
  return (
    <button type="button" className="key sheet-close" aria-label={label} onClick={onClick}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.500 2.700L10 7.200l4.500-4.500 2.800 2.800L12.800 10l4.500 4.500-2.800 2.800L10 12.800l-4.500 4.500-2.800-2.800L7.200 10 2.700 5.500z" /></svg>
    </button>
  );
}
export function Stepper({ value, label, onLess, onMore, max, removes }: { value: number; label: string; onLess(): void; onMore(): void; max?: number; /** In the order: what one fewer than one does. */ removes?: string }) {
  const last = value <= 1;
  return (
    <div className="stepper" role="group" aria-label={removes ? `Quantity of ${removes}` : label}>
      <button type="button" className="key" disabled={last && !removes} onClick={onLess} aria-label={removes ? (last ? `Remove ${removes}` : `One fewer ${removes}`) : 'One fewer'}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d={last && removes ? 'M7 2h6v2h5v3H2V4h5zM4 8h12l-1 10H5z' : 'M3 8h14v4H3z'} /></svg>
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" className="key" disabled={max !== undefined && value >= max} onClick={onMore} aria-label={removes ? `One more ${removes}` : 'One more'}><Plus /></button>
    </div>
  );
}
