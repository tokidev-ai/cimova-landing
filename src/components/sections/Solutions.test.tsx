import { act, fireEvent, render, screen } from '@testing-library/react';
import { translations } from '../../i18n';
import { mockMatchMedia } from '../../test/matchMedia';
import { Solutions } from './Solutions';

const REDUCED = '(prefers-reduced-motion: reduce)';
const DESKTOP = '(min-width: 1024px) and (pointer: fine)';

const frame = () => act(() => new Promise<void>((r) => requestAnimationFrame(() => r())));
const rect = (el: HTMLElement) => {
  el.getBoundingClientRect = () => ({ left: 100, top: 50, width: 300, height: 200 }) as DOMRect;
};
const inner = (card: HTMLElement) => card.querySelector('.solution__inner') as HTMLElement;

test('four solutions; home services has Pronto and no link', () => {
  render(<Solutions t={translations.es} lang="es" />);
  expect(screen.getAllByRole('article')).toHaveLength(4);
  expect(screen.getByText('Pronto')).toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: /Conocer/ })).toHaveLength(3);
  expect(screen.getAllByRole('link', { name: /Conocer/ })[0]).toHaveAttribute('href', 'https://cimova.app/es/glowapp');
});

test('is the #soluciones section with one h2, the kicker, the sub and four h3 names', () => {
  const { container } = render(<Solutions t={translations.es} lang="es" />);
  expect(container.querySelector('section')).toHaveAttribute('id', 'soluciones');
  expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(1);
  expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(translations.es.solutions.title);
  expect(screen.getByText(translations.es.solutions.kicker)).toBeInTheDocument();
  expect(screen.getByText(translations.es.solutions.sub)).toBeInTheDocument();
  const names = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
  expect(names).toEqual(translations.es.solutions.items.map((i) => i.name));
});

test('every link has a discernible name that includes the product', () => {
  render(<Solutions t={translations.es} lang="es" />);
  const names = screen.getAllByRole('link').map((a) => a.textContent);
  expect(names).toEqual(['Conocer GlowApp', 'Conocer BarberApp', 'Conocer SpaApp']);
});

test('EN links are unprefixed and the copy comes from the dictionary', () => {
  render(<Solutions t={translations.en} lang="en" />);
  const links = screen.getAllByRole('link', { name: /Learn more/ });
  expect(links.map((a) => a.getAttribute('href'))).toEqual([
    'https://cimova.app/glowapp',
    'https://cimova.app/barberapp',
    'https://cimova.app/spaapp',
  ]);
  expect(screen.getByText('Soon')).toBeInTheDocument();
  expect(screen.getByText(translations.en.solutions.items[1].text)).toBeInTheDocument();
});

test('links stay in the same tab (project convention)', () => {
  render(<Solutions t={translations.es} lang="es" />);
  screen.getAllByRole('link').forEach((a) => expect(a).not.toHaveAttribute('target'));
});

test('the Pronto card is flagged as dimmed and has no link inside', () => {
  render(<Solutions t={translations.es} lang="es" />);
  const home = screen.getByRole('heading', { name: 'Servicios del Hogar' }).closest('article') as HTMLElement;
  expect(home).toHaveAttribute('data-soon');
  expect(home.querySelector('a')).toBeNull();
  expect(home).toHaveTextContent('Pronto');
});

test('every card has a decorative icon', () => {
  const { container } = render(<Solutions t={translations.es} lang="es" />);
  const svgs = container.querySelectorAll('article .solution__tile svg');
  expect(svgs).toHaveLength(4);
  svgs.forEach((s) => expect(s).toHaveAttribute('aria-hidden', 'true'));
});

test('tilt (max 6deg) and spotlight go on the INNER wrapper on a desktop pointer', async () => {
  mockMatchMedia({ [DESKTOP]: true });
  const { container } = render(<Solutions t={translations.es} lang="es" />);
  const card = container.querySelector('article') as HTMLElement;
  rect(card);
  // top-left corner: strongest tilt
  fireEvent.pointerMove(card, { clientX: 100, clientY: 50, pointerType: 'mouse' });
  await frame();
  const el = inner(card);
  expect(el.style.getPropertyValue('--mx')).toBe('0px');
  expect(el.style.getPropertyValue('--my')).toBe('0px');
  expect(el.style.getPropertyValue('--rx')).toBe('6deg');
  expect(el.style.getPropertyValue('--ry')).toBe('-6deg');
  expect(el).toHaveAttribute('data-spot');
  // nothing is written on the data-reveal element GSAP animates
  for (const v of ['--mx', '--my', '--rx', '--ry']) expect(card.style.getPropertyValue(v)).toBe('');
  // centre: no tilt, and the tilt is never beyond 6deg
  fireEvent.pointerMove(card, { clientX: 250, clientY: 150, pointerType: 'mouse' });
  await frame();
  expect(parseFloat(el.style.getPropertyValue('--rx'))).toBeCloseTo(0);
  expect(parseFloat(el.style.getPropertyValue('--ry'))).toBeCloseTo(0);
});

test('pointerleave resets tilt and spotlight', async () => {
  mockMatchMedia({ [DESKTOP]: true });
  const { container } = render(<Solutions t={translations.es} lang="es" />);
  const card = container.querySelector('article') as HTMLElement;
  rect(card);
  fireEvent.pointerMove(card, { clientX: 100, clientY: 50, pointerType: 'mouse' });
  await frame();
  fireEvent.pointerLeave(card);
  const el = inner(card);
  expect(el).not.toHaveAttribute('data-spot');
  expect(el.style.getPropertyValue('--rx')).toBe('0deg');
  expect(el.style.getPropertyValue('--ry')).toBe('0deg');
});

test('no tilt or spotlight under reduced motion', async () => {
  mockMatchMedia({ [DESKTOP]: true, [REDUCED]: true });
  const { container } = render(<Solutions t={translations.es} lang="es" />);
  const card = container.querySelector('article') as HTMLElement;
  rect(card);
  fireEvent.pointerMove(card, { clientX: 100, clientY: 50, pointerType: 'mouse' });
  await frame();
  expect(inner(card).getAttribute('style') ?? '').toBe('');
  expect(inner(card)).not.toHaveAttribute('data-spot');
});

test('no tilt or spotlight on touch / non-desktop pointers', async () => {
  mockMatchMedia({});
  const { container } = render(<Solutions t={translations.es} lang="es" />);
  const card = container.querySelector('article') as HTMLElement;
  rect(card);
  fireEvent.pointerMove(card, { clientX: 100, clientY: 50, pointerType: 'mouse' });
  fireEvent.pointerMove(card, { clientX: 100, clientY: 50, pointerType: 'touch' });
  await frame();
  expect(inner(card).getAttribute('style') ?? '').toBe('');
});

test('pointer move writes are rAF-throttled and a pending frame is cancelled on unmount', async () => {
  mockMatchMedia({ [DESKTOP]: true });
  const raf = vi.spyOn(window, 'requestAnimationFrame');
  const caf = vi.spyOn(window, 'cancelAnimationFrame');
  const { container, unmount } = render(<Solutions t={translations.es} lang="es" />);
  const card = container.querySelector('article') as HTMLElement;
  rect(card);
  const before = raf.mock.calls.length;
  for (let i = 0; i < 5; i++) fireEvent.pointerMove(card, { clientX: 100 + i, clientY: 60, pointerType: 'mouse' });
  expect(raf.mock.calls.length - before).toBe(1);
  unmount();
  expect(caf).toHaveBeenCalled();
  raf.mockRestore();
  caf.mockRestore();
});

test('the Pronto card neither tilts nor shows the spotlight', async () => {
  mockMatchMedia({ [DESKTOP]: true });
  const { container } = render(<Solutions t={translations.es} lang="es" />);
  const card = container.querySelector('article[data-soon]') as HTMLElement;
  rect(card);
  fireEvent.pointerMove(card, { clientX: 100, clientY: 50, pointerType: 'mouse' });
  await frame();
  expect(inner(card).getAttribute('style') ?? '').toBe('');
  expect(inner(card)).not.toHaveAttribute('data-spot');
});
