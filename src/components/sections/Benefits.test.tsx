import { act, fireEvent, render, screen } from '@testing-library/react';
import { translations } from '../../i18n';
import { mockMatchMedia } from '../../test/matchMedia';
import { BENEFIT_ICONS, Benefits } from './Benefits';

const REDUCED = '(prefers-reduced-motion: reduce)';
const DESKTOP = '(min-width: 1024px) and (pointer: fine)';

const frame = () => act(() => new Promise<void>((r) => requestAnimationFrame(() => r())));

test('six benefit cards, visible under reduced motion', () => {
  mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
  render(<Benefits t={translations.es} />);
  expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(6);
  expect(screen.getByText('Sin comisiones')).toBeVisible();
});

test('is the #por-que section with one h2 (the section title) and the kicker', () => {
  const { container } = render(<Benefits t={translations.es} />);
  expect(container.querySelector('section')).toHaveAttribute('id', 'por-que');
  expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(1);
  expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(translations.es.why.title);
  expect(screen.getByText('POR QUÉ CIMOVA')).toBeInTheDocument();
});

test('EN titles and bodies come from the dictionary', () => {
  render(<Benefits t={translations.en} />);
  const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
  expect(titles).toEqual(translations.en.why.cards.map((c) => c.title));
  expect(titles).toContain('No commissions');
  expect(screen.getByText(translations.en.why.cards[3].body)).toBeInTheDocument();
});

test('every card has a decorative icon', () => {
  const { container } = render(<Benefits t={translations.es} />);
  const svgs = container.querySelectorAll('article svg');
  expect(svgs).toHaveLength(6);
  svgs.forEach((s) => expect(s).toHaveAttribute('aria-hidden', 'true'));
});

test.each(['es', 'en'] as const)('there is exactly one icon per %s benefit card', (lang) => {
  expect(BENEFIT_ICONS).toHaveLength(translations[lang].why.cards.length);
});

test('pointer highlight follows the cursor on a desktop pointer', async () => {
  mockMatchMedia({ [DESKTOP]: true });
  const { container } = render(<Benefits t={translations.es} />);
  const card = container.querySelector('article') as HTMLElement;
  card.getBoundingClientRect = () => ({ left: 100, top: 50, width: 300, height: 200 }) as DOMRect;
  fireEvent.pointerMove(card, { clientX: 160, clientY: 90, pointerType: 'mouse' });
  await frame();
  expect(card.style.getPropertyValue('--mx')).toBe('60px');
  expect(card.style.getPropertyValue('--my')).toBe('40px');
});

test('no pointer highlight under reduced motion', async () => {
  mockMatchMedia({ [DESKTOP]: true, [REDUCED]: true });
  const { container } = render(<Benefits t={translations.es} />);
  const card = container.querySelector('article') as HTMLElement;
  fireEvent.pointerMove(card, { clientX: 160, clientY: 90, pointerType: 'mouse' });
  await frame();
  expect(card.style.getPropertyValue('--mx')).toBe('');
});

test('no pointer highlight on touch / small screens', async () => {
  mockMatchMedia({});
  const { container } = render(<Benefits t={translations.es} />);
  const card = container.querySelector('article') as HTMLElement;
  fireEvent.pointerMove(card, { clientX: 160, clientY: 90, pointerType: 'mouse' });
  await frame();
  expect(card.style.getPropertyValue('--mx')).toBe('');
});
