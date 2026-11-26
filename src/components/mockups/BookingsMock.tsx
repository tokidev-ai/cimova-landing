import { BOOKINGS } from '../../data/mock';
import type { Dict } from '../../i18n';
import { WindowFrame } from './WindowFrame';
import { Avatar, StatusPill, initialsOf, serviceTone } from './parts';

export function BookingsMock({ t }: { t: Dict }) {
  const m = t.mock.bookings;
  return (
    <WindowFrame title={m.title}>
      <div data-mock="bookings" className="mk">
        <div className="mk__head">
          <div className="mk__heading">
            <p className="mk__headline">{`${m.today} · ${m.date}`}</p>
            <p className="mk__sub">{m.summary}</p>
          </div>
          <div className="seg" aria-hidden="true">
            <span className="seg__item seg__item--on">{m.day}</span>
            <span className="seg__item">{m.week}</span>
          </div>
        </div>
        <ul className="mk__list">
          {BOOKINGS.map((b) => (
            <li key={b.time} className="row row--booking" data-mock-row data-tone={serviceTone(b.service)}>
              <span className="row__time">{b.time}</span>
              <span className="row__tone" aria-hidden="true" />
              <span className="row__main">
                <span className="row__name">{b.client}</span>
                <span className="row__meta">{b.service}</span>
              </span>
              <span className="row__staff">
                <Avatar initials={initialsOf(b.staff)} className="avatar--xs" />
                {b.staff}
              </span>
              <StatusPill status={b.status}>{b.status === 'confirmed' ? m.confirmed : m.pending}</StatusPill>
            </li>
          ))}
        </ul>
      </div>
    </WindowFrame>
  );
}
