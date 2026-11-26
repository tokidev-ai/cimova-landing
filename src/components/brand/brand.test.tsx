import { render, screen } from '@testing-library/react';
import { Halos } from './Halos';
import { Logo } from './Logo';
import { NovaStar } from './NovaStar';
import { Peaks } from './Peaks';
import { Sparkles } from './Sparkles';

test('two Logos have unique gradient ids', () => {
  const { container } = render(
    <>
      <Logo />
      <Logo />
    </>,
  );
  const ids = [...container.querySelectorAll('linearGradient')].map((g) => g.id);
  expect(ids.length).toBe(8);
  expect(new Set(ids).size).toBe(ids.length);
});

test('Logo is labelled', () => {
  render(<Logo />);
  expect(screen.getByRole('img', { name: 'Cimova' })).toBeInTheDocument();
});

test('isotype variant has no wordmark letters', () => {
  const { container: h } = render(<Logo variant="horizontal" />);
  const { container: i } = render(<Logo variant="isotype" />);
  expect(h.querySelectorAll('path').length).toBeGreaterThan(i.querySelectorAll('path').length);
});

test('Peaks renders three layers', () => {
  const { container } = render(<Peaks />);
  expect(container.querySelectorAll('[data-peak-layer]')).toHaveLength(3);
});

test('Halos render spots per variant', () => {
  const { container } = render(<Halos variant="hero" />);
  expect(container.querySelectorAll('[data-halo]').length).toBeGreaterThanOrEqual(2);
});

test('Sparkles are deterministic', () => {
  const a = render(<Sparkles count={6} />).container.innerHTML;
  const b = render(<Sparkles count={6} />).container.innerHTML;
  expect(a).toBe(b);
  expect(render(<Sparkles count={6} />).container.querySelectorAll('svg')).toHaveLength(6);
});

test('NovaStar is decorative', () => {
  const { container } = render(<NovaStar />);
  expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
});
