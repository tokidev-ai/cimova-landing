import { render, screen } from '@testing-library/react';
import { translations } from '../../i18n';
import { mockMatchMedia } from '../../test/matchMedia';
import { BookingsMock } from './BookingsMock';
import { ClientsMock } from './ClientsMock';
import { OverviewMock } from './OverviewMock';
import { PaymentsMock } from './PaymentsMock';
import { WindowFrame } from './WindowFrame';

test('WindowFrame renders title bar, traffic lights and children', () => {
  const { container } = render(
    <WindowFrame title="Reservas — GlowApp" className="x">
      <p>contenido</p>
    </WindowFrame>,
  );
  expect(screen.getByText('Reservas — GlowApp')).toBeInTheDocument();
  expect(screen.getByText('contenido')).toBeInTheDocument();
  expect(container.firstElementChild).toHaveClass('x');
  expect(container.querySelectorAll('.win__dot')).toHaveLength(3);
  // Traffic lights are decorative.
  expect(container.querySelector('.win__dots')).toHaveAttribute('aria-hidden', 'true');
});

test('bookings: 5 rows, one pending (ES)', () => {
  render(<BookingsMock t={translations.es} />);
  expect(screen.getAllByText(/Confirmada/)).toHaveLength(4);
  expect(screen.getByText('Pendiente')).toBeInTheDocument();
  expect(screen.getByText('Hoy · Jueves 26')).toBeInTheDocument();
});

test('bookings: root, 5 animatable rows, summary and pill variants (EN)', () => {
  const { container } = render(<BookingsMock t={translations.en} />);
  expect(container.querySelector('[data-mock="bookings"]')).toBeInTheDocument();
  expect(container.querySelectorAll('[data-mock-row]')).toHaveLength(5);
  expect(screen.getByText('Today · Thursday 26')).toBeInTheDocument();
  expect(screen.getByText('5 appointments · $255')).toBeInTheDocument();
  expect(screen.getAllByText('Confirmed')).toHaveLength(4);
  expect(container.querySelectorAll('.pill--confirmed')).toHaveLength(4);
  expect(container.querySelectorAll('.pill--pending')).toHaveLength(1);
  expect(screen.getByText('Pending')).toHaveClass('pill--pending');
  expect(screen.getByText('Day')).toBeInTheDocument();
  expect(screen.getByText('Week')).toBeInTheDocument();
});

test('clients: 6 rows and 248 header (EN)', () => {
  const { container } = render(<ClientsMock t={translations.en} />);
  expect(container.querySelectorAll('[data-mock-row]')).toHaveLength(6);
  expect(screen.getByText('248 registered clients')).toBeInTheDocument();
});

test('clients: initials, totals, relative dates and columns (ES)', () => {
  const { container } = render(<ClientsMock t={translations.es} />);
  expect(container.querySelector('[data-mock="clients"]')).toBeInTheDocument();
  expect(screen.getByText('SR')).toBeInTheDocument();
  expect(screen.getByText('$890')).toBeInTheDocument();
  expect(screen.getByText('Hace 1 mes')).toBeInTheDocument();
  expect(screen.getByText('(703) 555-0142')).toBeInTheDocument();
  expect(screen.getByText('+ Nuevo')).toBeInTheDocument();
  ['CLIENTE', 'ÚLTIMA', 'TOTAL'].forEach((c) => expect(screen.getByText(c)).toBeInTheDocument());
});

test('payments totals', () => {
  mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
  render(<PaymentsMock t={translations.es} />);
  ['$255', '$1,340', '$5,820'].forEach((v) => expect(screen.getByText(v)).toBeInTheDocument());
});

test('payments: 5 rows with methods and +amounts (ES)', () => {
  mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
  const { container } = render(<PaymentsMock t={translations.es} />);
  expect(container.querySelector('[data-mock="payments"]')).toBeInTheDocument();
  expect(container.querySelectorAll('[data-mock-row]')).toHaveLength(5);
  expect(screen.getAllByText('Zelle')).toHaveLength(2);
  expect(screen.getAllByText('Efectivo')).toHaveLength(2);
  expect(screen.getByText('Venmo')).toBeInTheDocument();
  expect(screen.getByText('+$65')).toBeInTheDocument();
  expect(screen.getByText('HOY')).toBeInTheDocument();
  expect(screen.getByText('ESTA SEMANA')).toBeInTheDocument();
  expect(screen.getByText('ESTE MES')).toBeInTheDocument();
});

test('overview 5 service bars', () => {
  const { container } = render(<OverviewMock t={translations.es} />);
  expect(container.querySelectorAll('[data-bar]')).toHaveLength(5);
});

test('overview: bar widths proportional to amount (max $90 = 100%)', () => {
  mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
  const { container } = render(<OverviewMock t={translations.es} />);
  const widths = Array.from(container.querySelectorAll<HTMLElement>('[data-bar]')).map((b) => b.style.width);
  expect(widths[0]).toBe('100%');
  expect(parseFloat(widths[1])).toBeCloseTo((65 / 90) * 100, 1);
  expect(parseFloat(widths[4])).toBeCloseTo((30 / 90) * 100, 1);
});

test('overview: headline numbers, trend and recent payments (EN)', () => {
  mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
  const { container } = render(<OverviewMock t={translations.en} />);
  expect(container.querySelector('[data-mock="overview"]')).toBeInTheDocument();
  expect(screen.getByText('REVENUE TODAY')).toBeInTheDocument();
  expect(screen.getByText('BOOKINGS')).toBeInTheDocument();
  expect(screen.getByText('NEW CLIENTS')).toBeInTheDocument();
  expect(screen.getByText('$255')).toBeInTheDocument();
  expect(screen.getByText('+18%')).toBeInTheDocument();
  expect(screen.getByText('Payments by service')).toBeInTheDocument();
  expect(screen.getByText('RECENT PAYMENTS')).toBeInTheDocument();
  expect(screen.getByText('+$65')).toBeInTheDocument();
  expect(screen.getByText('+$45')).toBeInTheDocument();
  expect(screen.getByText('Lucía Fernández')).toBeInTheDocument();
  expect(container.querySelectorAll('[data-mock-row]').length).toBeGreaterThanOrEqual(2);
});
