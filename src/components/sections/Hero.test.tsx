import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollToSection } from '../../anim/motion';
import { translations } from '../../i18n';
import { mockMatchMedia } from '../../test/matchMedia';
import { Hero } from './Hero';

// ESM exports can't be spied directly, so the module is mocked around the real implementation.
vi.mock('../../anim/motion', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../anim/motion')>()),
  scrollToSection: vi.fn(),
}));

afterEach(() => {
  vi.mocked(scrollToSection).mockClear();
});

test('hero headline + CTAs (ES)', () => {
  render(<Hero t={translations.es} lang="es" />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Tu negocio bajo control.');
  expect(screen.getByRole('link', { name: 'Empieza gratis' })).toHaveAttribute('href', 'https://cimova.app/es/signup');
  expect(screen.getByRole('link', { name: 'Ver cómo funciona' })).toHaveAttribute('href', '#funciones');
});

test('hero shows both mockups', () => {
  const { container } = render(<Hero t={translations.en} lang="en" />);
  expect(container.querySelector('[data-mock="bookings"]')).not.toBeNull();
  expect(container.querySelector('[data-mock="overview"]')).not.toBeNull();
});

test('EN: headline, signup href without the /es prefix, secondary CTA copy', () => {
  render(<Hero t={translations.en} lang="en" />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your business, under control.');
  expect(screen.getByRole('link', { name: 'Start free' })).toHaveAttribute('href', 'https://cimova.app/signup');
  expect(screen.getByRole('link', { name: 'See it in action' })).toHaveAttribute('href', '#funciones');
});

test.each([
  ['es', 'bajo control'],
  ['en', 'under control'],
] as const)('%s: the accent phrase is a gradient span inside the H1', (lang, accent) => {
  render(<Hero t={translations[lang]} lang={lang} />);
  const span = screen.getByRole('heading', { level: 1 }).querySelector('.text-grad');
  expect(span).not.toBeNull();
  expect(span).toHaveTextContent(accent);
});

test('kicker, sub and audience line come from the dictionary', () => {
  render(<Hero t={translations.es} lang="es" />);
  expect(screen.getByText('Belleza y Bienestar')).toBeInTheDocument();
  expect(screen.getByText(translations.es.hero.sub)).toBeInTheDocument();
  expect(screen.getByText(translations.es.hero.audience)).toBeInTheDocument();
});

test('is the #top section', () => {
  const { container } = render(<Hero t={translations.es} lang="es" />);
  expect(container.querySelector('section')).toHaveAttribute('id', 'top');
});

test('secondary CTA scrolls to #funciones', async () => {
  render(<Hero t={translations.es} lang="es" />);
  await userEvent.click(screen.getByRole('link', { name: 'Ver cómo funciona' }));
  expect(scrollToSection).toHaveBeenCalledWith('funciones');
});

test('reduced motion: nothing is hidden by script', () => {
  mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
  const { container } = render(<Hero t={translations.es} lang="es" />);
  const hidden = [...container.querySelectorAll<HTMLElement>('*')].filter(
    (el) => el.style.opacity === '0' || el.style.visibility === 'hidden',
  );
  expect(hidden).toEqual([]);
  expect(screen.getByRole('heading', { level: 1 })).toBeVisible();
});

test('scroll parallax is scrubbed to the hero (layers only, not the logo)', () => {
  const create = vi.spyOn(ScrollTrigger, 'create');
  const { container } = render(<Hero t={translations.es} lang="es" />);
  // (the CountUps inside the Overview card also register triggers; those have no scrub)
  const configs = create.mock.calls.map(([c]) => c).filter((c) => c.scrub !== undefined);
  expect(configs.length).toBeGreaterThanOrEqual(4); // mid + front peaks, halos, mockup stack
  for (const c of configs) {
    expect(c.scrub).toBe(true);
    expect(c.trigger).toBe(container.querySelector('#top'));
  }
  expect(container.querySelector('.logo')).toBeNull();
  create.mockRestore();
});

test('reduced motion: no ScrollTrigger parallax is created', () => {
  mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
  const create = vi.spyOn(ScrollTrigger, 'create');
  render(<Hero t={translations.es} lang="es" />);
  expect(create).not.toHaveBeenCalled();
  create.mockRestore();
});

test('with motion: the parallax creates scrubbed ScrollTriggers on the hero, and unmount kills them', () => {
  const before = ScrollTrigger.getAll().length;
  const { container, unmount } = render(<Hero t={translations.es} lang="es" />);
  const section = container.querySelector('section')!;
  const mine = ScrollTrigger.getAll().filter((st) => st.trigger === section);
  // mid + front peaks, halos, stage
  expect(mine).toHaveLength(4);
  mine.forEach((st) => expect(st.vars.scrub).toBe(true));
  unmount();
  expect(ScrollTrigger.getAll()).toHaveLength(before);
});
