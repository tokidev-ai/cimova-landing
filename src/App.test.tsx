import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { App } from './App';
import { getLenis, scrollToSection } from './anim/motion';
import { mockMatchMedia } from './test/matchMedia';

// ESM exports can't be spied directly, so the module is mocked around the real implementation.
vi.mock('./anim/motion', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./anim/motion')>()),
  scrollToSection: vi.fn(),
}));

let user: ReturnType<typeof userEvent.setup>;

beforeEach(() => {
  localStorage.clear();
  user = userEvent.setup();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.mocked(scrollToSection).mockClear();
});

test('ES default signup link', () => {
  render(<App />);
  expect(screen.getAllByRole('link', { name: 'Empieza gratis' })[0]).toHaveAttribute('href', 'https://cimova.app/es/signup');
});

test('switching to EN flips signup link prefix', async () => {
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'EN' }));
  expect(screen.getAllByRole('link', { name: 'Start free' })[0]).toHaveAttribute('href', 'https://cimova.app/signup');
  expect(document.documentElement.lang).toBe('en');
});

test('lang persisted', async () => {
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'EN' }));
  expect(localStorage.getItem('cimova-lang')).toBe('en');
});

test('stored lang is restored on load', () => {
  localStorage.setItem('cimova-lang', 'en');
  render(<App />);
  expect(screen.getByRole('button', { name: 'EN' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'ES' })).toHaveAttribute('aria-pressed', 'false');
});

test('localStorage throwing falls back to ES', async () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  render(<App />);
  expect(document.documentElement.lang).toBe('es');
  // and switching language still works when persisting is impossible
  await user.click(screen.getByRole('button', { name: 'EN' }));
  expect(document.documentElement.lang).toBe('en');
});

test('lang change refreshes ScrollTrigger', async () => {
  const spy = vi.spyOn(ScrollTrigger, 'refresh');
  render(<App />);
  spy.mockClear();
  await user.click(screen.getByRole('button', { name: 'EN' }));
  expect(spy).toHaveBeenCalled();
});

describe('web fonts settle the layout', () => {
  let restoreFonts: () => void;
  function stubFonts(ready: Promise<unknown> | null) {
    const desc = Object.getOwnPropertyDescriptor(document, 'fonts');
    Object.defineProperty(document, 'fonts', { configurable: true, value: ready ? { ready } : undefined });
    restoreFonts = () => {
      if (desc) Object.defineProperty(document, 'fonts', desc);
      else delete (document as { fonts?: unknown }).fonts;
    };
  }
  afterEach(() => restoreFonts?.());

  test('refreshes ScrollTrigger once document.fonts.ready resolves', async () => {
    let resolve!: () => void;
    stubFonts(new Promise<void>((r) => (resolve = r)));
    const spy = vi.spyOn(ScrollTrigger, 'refresh');
    render(<App />);
    spy.mockClear();
    await act(async () => {
      resolve();
      await Promise.resolve();
    });
    expect(spy).toHaveBeenCalledTimes(1);
  });

  test('does not refresh if unmounted before the fonts are ready', async () => {
    let resolve!: () => void;
    stubFonts(new Promise<void>((r) => (resolve = r)));
    const spy = vi.spyOn(ScrollTrigger, 'refresh');
    const { unmount } = render(<App />);
    unmount();
    spy.mockClear();
    await act(async () => {
      resolve();
      await Promise.resolve();
    });
    expect(spy).not.toHaveBeenCalled();
  });

  test('renders without the Font Loading API (jsdom)', () => {
    stubFonts(null); // no `document.fonts` at all
    expect(() => render(<App />)).not.toThrow();
  });
});

test('lang toggle is a pressed-state segmented control', async () => {
  render(<App />);
  expect(screen.getByRole('button', { name: 'ES' })).toHaveAttribute('aria-pressed', 'true');
  await user.click(screen.getByRole('button', { name: 'EN' }));
  expect(screen.getByRole('button', { name: 'EN' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'ES' })).toHaveAttribute('aria-pressed', 'false');
});

test('nav link scrolls to section and closes mobile menu', async () => {
  const spy = vi.mocked(scrollToSection);
  render(<App />);
  await user.click(screen.getByRole('button', { name: /menú/i }));
  await user.click(screen.getAllByRole('link', { name: 'Precios' })[0]);
  expect(spy).toHaveBeenCalledWith('precios');
  expect(screen.getByRole('button', { name: /menú/i })).toHaveAttribute('aria-expanded', 'false');
});

test('menu button toggles aria-expanded and Escape closes the menu', async () => {
  render(<App />);
  const burger = screen.getByRole('button', { name: 'Menú' });
  expect(burger).toHaveAttribute('aria-expanded', 'false');
  await user.click(burger);
  expect(screen.getByRole('button', { name: 'Cerrar menú' })).toHaveAttribute('aria-expanded', 'true');
  // Focus is inside the panel (not already on the burger), so the focus return below is real.
  const nav = screen.getByRole('navigation', { name: 'Secciones' });
  act(() => within(nav).getByRole('link', { name: 'Precios' }).focus());
  expect(burger).not.toHaveFocus();
  await user.keyboard('{Escape}');
  expect(screen.getByRole('button', { name: 'Menú' })).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByRole('button', { name: 'Menú' })).toHaveFocus();
});

test('Tab from the menu button moves into the opened panel (DOM order matches the visual order)', async () => {
  render(<App />);
  const burger = screen.getByRole('button', { name: 'Menú' });
  await user.click(burger);
  expect(burger).toHaveFocus();
  await user.tab();
  const nav = screen.getByRole('navigation', { name: 'Secciones' });
  expect(within(nav).getByRole('link', { name: 'Funciones' })).toHaveFocus();
});

test('a click outside the open menu closes it', async () => {
  render(<App />);
  const burger = screen.getByRole('button', { name: 'Menú' });
  await user.click(burger);
  // Clicks inside the header (e.g. the language toggle) keep it open.
  await user.click(screen.getByRole('button', { name: 'EN' }));
  expect(burger).toHaveAttribute('aria-expanded', 'true');
  await user.click(document.querySelector('main')!);
  expect(burger).toHaveAttribute('aria-expanded', 'false');
});

test('choosing a link in the open menu closes it and returns focus to the burger', async () => {
  render(<App />);
  const burger = screen.getByRole('button', { name: 'Menú' });
  await user.click(burger);
  const nav = screen.getByRole('navigation', { name: 'Secciones' });
  await user.click(within(nav).getByRole('link', { name: 'Equipo' }));
  expect(burger).toHaveAttribute('aria-expanded', 'false');
  expect(burger).toHaveFocus();
});

test('Hablemos jumps to the contact section', async () => {
  const spy = vi.mocked(scrollToSection);
  render(<App />);
  // Scoped to the header: the Business plan CTA in Pricing is a second "Hablemos" link.
  const header = document.querySelector<HTMLElement>('header.nav')!;
  await user.click(within(header).getByRole('link', { name: 'Hablemos' }));
  expect(spy).toHaveBeenCalledWith('contacto');
});

test('logo link goes back to the top', async () => {
  const spy = vi.mocked(scrollToSection);
  render(<App />);
  await user.click(screen.getAllByRole('link', { name: 'Cimova — ir al inicio' })[0]);
  expect(spy).toHaveBeenCalledWith('top');
});

describe('nav morph', () => {
  afterEach(() => {
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
  });

  test('nav morphs into a pill after 40px of scroll', async () => {
    const { container } = render(<App />);
    const header = container.querySelector('header')!;
    const bg = header.querySelector<HTMLElement>('.nav__bg')!;
    expect(header).toHaveAttribute('data-scrolled', 'false');
    // First paint is instant: the wide bar has a transparent background.
    expect(Number(gsap.getProperty(bg, 'opacity'))).toBe(0);
    Object.defineProperty(window, 'scrollY', { value: 120, configurable: true });
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(header).toHaveAttribute('data-scrolled', 'true');
    // GSAP tweens the pill in (0.4 s): the background fades in and the header gains its floating inset.
    await waitFor(() => expect(Number(gsap.getProperty(bg, 'opacity'))).toBe(1), { timeout: 2000 });
    expect(header.style.paddingTop).toBe('12px');
  });
});

test('scroll-spy marks the active section link', () => {
  const create = vi.spyOn(ScrollTrigger, 'create');
  render(<App />);
  const precios = document.getElementById('precios');
  const cfg = create.mock.calls.map(([c]) => c).find((c) => c.trigger === precios && c.onToggle);
  expect(cfg?.onToggle).toBeTypeOf('function');
  act(() => {
    cfg!.onToggle!({ isActive: true } as ScrollTrigger);
  });
  const nav = screen.getByRole('navigation', { name: 'Secciones' });
  expect(within(nav).getByRole('link', { name: 'Precios' })).toHaveAttribute('aria-current', 'location');
  expect(within(nav).getByRole('link', { name: 'Equipo' })).not.toHaveAttribute('aria-current');
});

test('with motion, Lenis runs (positive control for the reduced-motion test below)', () => {
  const { unmount } = render(<App />);
  expect(getLenis()).not.toBeNull();
  expect(document.documentElement.classList.contains('lenis')).toBe(true);
  unmount();
  expect(getLenis()).toBeNull();
});

test('reduced motion: no smooth scroll, app still renders and works', async () => {
  mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'EN' }));
  expect(screen.getAllByRole('link', { name: 'Start free' })[0]).toBeInTheDocument();
  expect(getLenis()).toBeNull();
  expect(document.documentElement.classList.contains('lenis')).toBe(false);
});

test('sections in spec order', () => {
  const { container } = render(<App />);
  expect([...container.querySelectorAll('main > section')].map((s) => s.id)).toEqual([
    'top',
    'por-que',
    'funciones',
    'cima',
    'soluciones',
    'precios',
    'equipo',
    'contacto',
  ]);
});

describe('footer', () => {
  test('ES links are language-prefixed, legal links are not', () => {
    render(<App />);
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('link', { name: 'CIMA (IA por WhatsApp)' })).toHaveAttribute('href', 'https://cimova.app/es/cima');
    expect(within(footer).getByRole('link', { name: 'Política de privacidad' })).toHaveAttribute('href', 'https://cimova.app/privacy');
    expect(within(footer).getByRole('link', { name: 'Términos de servicio' })).toHaveAttribute('href', 'https://cimova.app/terms');
    expect(within(footer).getByRole('link', { name: 'Soporte' })).toHaveAttribute(
      'href',
      `https://wa.me/17039289235?text=${encodeURIComponent('Hola, necesito soporte con mi cuenta de ADEC Nova.')}`,
    );
    expect(within(footer).getByText('© 2026 ADEC Nova LLC. Todos los derechos reservados.')).toBeInTheDocument();
  });

  test('EN links drop the /es prefix and legal links stay unprefixed', async () => {
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'EN' }));
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('link', { name: 'CIMA (AI on WhatsApp)' })).toHaveAttribute('href', 'https://cimova.app/cima');
    expect(within(footer).getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', 'https://cimova.app/privacy');
    expect(within(footer).getByRole('link', { name: 'Terms of Service' })).toHaveAttribute('href', 'https://cimova.app/terms');
    expect(within(footer).getByRole('link', { name: 'Support' })).toHaveAttribute(
      'href',
      `https://wa.me/17039289235?text=${encodeURIComponent('Hi, I need support with my ADEC Nova account.')}`,
    );
  });

  test('in-page footer links scroll to their section', async () => {
    const spy = vi.mocked(scrollToSection);
    render(<App />);
    const footer = screen.getByRole('contentinfo');
    await user.click(within(footer).getByRole('link', { name: 'Por qué CIMOVA' }));
    expect(spy).toHaveBeenCalledWith('por-que');
    await user.click(within(footer).getByRole('link', { name: 'Precios' }));
    expect(spy).toHaveBeenCalledWith('precios');
  });
});

describe('cookie banner', () => {
  test('hides after reject and remembers it', async () => {
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Rechazar' }));
    expect(screen.queryByRole('button', { name: 'Rechazar' })).toBeNull();
    expect(localStorage.getItem('cimova-cookies')).toBe('rejected');
  });

  test('accept is remembered', async () => {
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Aceptar' }));
    expect(screen.queryByRole('button', { name: 'Aceptar' })).toBeNull();
    expect(localStorage.getItem('cimova-cookies')).toBe('accepted');
  });

  test.each(['accepted', 'rejected'])('does not show again once %s', (decision) => {
    localStorage.setItem('cimova-cookies', decision);
    render(<App />);
    expect(screen.queryByRole('button', { name: 'Aceptar' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Rechazar' })).toBeNull();
  });

  test('is localized', async () => {
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'EN' }));
    expect(screen.getByRole('button', { name: 'Accept' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reject' })).toBeInTheDocument();
  });

  test('blocked storage: still shows, and dismissing still hides it', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Rechazar' }));
    expect(screen.queryByRole('button', { name: 'Rechazar' })).toBeNull();
  });
});
