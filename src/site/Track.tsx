// After the order: a record plays through. The needle stands in the band of the step the kitchen is
// at, and the set list beside it says the same in words. The engine decides every status.
import { useEffect, useState } from 'react';
import { readTrackingToken, trackingPath, type OrderStatus, type TrackedOrder } from '@profitstudio/restaurant-engine';
import { useReadable, useTracking } from '@profitstudio/restaurant-engine/react';
import { client, demo, isSimulated } from '../lib/engine';
import { money, phone, timeIn } from '../lib/format';
import { findItem, sameName, type Ink } from '../lib/posters';
import { Link, onNavigate } from '../lib/router';
import { menu, myOrders } from '../lib/store';
import { Sheet } from './Print';
import { Record } from './Record';
import { useUi } from './ui';

const SAY: { [S in OrderStatus]: string } = {
  received: 'Order received', accepted: 'You are on', preparing: 'In the kitchen', ready: 'Ready', out_for_delivery: 'On its way', completed: 'Enjoy it',
  rejected: 'Not accepted', cancelled: 'Cancelled', expired: 'Not accepted', no_show: 'Not picked up',
};
const STATUS: { [S in OrderStatus]: string } = {
  received: 'Waiting for the restaurant to accept', accepted: 'Accepted', preparing: 'Being prepared', ready: 'Ready', out_for_delivery: 'Out for delivery', completed: 'Completed',
  rejected: 'Not accepted', cancelled: 'Cancelled', expired: 'Not accepted in time', no_show: 'Not picked up',
};
const REASON: { [reason: string]: string } = {
  sold_out: 'Something you ordered sold out.', closing: 'We are closing.', too_busy: 'The kitchen is too busy right now.',
  outside_area: 'The address is outside the delivery area.', customer_request: 'Cancelled at your request.', test: 'This was a test order.', other: '',
};
const BAD: OrderStatus[] = ['rejected', 'cancelled', 'expired', 'no_show'];
const STEPS: { [M in 'pickup' | 'delivery']: OrderStatus[] } = {
  pickup: ['received', 'accepted', 'preparing', 'ready', 'completed'],
  delivery: ['received', 'accepted', 'preparing', 'out_for_delivery', 'completed'],
};
/** The step the drawing shows. A delivery has no 'ready' step of its own: until it leaves, the drawing stays where 'preparing' brought it. */
const drawn = (o: TrackedOrder): OrderStatus => (o.method === 'delivery' && o.status === 'ready' ? 'preparing' : o.status);
const stepOf = (o: TrackedOrder) => (BAD.includes(o.status) ? -1 : STEPS[o.method].indexOf(drawn(o)));
/** Someone is working on it: the record turns. */
const WORKING: OrderStatus[] = ['accepted', 'preparing', 'out_for_delivery'];

const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
/** Times read as the restaurant's clock, as they did at checkout; the device's until the restaurant is known. */
function useTz() { const { ordering, menu: m } = useReadable(menu); return ordering?.timeZone ?? m?.timeZone ?? deviceTz; }
function useToken() {
  const [token, set] = useState(() => readTrackingToken(location.hash));
  // The website's own links change the address without a hashchange: listen to both.
  useEffect(() => { const on = () => set(readTrackingToken(location.hash)); const off = onNavigate(on); window.addEventListener('hashchange', on); return () => { off(); window.removeEventListener('hashchange', on); }; }, []);
  return token;
}
/** Follows the order; in a demo, refreshes as soon as the dashboard (this tab or another) changes it. */
function useOrder(token: string | null) {
  const t = useTracking(client, token, { pollMs: isSimulated ? 4000 : 15000 });
  useEffect(() => demo?.subscribe(() => void t.tracker?.refresh()), [t.tracker]);
  return t;
}

export const OrderPlaced = () => <Following placed />;
export const Track = () => <Following />;

function Following({ placed = false }: { placed?: boolean }) {
  const token = useToken();
  const t = useOrder(token);
  const tz = useTz();
  const o = t.order;
  const { posters } = useUi();
  // The page is printed in the ink of the first thing ordered.
  const found: Ink = (o && findItem(posters, (i) => sameName(i.name, o.lines[0]?.name ?? ''))?.ink) || 'coral-mango';
  const ink = found === 'black' ? 'lime-aqua' : found;
  if (!token) return <NoToken />;
  if (!o) {
    return (
      <div className="paper">
        <h1 className="line-title">{placed ? 'Order placed' : 'Your order'}</h1>
        {t.status === 'loading' && <p role="status" className="big">Loading your order…</p>}
        {t.status === 'not_found' && <p role="alert" className="problem">We could not find this order. Check that you opened the whole link from your confirmation.</p>}
      </div>
    );
  }
  const bad = BAD.includes(o.status);
  const open = !bad && o.status !== 'completed';
  return (
    <div className="track">
      <Sheet ink={ink} className="track-deck">
        <h1 className="line-title">{placed && o.status === 'received' ? 'Order placed' : SAY[o.status]}</h1>
        <p className="track-now" role="status" aria-live="polite">
          <strong>{STATUS[o.status]}</strong>{bad && o.reason && REASON[o.reason] ? `. ${REASON[o.reason]}` : '.'}
          {open && <> {!o.asap ? 'Scheduled for' : o.method === 'pickup' ? 'Ready around' : 'With you around'} <span className="fig">{timeIn(o.estimatedReadyAt, tz, !o.asap)}</span>.</>}
          {placed && o.status === 'received' && o.acceptanceDeadline && <> {o.business.name} confirms by <span className="fig">{timeIn(o.acceptanceDeadline, tz)}</span>.</>}
        </p>
        <Record step={stepOf(o)} playing={WORKING.includes(o.status)} ink={ink} side={o.code} title={o.lines[0]?.name ?? ''} />
      </Sheet>
      <div className="track-side">
        <p className="track-code">Order <strong className="fig">{o.code}</strong></p>
        {!bad && <Steps o={o} tz={tz} />}
        {placed && (
          <>
            <p className="fine">Keep this page’s link to follow your order. Anyone with the link can see it.</p>
            <p className="row-keys">
              <Link to={trackingPath(token, '/track')} className="slab">Track this order</Link>
              {__RESTAURANT_MODE__ === 'demo' && <Link to="/admin#/orders" className="text-key">View demo dashboard</Link>}
            </p>
          </>
        )}
        {__RESTAURANT_MODE__ !== 'production' && <p className="demo-says" role="note">Demo order: no restaurant receives this.{placed && ' It lives in this browser only.'}</p>}
        {__RESTAURANT_MODE__ === 'demo' && !placed && open && <p><Link to="/admin#/orders" className="more">Move this order along in the demo dashboard</Link></p>}
        {t.error && <p className="fine" role="status">Could not refresh just now; showing the last update.</p>}
        <Details o={o} />
      </div>
    </div>
  );
}

function Steps({ o, tz }: { o: TrackedOrder; tz: string }) {
  const at = new Map(o.timeline.map((e) => [e.status, e.at]));
  return (
    <ol className="steps">
      {STEPS[o.method].map((s) => (
        <li key={s} className={s === o.status ? 'current' : at.has(s) ? 'done' : undefined} aria-current={s === o.status ? 'step' : undefined}>
          <span>{s === 'received' ? 'Received' : STATUS[s]}</span>{at.get(s) && <span className="fig">{timeIn(at.get(s)!, tz)}</span>}
        </li>
      ))}
    </ol>
  );
}

function Details({ o }: { o: TrackedOrder }) {
  return (
    <section aria-labelledby="od" className="track-details">
      <h2 id="od" className="sub">What you ordered</h2>
      <ul className="bill-lines">
        {o.lines.map((l, i) => <li key={i}><span><strong>{l.quantity} × {l.name}</strong>{(l.variantName || l.options.length > 0) && <small>{[l.variantName, ...l.options.map((x) => x.name)].filter(Boolean).join(', ')}</small>}</span><span className="fig">{money(l.lineTotal, o.currency)}</span></li>)}
      </ul>
      <dl className="totals"><div className="grand"><dt>Total</dt><dd>{money(o.total, o.currency)}</dd></div></dl>
      <p className="fine">{o.method === 'pickup' ? 'Pickup' : `Delivery${o.deliveryArea ? ` to ${o.deliveryArea}` : ''}`}, pay {o.payment.method === 'cash' ? 'cash' : 'by card'} in person.{o.business.phone && <> Questions? Call <a href={`tel:${o.business.phone}`}>{phone(o.business.phone)}</a>.</>}</p>
    </section>
  );
}

function NoToken() {
  const mine = myOrders();
  return (
    <div className="track">
      <Sheet ink="coral-mango" className="track-deck">
        <h1 className="line-title">Track an order</h1>
        <Record step={-1} playing={false} ink="coral-mango" side="Side A" title="No order on yet" />
      </Sheet>
      <div className="track-side">
        <p className="big">Open the link from your order confirmation to follow it here. The needle moves in as we cook; when it reaches the fourth band, your food is ready or on its way.</p>
        {mine.length > 0 && (
          <section aria-labelledby="mine" className="track-details">
            <h2 id="mine" className="sub">Orders from this browser</h2>
            <ul className="mine">{mine.map((o) => <li key={o.code}><Link to={trackingPath(o.token, '/track')} className="more">Order <span className="fig">{o.code}</span></Link></li>)}</ul>
          </section>
        )}
      </div>
    </div>
  );
}
