import { fireEvent, render, screen } from '@testing-library/react';
import gsap from 'gsap';
import userEvent from '@testing-library/user-event';
import { ArrowRight01Icon } from '@hugeicons/core-free-icons';
import { mockMatchMedia } from '../../test/matchMedia';
import { Button } from './Button';
import { CountUp, formatNumber } from './CountUp';
import { GlassCard } from './GlassCard';
import { Icon } from './Icon';
import { Kicker } from './Kicker';

test('formatNumber', () => {
  expect(formatNumber(1340, '$')).toBe('$1,340');
  expect(formatNumber(5820, '$')).toBe('$5,820');
  expect(formatNumber(248)).toBe('248');
});

test('CountUp shows final value under reduced motion', () => {
  mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
  render(<CountUp value={1340} prefix="$" />);
  expect(screen.getByText('$1,340')).toBeInTheDocument();
});

test('Button with href renders link', () => {
  render(
    <Button href="https://cimova.app/es/signup" variant="primary">
      Empieza gratis
    </Button>,
  );
  expect(screen.getByRole('link', { name: 'Empieza gratis' })).toHaveAttribute('href', 'https://cimova.app/es/signup');
});

test('Button without href renders a button and fires onClick', async () => {
  const onClick = vi.fn();
  render(
    <Button onClick={onClick} variant="ghost">
      Ver más
    </Button>,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Ver más' }));
  expect(onClick).toHaveBeenCalledTimes(1);
});

test('GlassCard renders as the requested element', () => {
  render(
    <GlassCard as="article" className="x">
      contenido
    </GlassCard>,
  );
  const el = screen.getByText('contenido');
  expect(el.tagName).toBe('ARTICLE');
  expect(el).toHaveClass('glass', 'x');
});

test('Kicker shows its label', () => {
  render(<Kicker>Por qué Cimova</Kicker>);
  expect(screen.getByText('Por qué Cimova')).toBeInTheDocument();
});

test('Icon renders a decorative svg', () => {
  const { container } = render(<Icon icon={ArrowRight01Icon} size={20} />);
  expect(container.querySelector('svg')).toBeInTheDocument();
});

test('CountUp re-render with a new value reverts the old tween and ends on the NEW value', async () => {
  const toSpy = vi.spyOn(gsap, 'to');
  const { rerender } = render(<CountUp value={100} prefix="$" />);
  const counterTweens = () => toSpy.mock.results.map((r) => r.value as gsap.core.Tween);
  const stale = counterTweens()[0];
  expect(stale.isActive()).toBe(true);
  rerender(<CountUp value={200} prefix="$" />);
  // The stale tween (which would write the stale "$100" on completion) must be dead.
  expect(stale.isActive()).toBe(false);
  expect(counterTweens()).toHaveLength(2);
  await new Promise((r) => setTimeout(r, 2000)); // tween duration is 1.6 s
  expect(screen.getByText(/^\$/)).toHaveTextContent('$200');
  toSpy.mockRestore();
}, 6000);

test('Button passes type, disabled and aria/id through', () => {
  render(
    <Button type="submit" disabled id="send" aria-label="Enviar formulario" variant="primary">
      Enviar
    </Button>,
  );
  const btn = screen.getByRole('button', { name: 'Enviar formulario' });
  expect(btn).toHaveAttribute('type', 'submit');
  expect(btn).toBeDisabled();
  expect(btn).toHaveAttribute('id', 'send');
});

test('Button defaults to type="button"', () => {
  render(<Button variant="ghost">Ver</Button>);
  expect(screen.getByRole('button', { name: 'Ver' })).toHaveAttribute('type', 'button');
});

test('Button does not apply magnetism under reduced motion', () => {
  mockMatchMedia({
    '(min-width: 1024px) and (pointer: fine)': true,
    '(prefers-reduced-motion: reduce)': true,
  });
  render(<Button variant="primary">Hola</Button>);
  const btn = screen.getByRole('button', { name: 'Hola' });
  fireEvent.pointerMove(btn, { clientX: 500, clientY: 500, pointerType: 'mouse' });
  expect(btn.style.getPropertyValue('--mx')).toBe('');
});

test('Icon is hidden from assistive tech, not focusable, and uses the 1.6 stroke', () => {
  const { container } = render(<Icon icon={ArrowRight01Icon} size={20} />);
  const svg = container.querySelector('svg')!;
  expect(svg).toHaveAttribute('aria-hidden', 'true');
  expect(svg).toHaveAttribute('focusable', 'false');
  expect(svg).toHaveAttribute('width', '20');
  const stroked = svg.querySelectorAll('[stroke-width]');
  expect(stroked.length).toBeGreaterThan(0);
  stroked.forEach((el) => expect(el).toHaveAttribute('stroke-width', '1.6'));
});

test('external Button links open in a new tab safely; internal ones do not', () => {
  render(
    <>
      <Button href="https://wa.me/17039289235" variant="ghost" external>
        WhatsApp
      </Button>
      <Button href="#contacto" variant="ghost">
        Hablemos
      </Button>
    </>,
  );
  const ext = screen.getByRole('link', { name: 'WhatsApp' });
  expect(ext).toHaveAttribute('target', '_blank');
  expect(ext).toHaveAttribute('rel', 'noopener noreferrer');
  const int = screen.getByRole('link', { name: 'Hablemos' });
  expect(int).not.toHaveAttribute('target');
  expect(int).not.toHaveAttribute('rel');
});
