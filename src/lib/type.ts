// Lines set to the full width of their column, as a printer sets a poster. The face's own widths are
// written down here (thousandths of an em, capitals only), so a line has its right size in the first
// paint and never jumps when the font arrives.
const W: Record<string, number> = {
  A: 808, B: 753, C: 772, D: 756, E: 659, F: 653, G: 774, H: 778, I: 364, J: 530, K: 776, L: 663, M: 945, N: 765, O: 774, P: 740, Q: 808, R: 753, S: 729, T: 752, U: 742, V: 774, W: 1030, X: 799, Y: 756, Z: 707,
  ' ': 261, '&': 810, '-': 396, '’': 279, "'": 270, '.': 297, ',': 288, '!': 351, '?': 666, '/': 396, '+': 630, '(': 360, ')': 360, 'Œ': 981,
};
const letter = (c: string) => W[c] ?? W[c.normalize('NFD')[0]!] ?? (/\d/.test(c) ? 720 : 780);

/** How wide a line is, in ems of the poster face. */
export const ems = (line: string) => Math.max(0.5, [...line.toUpperCase()].reduce((n, c) => n + letter(c), 0) / 1000);

export type Line = { text: string; em: number; /** "and", "on": a printer's catchword, small between two lines. */ small?: true };
const CATCH = /\s+(and|&|on|with|in|or|of)\s+/i;

/** Two lines out of one, broken at the space that leaves them most alike. */
export function halve(text: string): string[] {
  const w = text.split(' ');
  if (w.length < 2) return [text];
  let best = 1, off = Infinity;
  for (let i = 1; i < w.length; i++) {
    const d = Math.abs(ems(w.slice(0, i).join(' ')) - ems(w.slice(i).join(' ')));
    if (d < off) { off = d; best = i; }
  }
  return [w.slice(0, best).join(' '), w.slice(best).join(' ')];
}
/** A name as a stack of lines, none wider than `per` ems when a break can help. */
export function stack(name: string, per: number): Line[] {
  const text = name.trim().replace(/\s+/g, ' ');
  const line = (t: string): Line => ({ text: t, em: ems(t) });
  if (ems(text) <= per) return [line(text)];
  const parts = text.split(CATCH);
  return parts.flatMap((p, i) => (i % 2 ? [{ text: p, em: 1, small: true as const }] : ems(p) > per ? halve(p).flatMap((h) => (ems(h) > per ? halve(h) : [h])).map(line) : [line(p)]));
}
