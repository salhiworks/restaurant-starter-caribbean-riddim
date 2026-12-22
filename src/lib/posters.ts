// Which poster a category hangs on: its ink, its layout and its words come from the website content,
// its dishes from the engine. A category nobody listed gets a plain poster in the next ink.
import type { Menu, MenuItem } from '@profitstudio/restaurant-engine';

export const INKS = ['yellow-pink-blue', 'coral-mango', 'blue-lilac', 'pink-coral', 'lime-aqua', 'blue-pink', 'mango-pink', 'black'] as const;
export type Ink = (typeof INKS)[number];
export type Look = 'bill' | 'stack' | 'across' | 'glasses' | 'list';
export type Width = 'full' | 'wide' | 'narrow' | 'third' | 'quarter';
export type Poster = { id: string; name: string; side: string; line: string; ink: Ink; look: Look; width: Width; head: MenuItem | null; items: MenuItem[] };

export const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
export const isInk = (v: unknown): v is Ink => INKS.includes(v as Ink);
const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'part';
const NEXT: Ink[] = ['coral-mango', 'blue-lilac', 'pink-coral', 'lime-aqua', 'blue-pink', 'mango-pink'];

export function postersFrom(menu: Menu | null | undefined, list: Record<string, unknown>[]): Poster[] {
  return (menu?.categories ?? []).filter((c) => c.items.length > 0).map((c, n) => {
    const p = list.find((x) => sameName(String(x.name ?? ''), c.name));
    const look = (p?.look ?? 'list') as Look;
    const head = look === 'bill' || look === 'stack' ? c.items.find((i) => sameName(i.name, String(p?.headliner ?? ''))) ?? c.items[0]! : null;
    return {
      id: slug(c.name), name: c.name, side: String(p?.side ?? ''), line: String(p?.line || c.description || ''),
      ink: isInk(p?.ink) ? p.ink : NEXT[n % NEXT.length]!, look, width: (p?.width ?? 'full') as Width,
      head, items: c.items.filter((i) => i !== head),
    };
  });
}
export function findItem(posters: Poster[], is: (i: MenuItem) => boolean): { item: MenuItem; ink: Ink } | null {
  for (const p of posters) for (const item of p.head ? [p.head, ...p.items] : p.items) if (is(item)) return { item, ink: p.ink };
  return null;
}
