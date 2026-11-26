import { PAYMENTS, PERIOD_TOTALS } from '../../data/mock';
import type { Dict } from '../../i18n';
import { CountUp } from '../ui/CountUp';
import { WindowFrame } from './WindowFrame';
import { MethodIcon } from './parts';

export function PaymentsMock({ t }: { t: Dict }) {
  const m = t.mock.payments;
  return (
    <WindowFrame title={m.title}>
      <div data-mock="payments" className="mk">
        <div className="stats">
          <div className="stat stat--hero">
            <span className="stat__label">{m.today}</span>
            <CountUp className="stat__value" value={PERIOD_TOTALS.today} prefix="$" />
          </div>
          <div className="stat">
            <span className="stat__label">{m.week}</span>
            <CountUp className="stat__value" value={PERIOD_TOTALS.week} prefix="$" />
          </div>
          <div className="stat">
            <span className="stat__label">{m.month}</span>
            <CountUp className="stat__value" value={PERIOD_TOTALS.month} prefix="$" />
          </div>
        </div>
        <ul className="mk__list">
          {PAYMENTS.map((p) => (
            <li key={p.client} className="row row--payment" data-mock-row>
              <span className={`method-icon method-icon--${p.method}`}>
                <MethodIcon method={p.method} />
              </span>
              <span className="row__main">
                <span className="row__name">{p.client}</span>
                <span className="row__meta">{p.service}</span>
              </span>
              <span className="row__method">{m.methods[p.method]}</span>
              <span className="row__amount">{`+$${p.amount}`}</span>
            </li>
          ))}
        </ul>
      </div>
    </WindowFrame>
  );
}
