// The front of the house: the first poster, then the wall. Every category is a poster of its own,
// pasted edge to edge with the next.
import { useEffect, type CSSProperties } from 'react';
import type { MenuItem } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { useContent } from '../lib/content';
import { phone } from '../lib/format';
import { isBundledPicture, itemImage } from '../lib/images';
import { findItem, isInk, sameName, type Poster } from '../lib/posters';
import { menu } from '../lib/store';
import { stack } from '../lib/type';
import { Act, Prices } from './Act';
import { ShortHours } from './hours';
import { Arrow } from './icons';
import { Lines, Sheet, Stack, Standing } from './Print';
import { statusWords } from './StatusLine';
import { goTo, useUi, WallLink } from './ui';

export function Home() {
  const c = useContent();
  const { menu: m, status } = useReadable(menu);
  const { posters } = useUi();
  // /#jerk from another page: the poster is there once the menu is.
  const ready = posters.length > 0;
  useEffect(() => { const id = location.hash.slice(1); if (ready && /^[a-z][\w-]*$/.test(id)) requestAnimationFrame(() => goTo(id)); }, [ready]);
  return (
    <>
      <FirstPoster />
      <div id="menu" className="wall">
        <h2 id="menu-h" className="sr-only" tabIndex={-1}>Menu</h2>
        {c.on('notice.show') && c.text('notice.text') && <p className="strip">{c.text('notice.text')}</p>}
        {!m && <p className="strip" role="status">{status === 'error' ? 'The menu did not load. Refresh the page, or call us.' : 'Pasting up the menu…'}</p>}
        {posters.map((p) => <PosterSheet key={p.id} poster={p} />)}
      </div>
    </>
  );
}

function FirstPoster() {
  const c = useContent();
  const { ordering: s, menu: m } = useReadable(menu);
  const { posters, openItem } = useUi();
  const find = (name: string) => findItem(posters, (i) => sameName(i.name, name));
  const name = c.text('brand.name');
  const wanted = c.text('hero.item');
  // A headliner that is no longer on the menu: the first poster's own headliner takes the stage.
  const first = posters[0]?.head ?? posters[0]?.items[0];
  const top = find(wanted) ?? (first ? findItem(posters, (i) => i === first) : null);
  const ink = c.text('hero.ink');
  // The owner's own picture always stands. The starter's stays only until the dish on stage has one of
  // its own, so a new headliner never stands beside somebody else's picture.
  const chosen = c.image('hero.image');
  const own = top && itemImage(top.item);
  const image = own && own !== chosen?.path && isBundledPicture(chosen?.path) ? null : chosen;
  const path = image?.path ?? own;
  const support = c.list('hero.support').map((x) => String(x.name ?? '')).filter(Boolean);
  const bill = support.map(find).filter((x): x is NonNullable<typeof x> => !!x && x.item !== top?.item && x.item.available);
  const words = s ? statusWords(s) : null;
  const a = s?.business.address;
  // The menu has the last word on the headliner; until it has loaded, the owner's own words stand.
  const act = top?.item.name ?? (m ? name : wanted);
  return (
    <Sheet ink={isInk(ink) ? ink : 'yellow-pink-blue'} as="header" className="first">
      <h1 className="first-name">
        <span className="sr-only">{name}, </span>
        <Lines lines={stack(name, 99)} className="only-wide" />
        <Lines lines={stack(name, 5)} className="only-slim" />
        <span className="first-line fine-print">{c.text('hero.line')}</span>
      </h1>
      <div className="first-act">
        <h2 className="plate">
          {top?.item.available
            ? <button type="button" className="first-open" onClick={() => openItem(top.item, top.ink)}><Stack per={5}>{act}</Stack></button>
            : <Stack per={5}>{act}</Stack>}
        </h2>
        {/* The line is there from the start, so nothing moves when the menu arrives. */}
        {(top || !m) && <p className="first-price fine-print">{top && m && (top.item.available ? <Prices item={top.item} currency={m.currency} /> : <strong>Sold out today</strong>)}</p>}
      </div>
      {path && <Standing path={path} w={image?.w} alt={image?.alt ?? act} sizes="(max-width: 700px) 84vw, (max-width: 1100px) 56vw, 42vw" className="first-dish" eager high />}
      {(m ? bill.length : support.length) > 0 && (
        <div className="first-bill">
          <span className="first-with">With</span>
          {/* The names are printed at once; they can be pressed as soon as the menu is there. */}
          <ul>{m
            ? bill.map((b) => <li key={b.item.id}><button type="button" onClick={() => openItem(b.item, b.ink)}>{b.item.name}</button></li>)
            : support.map((n) => <li key={n}><button type="button" disabled>{n}</button></li>)}</ul>
        </div>
      )}
      <div className="first-facts fine-print">
        <ShortHours />
        <div className="first-now">
          {words && <p className={`status is-${words.tone}`}><strong>{words.head}</strong><span>{words.detail}</span></p>}
        </div>
        <div className="first-where">
          {a && <address>{a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />{[a.locality, a.region].filter(Boolean).join(', ')} {a.postcode}</address>}
          {s?.business.phone && <a href={`tel:${s.business.phone}`}>{phone(s.business.phone)}</a>}
        </div>
        <WallLink className="slab first-go"><span>See the menu</span><Arrow /></WallLink>
      </div>
    </Sheet>
  );
}

/** How many ems a name may be wide before it breaks, by the room its place on the poster has. */
const PER: Record<string, number> = { bill: 7.1, stack: 5.2, across: 7.1, glasses: 5.2 };
function PosterSheet({ poster: p }: { poster: Poster }) {
  const n = p.items.length;
  return (
    <Sheet ink={p.ink} id={p.id} className="poster" data-look={p.look} data-width={p.width} aria-labelledby={`${p.id}-h`} style={{ ['--n' as string]: Math.max(1, Math.min(n, 4)) } as CSSProperties}>
      <header className="poster-head fine-print">
        {p.side && <p className="side">{p.side}</p>}
        <h2 id={`${p.id}-h`} tabIndex={-1} className="plate"><Stack per={99}>{p.name}</Stack></h2>
        {p.line && <p className="poster-line">{p.line}</p>}
      </header>
      <div className="poster-body">
      {p.head && <Act item={p.head} ink={p.ink} size="head" per={9} sizes={p.width === 'full' ? '(max-width: 700px) 96vw, 60vw' : '(max-width: 700px) 96vw, 44vw'} />}
      {n > 0 && (
        <div className="acts">
          {p.items.map((item: MenuItem) => <Act key={item.id} item={item} ink={p.ink} size={p.look === 'list' ? 'line' : 'mid'} per={p.look === 'stack' && p.width !== 'full' && p.width !== 'wide' ? 8.6 : PER[p.look] ?? 8} sizes={p.look === 'list' ? '120px' : p.look === 'glasses' ? '(max-width: 700px) 28vw, 12vw' : '(max-width: 700px) 46vw, 30vw'} />)}
        </div>
      )}
      </div>
    </Sheet>
  );
}
