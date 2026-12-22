// The print shop: a sheet of paper with a rainbow roll on it, a stack of lines set to its full
// width, and a dish standing in front of it with its solid black shadow.
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import type { MenuItem } from '@profitstudio/restaurant-engine';
import { itemImage, picture } from '../lib/images';
import type { Ink } from '../lib/posters';
import { stack, type Line } from '../lib/type';

type SheetProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & { ink: Ink; as?: 'section' | 'div' | 'aside' | 'header'; children: ReactNode };
/** Paper, then the blend, then what is printed over it, then the grain that goes through both. */
export function Sheet({ ink, as: Tag = 'section', className = '', children, ...rest }: SheetProps) {
  return (
    <Tag className={`sheet ${className}`} data-ink={ink} {...rest}>
      <div className="sheet-ink" aria-hidden="true" />
      <div className="sheet-in">{children}</div>
      <div className="sheet-grain" aria-hidden="true" />
    </Tag>
  );
}

/** A name set as a stack of justified lines. The words themselves are read out once, whole. */
export function Stack({ children, per, className = '' }: { children: string; per: number; className?: string }) {
  return <><span className="sr-only">{children}</span><Lines lines={stack(children, per)} className={className} /></>;
}
export const Lines = ({ lines, className = '' }: { lines: Line[]; className?: string }) => (
  <span className={`set ${className}`} aria-hidden="true">
    {lines.map((l, i) => (l.small
      ? <span key={i} className="set-catch"><span>{l.text}</span></span>
      : <span key={i} className="set-line" style={{ ['--em' as string]: l.em }}>{l.text}</span>))}
  </span>
);

type PicProps = { path: string; w?: number; alt?: string; sizes: string; className?: string; eager?: boolean; high?: boolean };
/** One picture: AVIF first, then WebP, then the plain file. */
export function Pic({ path, w, alt = '', sizes, className, eager, high }: PicProps) {
  const p = picture({ path, w });
  if (!p) return null;
  return (
    <picture className={className}>
      {p.avifSrcSet && <source type="image/avif" srcSet={p.avifSrcSet} sizes={sizes} />}
      <img src={p.src} srcSet={p.srcSet} sizes={sizes} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding={high ? 'sync' : 'async'} fetchPriority={high ? 'high' : undefined} draggable={false} />
    </picture>
  );
}
/** A cut-out stands in front of the sheet over its own black silhouette; a photograph is a pasted print. */
export function Standing({ path, w, alt = '', sizes, className = '', eager, high, style }: PicProps & { style?: CSSProperties }) {
  const cut = /\.(png|webp)$/i.test(path);
  return (
    <span className={`standing ${cut ? 'is-cut' : 'is-print'} ${className}`} style={style}>
      {cut && <Pic path={path} w={w} sizes={sizes} className="standing-shade" eager={eager} />}
      <Pic path={path} w={w} alt={alt} sizes={sizes} className="standing-pic" eager={eager} high={high} />
    </span>
  );
}
export function Dish({ item, sizes, className, eager }: { item: MenuItem; sizes: string; className?: string; eager?: boolean }) {
  const path = itemImage(item);
  return path ? <Standing path={path} sizes={sizes} className={className} eager={eager} /> : null;
}
