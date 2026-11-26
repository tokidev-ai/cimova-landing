import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons';
import { OVERVIEW, PAYMENTS, SERVICE_TOTALS } from '../../data/mock';
import type { Dict } from '../../i18n';
import { CountUp } from '../ui/CountUp';
import { Icon } from '../ui/Icon';
import { WindowFrame } from './WindowFrame';
import { Avatar, barWidth, initialsOf, serviceTone } from './parts';

const RECENT = PAYMENTS.slice(0, 2);

export function OverviewMock({ t }: { t: Dict }) {
  const m = t.mock.overview;
  const methods = t.mock.payments.methods;
  const max = Math.max(...SERVICE_TOTALS.map((s) => s.amount));
  return (
    <WindowFrame title={m.title}>
      <div data-mock="overview" className="mk">
        <div className="stats">
          <div className="stat stat--hero">
            <span className="stat__label">{m.revenue}</span>
            <CountUp className="stat__value" value={OVERVIEW.revenue} prefix="$" />
          </div>
          <div className="stat">
            <span className="stat__label">{m.bookings}</span>
            <CountUp className="stat__value" value={OVERVIEW.bookings} />
          </div>
          <div className="stat">
            <span className="stat__label">{m.newClients}</span>
            <CountUp className="stat__value" value={OVERVIEW.newClients} />
          </div>
        </div>

        <section className="panel" aria-label={m.byService}>
          <div className="panel__head">
            <h3 className="panel__title">{m.byService}</h3>
            <span className="trend">
              <Icon icon={ArrowUpRight01Icon} size={14} />
              {OVERVIEW.trend}
            </span>
          </div>
          <ul className="bars">
            {SERVICE_TOTALS.map((s) => (
              <li key={s.service} className="bar" data-tone={serviceTone(s.service)}>
                <span className="bar__name">{s.service}</span>
                <span className="bar__track" aria-hidden="true">
                  <span className="bar__fill" data-bar style={{ width: `${barWidth(s.amount, max)}%` }} />
                </span>
                <span className="bar__amount">{`$${s.amount}`}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel" aria-label={m.recent}>
          <div className="panel__head">
            <h3 className="panel__title panel__title--caps">{m.recent}</h3>
          </div>
          <ul className="mk__list">
            {RECENT.map((p) => (
              <li key={p.client} className="row row--payment" data-mock-row>
                <Avatar initials={initialsOf(p.client)} />
                <span className="row__main">
                  <span className="row__name">{p.client}</span>
                  <span className="row__meta">{methods[p.method]}</span>
                </span>
                <span className="row__amount">{`+$${p.amount}`}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </WindowFrame>
  );
}
