// One dish on a poster: its name set to the width of its place, the dish standing in front, the
// facts in small print, and a key that puts it straight into the order.
import type { MenuItem } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { price } from '../lib/format';
import type { Ink } from '../lib/posters';
import { menu } from '../lib/store';
import { Plus } from './icons';
import { Dish, Stack } from './Print';
import { useUi } from './ui';

/** Every size with its price, or the one price; a size that is gone says so. */
export function Prices({ item, currency }: { item: MenuItem; currency: string }) {
  if (!item.variants.length) return <strong className="fig">{item.price === null ? '' : price(item.price, currency)}</strong>;
  return <>{item.variants.map((v) => <span key={v.id} className={v.available ? 'size' : 'size is-gone'}>{v.name} <strong className="fig">{v.available ? price(v.price, currency) : 'sold out'}</strong></span>)}</>;
}

export function Act({ item, ink, size, per, sizes }: { item: MenuItem; ink: Ink; size: 'head' | 'mid' | 'line'; per: number; sizes: string }) {
  const { openItem, quickAdd } = useUi();
  const { menu: m } = useReadable(menu);
  const words = size === 'line' ? <span className="act-word">{item.name}</span> : <Stack per={per}>{item.name}</Stack>;
  return (
    <article className={`act act-${size}${item.available ? '' : ' is-out'}`}>
      <Dish item={item} sizes={sizes} className="act-dish" />
      <h3 className="act-name plate">
        {item.available ? <button type="button" className="act-open" onClick={() => openItem(item, ink)}>{words}</button> : words}
      </h3>
      <div className="act-facts fine-print">
        {item.description && <p className="act-desc">{item.description}</p>}
        <p className="act-price">{item.available ? m && <Prices item={item} currency={m.currency} /> : <strong className="out">Sold out today</strong>}</p>
        {item.available && <button type="button" className="key act-add" aria-label={item.variants.length ? `Choose a size of ${item.name}` : `Add ${item.name} to your order`} onClick={() => quickAdd(item, ink)}><Plus /></button>}
      </div>
    </article>
  );
}
