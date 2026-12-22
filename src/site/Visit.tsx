// Where and when. The address, phone, status, weekly hours and delivery areas are the engine's
// (restaurant settings); only the words around them are content.
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { useContent } from '../lib/content';
import { phone, price } from '../lib/format';
import { menu } from '../lib/store';
import { stack } from '../lib/type';
import { WeekHours } from './hours';
import { Lines, Pic, Sheet } from './Print';
import { StatusLine } from './StatusLine';
import { WallLink } from './ui';

export function Visit() {
  const c = useContent();
  const { ordering: s } = useReadable(menu);
  const a = s?.business.address;
  const zones = s?.methods.delivery.enabled ? s.methods.delivery.zones ?? [] : [];
  const place = c.image('visit.image');
  const title = c.text('visit.title');
  return (
    <div className="visit">
      <Sheet ink="blue-pink" className="visit-poster">
        <h1 className="plate"><span className="sr-only">{title}</span><Lines lines={stack(title, 7)} /></h1>
        {a && <address className="visit-address">{a.line1}{a.line2 && `, ${a.line2}`}, {[a.locality, a.region].filter(Boolean).join(', ')} {a.postcode}</address>}
        <h2 className="sr-only">Opening hours</h2>
        <WeekHours />
        {s && <StatusLine status={s} />}
      </Sheet>
      {place && <Pic path={place.path} w={place.w} alt={place.alt} eager high sizes="(max-width: 900px) 100vw, 56vw" className="visit-pic" />}
      <section className="visit-words" aria-labelledby="v-here">
        <h2 id="v-here" className="line-title">When you get here</h2>
        {c.text('visit.body').split(/\n{2,}/).map((p, i) => <p key={i} className="big">{p}</p>)}
        {c.text('visit.parking') && <p>{c.text('visit.parking')}</p>}
        <p className="row-keys"><WallLink className="slab">Order for pickup</WallLink>{s?.business.phone && <a href={`tel:${s.business.phone}`} className="text-key">{phone(s.business.phone)}</a>}</p>
      </section>
      {s && (
        <Sheet ink="black" className="visit-areas" aria-labelledby="v-areas">
          <h2 id="v-areas" className="line-title">We deliver to</h2>
          {zones.length === 0 ? <p className="big">We are not delivering right now. Pickup is on whenever we are open.</p> : (
            <>
              <ul className="areas">{zones.map((z) => <li key={z.id}><strong>{z.name}</strong><span>{z.fee ? price(z.fee, s.currency) : 'Free'}{z.minimum ? <>, orders from {price(z.minimum, s.currency)}</> : null}</span></li>)}</ul>
              <p>About {s.methods.delivery.prepMinutes} minutes from the drum to your door.</p>
            </>
          )}
        </Sheet>
      )}
    </div>
  );
}
