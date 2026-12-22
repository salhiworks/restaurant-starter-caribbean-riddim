// The frame of every page: the poster's top line, printed in one black strip, then the page, the item
// window, the order, the menu as a list, and the small print.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { MODE_NOTICES, type MenuItem } from '@profitstudio/restaurant-engine';
import { createItemSelection } from '@profitstudio/restaurant-engine/storefront';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { useContent } from '../lib/content';
import { demo, isSimulated } from '../lib/engine';
import { phone, price } from '../lib/format';
import { isBundledPicture, itemImage } from '../lib/images';
import { postersFrom, type Ink } from '../lib/posters';
import { Link, navigate, usePath } from '../lib/router';
import { cart, forgetMyOrders, menu } from '../lib/store';
import { CartPanel } from './Cart';
import { CloseButton } from './icons';
import { ItemSheet } from './ItemSheet';
import { Lines } from './Print';
import { ems, stack } from '../lib/type';
import { UiContext, WallLink, type Ui } from './ui';

/**
 * Demo and preview only: what this website is, in the engine's words, at the foot of every page.
 * Nothing sits over the website itself (docs/DEMO-PRESENTATION.md): the checkout says it again
 * above "Place order". Callers branch on the build-time constant, so production never contains it.
 */
function DemoNotice() {
  const n = MODE_NOTICES[__RESTAURANT_MODE__ === 'demo' ? 'demo' : 'preview'];
  return <p className="foot-demo"><strong>{n.title}.</strong> {n.body}</p>;
}

const PAGES = [{ to: '/the-drum', label: 'The drum' }, { to: '/visit', label: 'Visit' }, { to: '/track', label: 'Track an order' }];
/** Pages where the order is already the whole page: no "Order" in the strip. */
const ORDER_PAGES = ['/cart', '/checkout', '/order-placed'];

export function Layout({ children }: { children: ReactNode }) {
  const { itemCount, lines } = useReadable(cart);
  const { menu: m, ordering } = useReadable(menu);
  const path = usePath().replace(/\/+$/, '') || '/';
  const c = useContent();
  const posters = useMemo(() => postersFrom(m, c.list('posters.list')), [c, m]);
  const usesBundled = useMemo(() => !isSimulated && (
    ['hero.image', 'story.image', 'visit.image'].some((id) => isBundledPicture(c.image(id)?.path))
    || (m?.categories ?? []).some((cat) => cat.items.some((i) => isBundledPicture(itemImage(i))))
  ), [c, m]);
  const name = c.text('brand.name');
  // A display estimate from the engine's own line estimates; checkout shows the engine's quote.
  const estimate = useMemo(() => lines.reduce((n, l) => n + l.display.unitEstimate * l.quantity, 0), [lines]);
  const currency = m?.currency; // the engine's, once the menu has loaded

  const [orderOpen, setOrderOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [open, setOpen] = useState<{ item: MenuItem; ink: Ink } | null>(null);
  const [toast, setToast] = useState<{ id: number; name?: string; text?: string } | null>(null);
  const timer = useRef(0);
  const say = useCallback((t: { name?: string; text?: string }) => {
    window.clearTimeout(timer.current);
    setToast({ id: Date.now(), ...t });
    timer.current = window.setTimeout(() => setToast(null), 4500);
  }, []);
  const openOrder = useCallback(() => {
    setToast(null);
    if (location.pathname === '/checkout') { navigate('/cart'); return; } // checkout re-quotes when it opens again
    setOrderOpen(true);
  }, []);
  const openItem = useCallback((item: MenuItem, ink: Ink) => setOpen({ item, ink }), []);
  const openMenu = useCallback(() => setMenuOpen(true), []);
  const quickAdd = useCallback((item: MenuItem, ink: Ink) => {
    const line = createItemSelection(item).confirm();
    if (!line) { openItem(item, ink); return false; }
    cart.add(line);
    say({ name: line.display.variantName ? `${item.name}, ${line.display.variantName}` : item.name });
    return true;
  }, [openItem, say]);
  const ui = useMemo<Ui>(() => ({ posters, openItem, openOrder, openMenu, quickAdd }), [posters, openItem, openOrder, openMenu, quickAdd]);
  useEffect(() => { setOrderOpen(false); setMenuOpen(false); setOpen(null); }, [path]);

  // Demo and preview: the demo back to its fixture, in this browser only. Production folds it away.
  const resetDemo = __RESTAURANT_MODE__ !== 'production' ? () => {
    if (!demo || !confirm('Reset the demo? Orders and changes made in this browser are removed.')) return;
    demo.reset(); cart.clear(); forgetMyOrders(); void menu.load();
    navigate('/');
    document.getElementById('main')?.focus({ preventScroll: true });
    say({ text: 'The demo is reset.' });
  } : undefined;

  const ordersHere = ORDER_PAGES.includes(path);
  const items = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`;
  const a = ordering?.business.address;
  const links = c.list('footer.links').map((x) => x.link as { href: string; label?: string } | null).filter((l): l is { href: string; label?: string } => !!l);

  return (
    <UiContext.Provider value={ui}>
      <div className="site" data-path={path === '/' ? 'home' : 'page'} data-order={ordersHere ? 'page' : undefined}>
        <a className="skip" href="#main">Skip to content</a>
        <header className="top">
          <nav aria-label="Main">
            <button type="button" className="tab tab-menu" onClick={openMenu} aria-haspopup="dialog">Menu</button>
            <Link to="/the-drum" className="tab tab-page" aria-current={path === '/the-drum' ? 'page' : undefined}>The drum</Link>
            <Link to="/" className="brand" style={{ ['--em' as string]: ems(name) }} aria-label={`${name}, home`} aria-current={path === '/' ? 'page' : undefined}>{name}</Link>
            <Link to="/visit" className="tab tab-page" aria-current={path === '/visit' ? 'page' : undefined}>Visit</Link>
            <Link to="/track" className="tab tab-page" aria-current={path === '/track' ? 'page' : undefined}>Track</Link>
          </nav>
          {ordersHere ? <span className="tab tab-here" aria-hidden="true" /> : (
            <button type="button" className={`tab tab-order${itemCount ? ' has-items' : ''}`} onClick={openOrder} aria-haspopup="dialog">
              <span>Order</span>
              {itemCount > 0 && <>{' '}<span className="tab-count" key={itemCount} aria-hidden="true">{itemCount}</span><span className="sr-only">{items}</span>{' '}{currency && <span className="fig">{price(estimate, currency)}</span>}</>}
            </button>
          )}
        </header>

        <main id="main" tabIndex={-1}>{children}</main>

        <footer className="foot">
          <p className="foot-name" aria-hidden="true"><Lines lines={stack(name, 99)} /></p>
          <div className="foot-cols">
            <div>
              {a && <address>{name}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />{[a.locality, a.region].filter(Boolean).join(', ')} {a.postcode}</address>}
              {ordering?.business.phone && <a href={`tel:${ordering.business.phone}`}>{phone(ordering.business.phone)}</a>}
            </div>
            <nav aria-label="Pages"><WallLink>Menu</WallLink>{PAGES.map((n) => <Link key={n.to} to={n.to} aria-current={path === n.to ? 'page' : undefined}>{n.label}</Link>)}</nav>
            <div>
              {links.map((l, i) => <a key={i} href={l.href} rel="noopener">{l.label || l.href.replace(/^(mailto|tel):/, '')}</a>)}
              <Link to="/admin">{__RESTAURANT_MODE__ === 'demo' ? 'Demo dashboard' : 'Restaurant dashboard'}</Link>
              {__RESTAURANT_MODE__ !== 'production' && <button type="button" onClick={resetDemo}>{MODE_NOTICES.demo.reset}</button>}
            </div>
            <div className="foot-notes">
              {c.text('footer.note') && <p>{c.text('footer.note')}</p>}
              {__RESTAURANT_MODE__ !== 'production' && <DemoNotice />}
              {/* The bundled pictures are AI illustrations: the demo and preview always say so; a live site
                  only while it still shows one of them. */}
              {isSimulated
                ? <p>The food and street pictures are AI illustrations made for this demo.</p>
                : usesBundled && <p>Illustrative food pictures made with AI.</p>}
            </div>
          </div>
        </footer>

        <Window open={menuOpen} onClose={() => setMenuOpen(false)} className="menu-window" labelledby="menu-window-h">
          {(close) => (
            <div className="window-in">
              <header className="window-head"><h2 id="menu-window-h">Menu</h2><CloseButton onClick={close} /></header>
              <div className="window-scroll">
                <ul className="tracks">
                  {posters.map((p) => (
                    <li key={p.id} data-ink={p.ink}><WallLink id={p.id} onClick={close}><span className="side">{p.side}</span><span className="tracks-name">{p.name}</span><span className="tracks-line">{p.line}</span></WallLink></li>
                  ))}
                </ul>
                <nav aria-label="Other pages" className="tracks-pages">{PAGES.map((n) => <Link key={n.to} to={n.to} onClick={close}>{n.label}</Link>)}</nav>
              </div>
            </div>
          )}
        </Window>
        <Window open={orderOpen} onClose={() => setOrderOpen(false)} className="order-window" labelledby="cart-title">{(close) => <CartPanel onClose={close} />}</Window>
        {open && m && <ItemSheet item={open.item} ink={open.ink} menu={m} onClose={(added) => { setOpen(null); if (added) say({ name: added }); }} />}

        <div className="toast-at" role="status" aria-live="polite">
          {toast && (
            <div className="toast" key={toast.id}>
              {toast.name
                ? <><p><strong>{toast.name}</strong> is in your order.</p><button type="button" onClick={openOrder}>See order</button></>
                : <p>{toast.text}</p>}
            </div>
          )}
        </div>
      </div>
    </UiContext.Provider>
  );
}

function Window({ open, onClose, className, labelledby, children }: { open: boolean; onClose(): void; className: string; labelledby: string; children(close: () => void): ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className={`window ${className}`} aria-labelledby={labelledby} onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }}>
      {open && children(() => ref.current?.close())}
    </dialog>
  );
}
