import { render, screen } from '@testing-library/react';
import { translations } from '../../i18n';
import { mockMatchMedia } from '../../test/matchMedia';
import { Pricing } from './Pricing';

test('pricing links per plan (EN)', () => {
  render(<Pricing t={translations.en} lang="en" />);
  const starts = screen.getAllByRole('link', { name: 'Start free' });
  expect(starts[0]).toHaveAttribute('href', 'https://cimova.app/signup?plan=starter');
  expect(starts[1]).toHaveAttribute('href', 'https://cimova.app/signup?plan=professional');
  expect(screen.getByRole('link', { name: 'Talk to us' })).toHaveAttribute('href', '#contacto');
});

test('professional is highlighted', () => {
  render(<Pricing t={translations.es} lang="es" />);
  expect(screen.getByText('MÁS POPULAR').closest('[data-plan]')).toHaveAttribute('data-plan', 'professional');
});

test('ES links carry the /es prefix and the enterprise link is the contact anchor', () => {
  render(<Pricing t={translations.es} lang="es" />);
  const starts = screen.getAllByRole('link', { name: 'Empieza gratis' });
  expect(starts[0]).toHaveAttribute('href', 'https://cimova.app/es/signup?plan=starter');
  expect(starts[1]).toHaveAttribute('href', 'https://cimova.app/es/signup?plan=professional');
  expect(screen.getByRole('link', { name: 'Hablemos' })).toHaveAttribute('href', '#contacto');
});

test('is the #precios section with one h2, the kicker, sub and note', () => {
  const { container } = render(<Pricing t={translations.es} lang="es" />);
  expect(container.querySelector('section')).toHaveAttribute('id', 'precios');
  expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(1);
  expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(translations.es.pricing.title);
  expect(screen.getByText(translations.es.pricing.kicker)).toBeInTheDocument();
  expect(screen.getByText(translations.es.pricing.sub)).toBeInTheDocument();
  expect(screen.getByText(translations.es.pricing.note)).toBeInTheDocument();
});

test.each(['es', 'en'] as const)('three plans in DOM order, prices and features verbatim from the dictionary (%s)', (lang) => {
  const { container } = render(<Pricing t={translations[lang]} lang={lang} />);
  const plans = translations[lang].pricing.plans;
  const cards = Array.from(container.querySelectorAll<HTMLElement>('[data-plan]'));
  expect(cards.map((c) => c.dataset.plan)).toEqual(plans.map((p) => p.key));
  expect(cards).toHaveLength(3);
  expect(screen.getAllByRole('article')).toHaveLength(3);
  plans.forEach((p, i) => {
    expect(cards[i].querySelector('.plan__price')).toHaveTextContent(p.price);
    expect(cards[i].querySelector('.plan__per')).toHaveTextContent(translations[lang].pricing.perMonth);
    expect(cards[i].querySelector('h3')).toHaveTextContent(p.name);
    expect(cards[i]).toHaveTextContent(p.desc);
    const items = Array.from(cards[i].querySelectorAll('li')).map((li) => li.textContent);
    expect(items).toEqual(p.features);
  });
  expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3);
});

test('feature bullets are decorative Nova stars', () => {
  const { container } = render(<Pricing t={translations.es} lang="es" />);
  const svgs = container.querySelectorAll('li svg');
  expect(svgs).toHaveLength(12);
  svgs.forEach((s) => expect(s).toHaveAttribute('aria-hidden', 'true'));
});

test('only the popular plan carries the badge and the featured flag', () => {
  const { container } = render(<Pricing t={translations.en} lang="en" />);
  expect(screen.getAllByText('MOST POPULAR')).toHaveLength(1);
  expect(container.querySelectorAll('[data-featured]')).toHaveLength(1);
  expect(container.querySelector('[data-featured]')).toHaveAttribute('data-plan', 'professional');
});

test('each CTA is described by its plan name so the two "Start free" links are distinguishable', () => {
  render(<Pricing t={translations.en} lang="en" />);
  const [starter, pro] = screen.getAllByRole('link', { name: 'Start free' });
  expect(starter).toHaveAccessibleDescription('Starter');
  expect(pro).toHaveAccessibleDescription('Professional');
});

test('the enterprise anchor scrolls through the shared goToSection helper (preventDefault)', () => {
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  const target = document.createElement('div');
  target.id = 'contacto';
  document.body.appendChild(target);
  render(<Pricing t={translations.en} lang="en" />);
  const link = screen.getByRole('link', { name: 'Talk to us' });
  const notPrevented = link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }));
  expect(notPrevented).toBe(false);
  expect(scrollTo).toHaveBeenCalled();
  target.remove();
  scrollTo.mockRestore();
});

test('plan content is visible under reduced motion', () => {
  mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
  render(<Pricing t={translations.es} lang="es" />);
  expect(screen.getByText('$89')).toBeVisible();
  expect(screen.getByText('MÁS POPULAR')).toBeVisible();
});
