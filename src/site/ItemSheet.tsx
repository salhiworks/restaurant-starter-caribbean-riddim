// One dish: on the left its poster, on the right the mixing desk where you set it up. The engine's
// selection controller checks every rule; this only shows them.
import { useEffect, useRef, useState } from 'react';
import type { Menu as MenuData, MenuItem } from '@profitstudio/restaurant-engine';
import { useItemSelection } from '@profitstudio/restaurant-engine/react';
import { useContent } from '../lib/content';
import { money, price } from '../lib/format';
import { sameName, type Ink } from '../lib/posters';
import { cart } from '../lib/store';
import { Fader } from './Fader';
import { CloseButton, Stepper } from './icons';
import { Dish, Sheet, Stack } from './Print';
import { calm } from './ui';

export function ItemSheet({ item, ink, menu: m, onClose }: { item: MenuItem; ink: Ink; menu: MenuData; onClose(added: string | null): void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const sel = useItemSelection(item);
  const c = useContent();
  const faders = c.list('faders.list').map((x) => String(x.name ?? ''));
  const [tries, setTries] = useState(0);
  const added = useRef(false);
  useEffect(() => { ref.current?.showModal(); }, []);
  // The smallest size stands ready, so the price is there from the start; the engine still decides what is valid.
  const { selection, variantId } = sel;
  useEffect(() => { const first = item.variants.find((v) => v.available); if (!variantId && first) selection.chooseVariant(first.id); }, [item, selection, variantId]);
  // After a refused "Add", the first problem comes into view and takes focus.
  useEffect(() => {
    if (!tries) return;
    const el = ref.current?.querySelector<HTMLElement>('.problem');
    el?.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
    el?.focus({ preventScroll: true });
  }, [tries]);
  const add = () => {
    const line = sel.selection.confirm();
    if (!line) { setTries((n) => n + 1); return; }
    cart.add(line);
    added.current = true;
    ref.current?.close();
  };
  // The engine refuses a sized item without a size; say so beside the sizes.
  const sizeMissing = tries > 0 && item.variants.length > 0 && !sel.variantId && !!sel.problem;
  const total = sel.unitEstimate !== null ? sel.unitEstimate * sel.quantity : null;
  return (
    <dialog ref={ref} className="window item-window" aria-labelledby="item-h"
      onClose={() => onClose(added.current ? item.name : null)}
      onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }}>
      <form method="dialog" className="window-in" onSubmit={(e) => { e.preventDefault(); add(); }} noValidate>
        <div className="item-bar sheet-band"><p>Set it up</p><CloseButton onClick={() => ref.current?.close()} /></div>
        <div className="window-scroll panel-scroll item-cols">
          <Sheet ink={ink} as="div" className="item-poster">
            <h2 id="item-h" className="plate"><Stack per={5.6}>{item.name}</Stack></h2>
            <Dish item={item} sizes="(max-width: 800px) 90vw, 44vw" className="item-dish" eager />
            <div className="item-facts">
              {item.description && <p className="big">{item.description}</p>}
              <p>
                {item.dietaryTags.length > 0 && <span>{item.dietaryTags.map((t) => t.label).join(', ')}. </span>}
                {item.allergenInfo === 'provided'
                  ? (item.allergens.length > 0
                    ? <span><strong>Allergens:</strong> {item.allergens.map((a) => `${a.label}${a.level === 'may_contain' ? ' (may contain)' : ''}`).join(', ')}.</span>
                    : <span>No listed allergens.</span>)
                  : <span>Allergen information not provided. Ask us before you order.</span>}
              </p>
            </div>
          </Sheet>
          <div className="desk">
            {item.variants.length > 0 && (
              <fieldset aria-invalid={sizeMissing ? true : undefined} aria-describedby={sizeMissing ? 'size-problem' : undefined}>
                <legend><span className="opt-name">Size</span> <span className="opt-rule">Choose 1</span></legend>
                <div className="chips">
                  {item.variants.map((v) => (
                    <label key={v.id} className="chip">
                      <input type="radio" name="variant" checked={sel.variantId === v.id} disabled={!v.available} onChange={() => sel.selection.chooseVariant(v.id)} />
                      <span>{v.name}</span> <span className="fig">{v.available ? price(v.price, m.currency) : 'sold out'}</span>
                    </label>
                  ))}
                </div>
                {sizeMissing && <p id="size-problem" className="problem" role="alert" tabIndex={-1}>{sel.problem}</p>}
              </fieldset>
            )}

            {sel.groups.map((g) => {
              const extra = (delta: number) => (delta ? `+${price(delta, m.currency)}` : null);
              const isFader = g.control === 'radio' && g.group.options.length > 2 && faders.some((f) => sameName(f, g.group.name));
              return (
                <fieldset key={g.group.id} className={isFader ? 'has-fader' : undefined} aria-describedby={g.problem ? g.ids.problem : undefined} aria-invalid={g.problem ? true : undefined}>
                  <legend id={g.ids.legend}><span className="opt-name">{g.group.name}</span> <span id={g.ids.rule} className="opt-rule">{g.rule}</span></legend>
                  {isFader
                    ? <Fader name={`g-${g.group.id}`} value={g.selected[0] ?? null} onPick={(id) => sel.selection.toggleOption(g.group.id, id)}
                        stops={g.group.options.map((o) => ({ id: o.id, name: o.name, available: o.available, note: extra(o.priceDelta) }))} />
                    : (
                      <div className="chips">
                        {g.group.options.map((o) => (
                          <label key={o.id} className="chip">
                            <input type={g.control} name={`g-${g.group.id}`} checked={g.selected.includes(o.id)} disabled={!o.available} onChange={() => sel.selection.toggleOption(g.group.id, o.id)} />
                            <span>{o.name}</span>{!o.available ? <> <span className="fig">sold out</span></> : o.priceDelta ? <> <span className="fig">{extra(o.priceDelta)}</span></> : null}
                          </label>
                        ))}
                      </div>
                    )}
                  {g.problem && <p id={g.ids.problem} className="problem" tabIndex={-1}>{g.problem}</p>}
                </fieldset>
              );
            })}

            {item.allowInstructions && (
              <div className="field">
                <label htmlFor="item-note">Note for the kitchen <span className="opt-rule">optional</span></label>
                <textarea id="item-note" maxLength={200} rows={2} value={sel.instructions} onChange={(e) => sel.selection.setInstructions(e.target.value)} />
              </div>
            )}
          </div>
        </div>
        {tries > 0 && sel.problem && !sizeMissing && !sel.groups.some((g) => g.problem) && <p className="problem item-problem" role="alert" tabIndex={-1}>{sel.problem}</p>}
        <div className="window-foot">
          <Stepper value={sel.quantity} label="Quantity" max={item.maxQuantity} onLess={() => sel.selection.setQuantity(sel.quantity - 1)} onMore={() => sel.selection.setQuantity(sel.quantity + 1)} />
          <button type="submit" className="slab is-wide"><span>Add to order</span>{total !== null && <span className="fig">{money(total, m.currency)}</span>}</button>
        </div>
      </form>
    </dialog>
  );
}
