import { CLIENTS } from '../../data/mock';
import type { Dict } from '../../i18n';
import { WindowFrame } from './WindowFrame';
import { Avatar } from './parts';

export function ClientsMock({ t }: { t: Dict }) {
  const m = t.mock.clients;
  return (
    <WindowFrame title={m.title}>
      <div data-mock="clients" className="mk">
        <div className="mk__head">
          <p className="mk__headline mk__headline--sm">{m.registered}</p>
          <span className="add" aria-hidden="true">
            {m.add}
          </span>
        </div>
        <div className="cols" aria-hidden="true">
          <span className="cols__client">{m.colClient}</span>
          <span className="cols__last">{m.colLast}</span>
          <span className="cols__total">{m.colTotal}</span>
        </div>
        <ul className="mk__list">
          {CLIENTS.map((c) => (
            <li key={c.initials} className="row row--client" data-mock-row>
              <Avatar initials={c.initials} />
              <span className="row__main">
                <span className="row__name">{c.name}</span>
                <span className="row__meta row__phone">{c.phone}</span>
              </span>
              <span className="row__last">{m.when[c.last]}</span>
              <span className="row__total">{`$${c.total}`}</span>
            </li>
          ))}
        </ul>
      </div>
    </WindowFrame>
  );
}
