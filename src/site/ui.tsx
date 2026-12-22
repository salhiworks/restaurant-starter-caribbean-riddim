// What every page can ask of the layout: the item window, the order, the menu, and the way to add.
import { createContext, useContext, type MouseEvent, type ReactNode } from 'react';
import type { MenuItem } from '@profitstudio/restaurant-engine';
import type { Ink, Poster } from '../lib/posters';
import { navigate } from '../lib/router';

export type Ui = {
  posters: Poster[];
  openItem(item: MenuItem, ink: Ink): void;
  openOrder(): void;
  openMenu(): void;
  /** Straight into the order, as the engine's defaults have it; the item window when it needs an answer first. */
  quickAdd(item: MenuItem, ink: Ink): boolean;
};
export const UiContext = createContext<Ui | null>(null);
export function useUi(): Ui {
  const ui = useContext(UiContext);
  if (!ui) throw new Error('useUi outside <Layout>');
  return ui;
}

export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Scrolls to a section and moves keyboard focus to its heading (without a second jump). */
export function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });
  document.getElementById(`${id}-h`)?.focus({ preventScroll: true });
  return true;
}
/** To a poster on the wall: a scroll on the home page, a page change (then a scroll) anywhere else. */
export function goToPoster(id: string) {
  if (location.pathname === '/' && goTo(id)) return;
  navigate(`/#${id}`);
}

export function WallLink({ id = 'menu', className, children, onClick }: { id?: string; className?: string; children: ReactNode; onClick?(): void }) {
  return (
    <a href={`/#${id}`} className={className} onClick={(e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // a new tab stays the browser's
      e.preventDefault();
      onClick?.();
      goToPoster(id);
    }}>{children}</a>
  );
}
