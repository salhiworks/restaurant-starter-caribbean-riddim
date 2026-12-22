// The opening hours as the restaurant's dashboard has them (Settings → Hours): never typed into the
// website, so the posters and the ordering rules always agree.
import { closureOn, isoWeekday, weekSchedule, type DayWindow } from '@profitstudio/restaurant-engine';
import { useHours } from '@profitstudio/restaurant-engine/react';
import { site } from '../content/site';
import { client, demo } from '../lib/engine';

const subscribe = demo ? (listener: () => void) => demo!.subscribe(listener) : undefined;
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function clock(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  // No minutes on the hour, as on a poster; a no-break space keeps the rest on one line.
  return new Date(Date.UTC(2026, 0, 5, h, m)).toLocaleTimeString(site.locale, { hour: 'numeric', ...(m ? { minute: '2-digit' } : {}), timeZone: 'UTC' })
    .replace(/[ \u202f](?=[AaPp]\.?[Mm]\.?$)/, '\u00a0');
}
/** Closing at midnight is still "tonight"; any later closing time is on the next day. */
const atMidnight = (hhmm: string) => hhmm.split(':').every((n) => Number(n) === 0);
const range = (w: DayWindow) => (w.allDay ? 'Open 24 hours' : `${clock(w.opens)} to ${clock(w.closes)}${w.overnight && !atMidnight(w.closes) ? ' (next day)' : ''}`);
const said = (windows: DayWindow[]) => (windows.length ? windows.map(range).join(', ') : 'Closed');
const date = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString(site.locale, { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });

function useWeek() {
  const h = useHours(client, { subscribe });
  if (h.status !== 'ready') return null; // no hours rather than wrong ones
  const { hours } = h;
  const today = isoWeekday(hours.today);
  return { days: weekSchedule(hours.opening), today, closedToday: closureOn(hours, hours.today), closures: hours.closures };
}

/** The week in as few lines as it takes: days in a row with the same hours share one. */
export function ShortHours() {
  const w = useWeek();
  if (!w) return null;
  const runs: { from: number; to: number; text: string }[] = [];
  for (const d of w.days) {
    const text = said(d.windows);
    const last = runs[runs.length - 1];
    if (last && last.text === text) last.to = d.weekday; else runs.push({ from: d.weekday, to: d.weekday, text });
  }
  const day = (n: number) => DAYS[n - 1]!.slice(0, 3);
  return (
    <dl className="short-hours">
      {runs.map((r) => (
        <div key={r.from} data-now={w.today >= r.from && w.today <= r.to ? '' : undefined}>
          <dt>{r.from === r.to ? day(r.from) : `${day(r.from)} to ${day(r.to)}`}</dt>
          <dd>{w.closedToday && w.today >= r.from && w.today <= r.to && r.from === r.to ? 'Closed today' : r.text}</dd>
        </div>
      ))}
    </dl>
  );
}

export function WeekHours() {
  const w = useWeek();
  if (!w) return null;
  return (
    <div className="week">
      <table aria-label="Opening hours">
        <tbody>
          {w.days.map((d) => (
            <tr key={d.weekday} aria-current={d.weekday === w.today ? 'date' : undefined}>
              <th scope="row">{DAYS[d.weekday - 1]}{d.weekday === w.today && <span className="tag">Today</span>}</th>
              <td>{d.weekday === w.today && w.closedToday ? 'Closed today' : said(d.windows)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {w.closures.length > 0 && (
        <p>Closed {w.closures.map((c) => (c.startsOn === c.endsOn ? date(c.startsOn) : `${date(c.startsOn)} to ${date(c.endsOn)}`)).join('; ')}.</p>
      )}
    </div>
  );
}
