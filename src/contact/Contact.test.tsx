import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Contact, INDUSTRY_KEYS } from '../components/sections/Contact';
import { FinalCta } from '../components/sections/FinalCta';
import { scrollToSection } from '../anim/motion';
import { translations, type Lang } from '../i18n';
import { mockMatchMedia } from '../test/matchMedia';

vi.mock('../anim/motion', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../anim/motion')>()),
  scrollToSection: vi.fn(),
}));

let user: ReturnType<typeof userEvent.setup>;
beforeEach(() => {
  user = userEvent.setup();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.mocked(scrollToSection).mockClear();
});

function setup(lang: Lang = 'es') {
  const t = translations[lang];
  render(<Contact t={t} lang={lang} />);
  return { t, c: t.contact };
}

async function fillValid(c: (typeof translations)['es']['contact'], opts: { terms?: boolean } = {}) {
  await user.type(screen.getByLabelText(c.name), 'Test User');
  await user.type(screen.getByLabelText(c.email), 'test@example.com');
  await user.selectOptions(screen.getByLabelText(c.businessType), c.industries[1]);
  if (opts.terms !== false) await user.click(screen.getByRole('checkbox'));
}

test('8 industries + placeholder', () => {
  setup('en');
  expect(screen.getAllByRole('option')).toHaveLength(9);
});

test('placeholder option is disabled (not hidden) and selected by default', () => {
  const { c } = setup('es');
  const placeholder = screen.getByRole('option', { name: c.industryPlaceholder });
  expect(placeholder).toBeDisabled();
  expect(placeholder).not.toHaveAttribute('hidden');
  expect(screen.getByLabelText(c.businessType)).toHaveValue('');
});

test('is the #contacto section, with the final CTA above the form and one h2 each', () => {
  const t = translations.es;
  const { container } = render(<Contact t={t} lang="es" />);
  const section = container.querySelector('section');
  expect(section).toHaveAttribute('id', 'contacto');
  const headings = screen.getAllByRole('heading', { level: 2 });
  expect(headings.map((h) => h.textContent)).toEqual([t.finalCta.title, t.contact.title]);
  const cta = section!.querySelector('.final-cta')!;
  const form = section!.querySelector('form')!;
  expect(cta.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

test.each(['es', 'en'] as const)('copy is verbatim from the dictionary (%s)', (lang) => {
  const { c } = setup(lang);
  expect(screen.getByText(c.kicker)).toBeInTheDocument();
  expect(screen.getByText(c.sub)).toBeInTheDocument();
  [c.name, c.email, c.phone, c.businessType, c.message].forEach((l) => expect(screen.getByLabelText(l)).toBeInTheDocument());
  c.industries.forEach((i) => expect(screen.getByRole('option', { name: i })).toBeInTheDocument());
  expect(screen.getByRole('button', { name: c.send })).toHaveAttribute('type', 'submit');
});

test('autocomplete attributes on name, email and phone', () => {
  const { c } = setup();
  expect(screen.getByLabelText(c.name)).toHaveAttribute('autocomplete', 'name');
  expect(screen.getByLabelText(c.email)).toHaveAttribute('autocomplete', 'email');
  expect(screen.getByLabelText(c.email)).toHaveAttribute('type', 'email');
  expect(screen.getByLabelText(c.phone)).toHaveAttribute('autocomplete', 'tel');
});

test('form opts out of native validation', () => {
  const { container } = render(<Contact t={translations.es} lang="es" />);
  expect(container.querySelector('form')).toHaveAttribute('novalidate');
});

test('no errors are shown before the first submit', () => {
  setup();
  expect(screen.queryByTestId('contact-sent')).toBeNull();
  screen.getAllByRole('textbox').forEach((el) => expect(el).not.toHaveAttribute('aria-invalid', 'true'));
  expect(screen.getByRole('checkbox')).not.toHaveAttribute('aria-invalid', 'true');
});

test('cannot send without accepting terms', async () => {
  const { c } = setup();
  await fillValid(c, { terms: false });
  await user.click(screen.getByRole('button', { name: 'Enviar mensaje' }));
  expect(screen.queryByTestId('contact-sent')).toBeNull();
  expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true');
});

test('valid submit shows sent state and moves focus to its heading', async () => {
  const { c } = setup();
  await fillValid(c);
  await user.click(screen.getByRole('button', { name: c.send }));
  const sent = await screen.findByTestId('contact-sent');
  expect(sent).toBeInTheDocument();
  expect(within(sent).getByRole('heading', { name: c.sentTitle })).toHaveFocus();
  expect(within(sent).getByText(c.sentBody)).toBeInTheDocument();
});

test('empty submit flags every required field, links the error text and focuses the first invalid field', async () => {
  const { c } = setup();
  await user.click(screen.getByRole('button', { name: c.send }));
  const fields: [HTMLElement, string][] = [
    [screen.getByLabelText(c.name), c.errors.name],
    [screen.getByLabelText(c.email), c.errors.email],
    [screen.getByLabelText(c.businessType), c.errors.industry],
    [screen.getByRole('checkbox'), c.errors.terms],
  ];
  for (const [el, msg] of fields) {
    expect(el).toHaveAttribute('aria-invalid', 'true');
    expect(el).toHaveAccessibleDescription(msg);
  }
  expect(screen.getByLabelText(c.name)).toHaveFocus();
  expect(screen.queryByTestId('contact-sent')).toBeNull();
});

test('focus goes to the first invalid field, not always the first field', async () => {
  const { c } = setup();
  await user.type(screen.getByLabelText(c.name), 'Test User');
  await user.type(screen.getByLabelText(c.email), 'a@b');
  await user.click(screen.getByRole('button', { name: c.send }));
  expect(screen.getByLabelText(c.name)).not.toHaveAttribute('aria-invalid', 'true');
  expect(screen.getByLabelText(c.email)).toHaveFocus();
  expect(screen.getByLabelText(c.email)).toHaveAccessibleDescription(c.errors.email);
});

test('errors clear field by field as the user fixes them', async () => {
  const { c } = setup('en');
  await user.click(screen.getByRole('button', { name: c.send }));
  await user.type(screen.getByLabelText(c.name), 'Test User');
  expect(screen.getByLabelText(c.name)).not.toHaveAttribute('aria-invalid', 'true');
  expect(screen.queryByText(c.errors.name)).toBeNull();
  expect(screen.getByLabelText(c.email)).toHaveAttribute('aria-invalid', 'true');

  await user.type(screen.getByLabelText(c.email), 'test@example.com');
  expect(screen.queryByText(c.errors.email)).toBeNull();

  await user.selectOptions(screen.getByLabelText(c.businessType), c.industries[0]);
  expect(screen.queryByText(c.errors.industry)).toBeNull();

  expect(screen.getByText(c.errors.terms)).toBeInTheDocument();
  await user.click(screen.getByRole('checkbox'));
  expect(screen.queryByText(c.errors.terms)).toBeNull();
  expect(screen.getByRole('checkbox')).not.toHaveAttribute('aria-invalid', 'true');
});

test('whitespace-only name is still an error', async () => {
  const { c } = setup();
  await user.type(screen.getByLabelText(c.name), '   ');
  await user.click(screen.getByRole('button', { name: c.send }));
  expect(screen.getByLabelText(c.name)).toHaveAttribute('aria-invalid', 'true');
});

test('error messages are text (not color-only) and localized', async () => {
  const { c } = setup('en');
  await user.click(screen.getByRole('button', { name: c.send }));
  expect(screen.getByText(c.errors.name)).toBeInTheDocument();
  expect(screen.getByText(c.errors.email)).toBeInTheDocument();
});

test.each(['es', 'en'] as const)('terms label links to the unprefixed legal pages in a new tab (%s)', (lang) => {
  const { c } = setup(lang);
  const terms = screen.getByRole('link', { name: c.consent.terms });
  const privacy = screen.getByRole('link', { name: c.consent.privacy });
  expect(terms).toHaveAttribute('href', 'https://cimova.app/terms');
  expect(privacy).toHaveAttribute('href', 'https://cimova.app/privacy');
  [terms, privacy].forEach((a) => {
    expect(a).toHaveAttribute('target', '_blank');
    expect(a).toHaveAttribute('rel', 'noopener noreferrer');
  });
  expect(screen.getByRole('checkbox')).toHaveAccessibleName(
    new RegExp(`${c.consent.before}.*${c.consent.terms}.*${c.consent.privacy}`),
  );
});

test('clicking a legal link does not toggle the checkbox', async () => {
  const { c } = setup();
  const link = screen.getByRole('link', { name: c.consent.terms });
  link.addEventListener('click', (e) => e.preventDefault()); // jsdom would try to navigate
  await user.click(link);
  expect(screen.getByRole('checkbox')).not.toBeChecked();
});

test.each([
  ['es', 'https://wa.me/17039289235?text=Hola%2C%20quiero%20m%C3%A1s%20informaci%C3%B3n%20sobre%20CIMOVA.'],
  ['en', 'https://wa.me/17039289235?text=Hi%2C%20I%20want%20more%20information%20about%20CIMOVA.'],
] as const)('WhatsApp link per language (%s)', (lang, href) => {
  const { c } = setup(lang);
  const a = screen.getByRole('link', { name: c.whatsapp });
  expect(a).toHaveAttribute('href', href);
  expect(a).toHaveAttribute('target', '_blank');
  expect(a).toHaveAttribute('rel', 'noopener noreferrer');
});

test('submitting sends nothing anywhere (local only) and stores nothing', async () => {
  const fetchSpy = vi.fn();
  vi.stubGlobal('fetch', fetchSpy);
  const beacon = vi.fn();
  Object.defineProperty(navigator, 'sendBeacon', { value: beacon, configurable: true, writable: true });
  const xhrOpen = vi.spyOn(XMLHttpRequest.prototype, 'open');
  const setItem = vi.spyOn(Storage.prototype, 'setItem');
  const { c } = setup();
  await fillValid(c);
  await user.click(screen.getByRole('button', { name: c.send }));
  expect(await screen.findByTestId('contact-sent')).toBeInTheDocument();
  expect(fetchSpy).not.toHaveBeenCalled();
  expect(beacon).not.toHaveBeenCalled();
  expect(xhrOpen).not.toHaveBeenCalled();
  expect(setItem).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
  delete (navigator as unknown as Record<string, unknown>).sendBeacon;
});

test('"send another" returns to an empty form focused on the first field', async () => {
  const { c } = setup();
  await fillValid(c);
  await user.click(screen.getByRole('button', { name: c.send }));
  await user.click(await screen.findByRole('button', { name: c.sentAgain }));
  expect(screen.queryByTestId('contact-sent')).toBeNull();
  expect(screen.getByLabelText(c.name)).toHaveValue('');
  expect(screen.getByLabelText(c.name)).toHaveFocus();
  expect(screen.getByLabelText(c.name)).not.toHaveAttribute('aria-invalid', 'true');
});

test('the sent burst is decorative', async () => {
  const { c } = setup();
  await fillValid(c);
  await user.click(screen.getByRole('button', { name: c.send }));
  const sent = await screen.findByTestId('contact-sent');
  sent.querySelectorAll('svg').forEach((s) => expect(s).toHaveAttribute('aria-hidden', 'true'));
});

describe('FinalCta', () => {
  test('ES CTAs', async () => {
    const t = translations.es;
    render(<FinalCta t={t} lang="es" />);
    expect(screen.getByRole('heading', { level: 2, name: t.finalCta.title })).toBeInTheDocument();
    expect(screen.getByText(t.finalCta.sub)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Comenzar gratis' })).toHaveAttribute('href', 'https://cimova.app/es/signup');
    const secondary = screen.getByRole('link', { name: 'Ver todas las apps' });
    expect(secondary).toHaveAttribute('href', '#soluciones');
    await user.click(secondary);
    expect(scrollToSection).toHaveBeenCalledWith('soluciones');
  });

  test('EN CTAs', () => {
    render(<FinalCta t={translations.en} lang="en" />);
    expect(screen.getByRole('link', { name: 'Start free trial' })).toHaveAttribute('href', 'https://cimova.app/signup');
    expect(screen.getByRole('link', { name: 'See all apps' })).toHaveAttribute('href', '#soluciones');
  });

  test('isotipo is rendered once, as the unmodified logo, with the glow wrapper decorative', () => {
    const { container } = render(<FinalCta t={translations.es} lang="es" />);
    expect(container.querySelectorAll('svg.logo--isotype')).toHaveLength(1);
    expect(container.querySelector('.final-cta__mark')).toBeInTheDocument();
    expect(container.querySelector('.peaks')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-halo]').length).toBeGreaterThan(0);
  });

  test('content stays in the DOM under reduced motion', () => {
    mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
    render(<FinalCta t={translations.es} lang="es" />);
    expect(screen.getByRole('link', { name: 'Comenzar gratis' })).toBeVisible();
  });
});

describe('fix round 1', () => {
  test('focus reaches the first invalid field only after its error semantics are in the DOM', async () => {
    const { c } = setup();
    const name = screen.getByLabelText(c.name);
    const seen: { invalid: string | null; description: string }[] = [];
    name.addEventListener('focus', () => {
      const ref = name.getAttribute('aria-describedby');
      seen.push({
        invalid: name.getAttribute('aria-invalid'),
        description: (ref && document.getElementById(ref)?.textContent) || '',
      });
    });
    await user.click(screen.getByRole('button', { name: c.send }));
    expect(seen).toHaveLength(1);
    expect(seen[0].invalid).toBe('true');
    expect(seen[0].description).toContain(c.errors.name);
    expect(name).toHaveFocus();
  });

  test('every [data-reveal] node is animated by exactly one useReveal (CTA and form each once)', () => {
    // useReveal hands its targets to ScrollTrigger.batch (one trigger per node).
    const batch = vi.spyOn(ScrollTrigger, 'batch');
    const { container } = render(<Contact t={translations.es} lang="es" />);
    const targets = batch.mock.calls.flatMap(([t]) => (Array.isArray(t) ? (t as Element[]) : [t as Element]));
    const all = Array.from(container.querySelectorAll('[data-reveal]'));
    expect(all.length).toBeGreaterThan(0);
    all.forEach((el) => expect(targets.filter((t) => t === el)).toHaveLength(1));
    expect(targets).toHaveLength(all.length);
    // The CTA's nodes and the form body belong to different scopes.
    const cta = container.querySelector('.final-cta')!;
    const body = container.querySelector('.contact__body')!;
    expect(cta.querySelectorAll('[data-reveal]').length).toBeGreaterThan(0);
    expect(body.querySelectorAll('[data-reveal]').length).toBeGreaterThan(0);
  });

  test('Enter in a field with invalid data shows errors and does not navigate', async () => {
    const { c } = setup();
    const form = document.querySelector('form')!;
    const submit = vi.fn((e: Event) => expect(e.defaultPrevented).toBe(false));
    let prevented: boolean | undefined;
    form.addEventListener('submit', (e) => {
      submit(e);
      queueMicrotask(() => (prevented = e.defaultPrevented));
    });
    await user.type(screen.getByLabelText(c.name), 'Test User{Enter}');
    expect(submit).toHaveBeenCalledTimes(1);
    await Promise.resolve();
    expect(prevented).toBe(true);
    expect(screen.getByLabelText(c.email)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByTestId('contact-sent')).toBeNull();
  });

  test('Enter in a field with valid data shows the sent state', async () => {
    const { c } = setup();
    await fillValid(c);
    await user.type(screen.getByLabelText(c.name), '{Enter}');
    expect(await screen.findByTestId('contact-sent')).toBeInTheDocument();
  });

  test('the form has no action or method (nothing can submit natively)', () => {
    setup();
    const form = document.querySelector('form')!;
    expect(form).not.toHaveAttribute('action');
    expect(form).not.toHaveAttribute('method');
  });

  test('industry option values line up with the dictionary labels (both languages)', () => {
    (['es', 'en'] as const).forEach((lang) => expect(INDUSTRY_KEYS).toHaveLength(translations[lang].contact.industries.length));
    expect(new Set(INDUSTRY_KEYS).size).toBe(INDUSTRY_KEYS.length);
    const { c } = setup();
    c.industries.forEach((label, i) => expect(screen.getByRole('option', { name: label })).toHaveValue(INDUSTRY_KEYS[i]));
  });
});
