import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { StrictMode } from 'react';
import { translations } from '../../i18n';
import { mockMatchMedia } from '../../test/matchMedia';
import { Features } from './Features';

const DESKTOP = '(min-width: 1024px) and (pointer: fine)';
const REDUCED = '(prefers-reduced-motion: reduce)';
const SHORT = '(max-height: 559.98px)';

afterEach(() => {
  vi.restoreAllMocks();
  vi.mocked(window.scrollTo).mockClear();
});

/** A fake pin trigger: jsdom has no layout, so the real one would report 0..0. */
function fakeTrigger(start = 1000, end = 4000) {
  return { start, end, progress: 0, kill: vi.fn(), refresh: vi.fn() } as unknown as ScrollTrigger & {
    kill: ReturnType<typeof vi.fn>;
  };
}

/** Captures the config of the pin trigger (the one with `pin`); other triggers get a harmless fake. */
function capturePin(st = fakeTrigger()) {
  const create = vi.spyOn(ScrollTrigger, 'create').mockImplementation((vars) => {
    if (vars.pin) return st;
    return { kill() {} } as ScrollTrigger;
  });
  const pinCalls = () => create.mock.calls.filter(([v]) => v.pin).map(([v]) => v);
  return { create, st, pinCalls };
}

/** matchMedia whose answers can change at runtime, firing `change` listeners like a real browser. */
function liveMatchMedia(initial: Record<string, boolean>) {
  const state = { ...initial };
  const listeners = new Map<string, Set<(e: MediaQueryListEvent) => void>>();
  window.matchMedia = (query: string): MediaQueryList => {
    const set = listeners.get(query) ?? new Set();
    listeners.set(query, set);
    return {
      get matches() {
        return state[query] ?? false;
      },
      media: query,
      onchange: null,
      addListener: (fn: (e: MediaQueryListEvent) => void) => set.add(fn),
      removeListener: (fn: (e: MediaQueryListEvent) => void) => set.delete(fn),
      addEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) => set.add(fn),
      removeEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) => set.delete(fn),
      dispatchEvent: () => false,
    } as unknown as MediaQueryList;
  };
  return {
    set(query: string, value: boolean) {
      state[query] = value;
      act(() => {
        listeners.get(query)?.forEach((fn) => fn({ matches: value, media: query } as MediaQueryListEvent));
      });
    },
    count: () => [...listeners.values()].reduce((n, s) => n + s.size, 0),
  };
}

describe('stacked mode', () => {
  test('stacked layout on touch/narrow', () => {
    render(<Features t={translations.es} />);
    expect(screen.getAllByTestId('feature-panel')).toHaveLength(3);
    expect(screen.queryByRole('tablist')).toBeNull();
  });

  test('reduced motion on desktop still stacks', () => {
    mockMatchMedia({ [DESKTOP]: true, [REDUCED]: true });
    const create = vi.spyOn(ScrollTrigger, 'create');
    render(<Features t={translations.es} />);
    expect(screen.getAllByTestId('feature-panel')).toHaveLength(3);
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(create.mock.calls.filter(([v]) => v.pin)).toHaveLength(0);
  });

  test('is the #funciones section: kicker, h2, and one h3 per feature with its mockup', () => {
    const { container } = render(<Features t={translations.es} />);
    expect(container.querySelector('section')).toHaveAttribute('id', 'funciones');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(translations.es.features.title);
    expect(screen.getByText('QUÉ INCLUYE')).toBeInTheDocument();
    const panels = screen.getAllByTestId('feature-panel');
    panels.forEach((panel, i) => {
      const item = translations.es.features.items[i];
      expect(within(panel).getByRole('heading', { level: 3 })).toHaveTextContent(item.title);
      expect(within(panel).getByText(item.text)).toBeInTheDocument();
    });
    expect(panels[0].querySelector('[data-mock="clients"]')).not.toBeNull();
    expect(panels[1].querySelector('[data-mock="bookings"]')).not.toBeNull();
    expect(panels[2].querySelector('[data-mock="payments"]')).not.toBeNull();
  });

  test('EN copy', () => {
    render(<Features t={translations.en} />);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Everything your business needs, done right.');
    expect(screen.getByRole('heading', { level: 3, name: 'Manage your clients' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Online bookings 24/7' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Track every payment' })).toBeInTheDocument();
  });
});

describe('pinned mode', () => {
  beforeEach(() => mockMatchMedia({ [DESKTOP]: true }));

  test('pinned layout on desktop exposes tabs', () => {
    capturePin();
    render(<Features t={translations.es} />);
    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(screen.getByRole('tab', { name: 'Clientes' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryAllByTestId('feature-panel')).toHaveLength(0);
  });

  test('only the active feature is visible, also after a StrictMode re-mount', () => {
    capturePin();
    render(
      <StrictMode>
        <Features t={translations.es} />
      </StrictMode>,
    );
    const panels = [...document.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
    const visibility = (p: HTMLElement) =>
      [p.querySelector<HTMLElement>('.fx-copy')!, p.querySelector<HTMLElement>('.fx-mock')!].map((el) => el.style.visibility);
    expect(visibility(panels[0])).toEqual(['inherit', 'inherit']);
    expect(visibility(panels[1])).toEqual(['hidden', 'hidden']);
    expect(visibility(panels[2])).toEqual(['hidden', 'hidden']);
  });

  test('the pin trigger: pinned for three screens, scrubbed', () => {
    const { pinCalls } = capturePin();
    render(<Features t={translations.es} />);
    expect(pinCalls()).toHaveLength(1);
    const vars = pinCalls()[0];
    expect(vars.pin).toBe(true);
    expect(vars.start).toBe('top top');
    expect(vars.end).toBe('+=300%');
    expect(vars.scrub).toBe(0.6);
    expect(vars.anticipatePin).toBe(1);
    expect(vars.invalidateOnRefresh).toBe(true);
    expect(vars.onUpdate).toBeTypeOf('function');
  });

  test('tabs and panels are wired for assistive tech, with a roving tabindex', () => {
    capturePin();
    render(<Features t={translations.es} />);
    const tablist = screen.getByRole('tablist');
    expect(tablist).toHaveAttribute('aria-label', 'Funciones');
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map((t) => t.textContent)).toEqual(['Clientes', 'Reservas', 'Pagos']);
    expect(tabs.map((t) => t.getAttribute('tabindex'))).toEqual(['0', '-1', '-1']);

    const panels = document.querySelectorAll('[role="tabpanel"]');
    expect(panels).toHaveLength(3);
    tabs.forEach((tab, i) => {
      const panel = document.getElementById(tab.getAttribute('aria-controls')!);
      expect(panel).toBe(panels[i]);
      expect(panel).toHaveAttribute('aria-labelledby', tab.id);
    });
    // Only the active panel is exposed: the others are hidden from AT and out of the tab order.
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1);
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName('Clientes');
    expect(panels[1]).toHaveAttribute('aria-hidden', 'true');
    expect(panels[1]).toHaveAttribute('inert');
    expect(panels[0]).not.toHaveAttribute('inert');
  });

  test('scroll progress selects the matching tab and panel', () => {
    const { pinCalls } = capturePin();
    render(<Features t={translations.es} />);
    const { onUpdate } = pinCalls()[0];
    act(() => onUpdate!({ progress: 0.5 } as ScrollTrigger));
    expect(screen.getByRole('tab', { name: 'Reservas' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Clientes' })).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName('Reservas');
    expect(screen.getAllByRole('tab').map((t) => t.getAttribute('tabindex'))).toEqual(['-1', '0', '-1']);
    act(() => onUpdate!({ progress: 0.95 } as ScrollTrigger));
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName('Pagos');
  });

  test('clicking a tab scrolls to the middle of its stretch of the pin', async () => {
    capturePin(fakeTrigger(1000, 4000));
    const user = userEvent.setup();
    render(<Features t={translations.es} />);
    await user.click(screen.getByRole('tab', { name: 'Pagos' }));
    // 1000 + 3000 * 2.5 / 3
    expect(window.scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ top: 3500 }));
    await user.click(screen.getByRole('tab', { name: 'Clientes' }));
    expect(window.scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ top: 1500 }));
  });

  test('arrow keys, Home and End move focus between tabs and scroll there', async () => {
    capturePin(fakeTrigger(1000, 4000));
    const user = userEvent.setup();
    render(<Features t={translations.es} />);
    const [clients, bookings, payments] = screen.getAllByRole('tab');
    act(() => clients.focus());

    await user.keyboard('{ArrowRight}');
    expect(bookings).toHaveFocus();
    expect(window.scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ top: 2500 }));

    await user.keyboard('{End}');
    expect(payments).toHaveFocus();
    expect(window.scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ top: 3500 }));

    await user.keyboard('{ArrowRight}'); // wraps around
    expect(clients).toHaveFocus();
    expect(window.scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ top: 1500 }));

    await user.keyboard('{ArrowLeft}'); // wraps back
    expect(payments).toHaveFocus();

    await user.keyboard('{Home}');
    expect(clients).toHaveFocus();
    expect(window.scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ top: 1500 }));
  });

  test('Enter on a focused tab scrolls like a click', async () => {
    capturePin(fakeTrigger(0, 3000));
    const user = userEvent.setup();
    render(<Features t={translations.es} />);
    act(() => screen.getByRole('tab', { name: 'Reservas' }).focus());
    await user.keyboard('{Enter}');
    expect(window.scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ top: 1500 }));
  });

  test('shows the scroll hint', () => {
    capturePin();
    render(<Features t={translations.es} />);
    expect(screen.getByText('Sigue bajando')).toBeInTheDocument();
  });

  test('EN copy', () => {
    capturePin();
    render(<Features t={translations.en} />);
    expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual(['Clients', 'Bookings', 'Payments']);
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-label', 'Features');
    expect(screen.getByText('Keep scrolling')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Manage your clients' })).toBeInTheDocument();
  });

  test('switching language keeps the pin and the current feature', () => {
    const { pinCalls } = capturePin();
    const { rerender } = render(<Features t={translations.es} />);
    act(() => pinCalls()[0].onUpdate!({ progress: 0.5 } as ScrollTrigger));
    rerender(<Features t={translations.en} />);
    expect(pinCalls()).toHaveLength(1);
    expect(screen.getByRole('tab', { name: 'Bookings' })).toHaveAttribute('aria-selected', 'true');
  });

  test('if the pin cannot be created, all three features are shown stacked', () => {
    vi.spyOn(ScrollTrigger, 'create').mockImplementation((vars) => {
      if (vars.pin) throw new Error('boom');
      return { kill() {} } as ScrollTrigger;
    });
    render(<Features t={translations.es} />);
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.getAllByTestId('feature-panel')).toHaveLength(3);
  });

  test('when the focused panel goes inert, focus moves to the incoming panel without scrolling', () => {
    const { pinCalls } = capturePin();
    render(<Features t={translations.es} />);
    const panels = [...document.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
    act(() => panels[0].focus());
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    act(() => pinCalls()[0].onUpdate!({ progress: 0.5 } as ScrollTrigger));
    expect(panels[1]).toHaveFocus();
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  test('a focused tab keeps focus when scrolling changes the feature', () => {
    const { pinCalls } = capturePin();
    render(<Features t={translations.es} />);
    const tab = screen.getByRole('tab', { name: 'Clientes' });
    act(() => tab.focus());
    act(() => pinCalls()[0].onUpdate!({ progress: 0.5 } as ScrollTrigger));
    expect(tab).toHaveFocus();
  });

  test('the payments mockup remounts (so its numbers count again) each time its panel becomes active', () => {
    const { pinCalls } = capturePin();
    render(<Features t={translations.es} />);
    const payments = () => document.querySelector('[data-mock="payments"]');
    const clients = () => document.querySelector('[data-mock="clients"]');
    const before = payments();
    const clientsBefore = clients();
    expect(before).not.toBeNull();
    act(() => pinCalls()[0].onUpdate!({ progress: 0.95 } as ScrollTrigger));
    const after = payments();
    expect(after).not.toBe(before);
    // Leaving a panel does not remount it (no flicker while it fades out).
    act(() => pinCalls()[0].onUpdate!({ progress: 0.5 } as ScrollTrigger));
    expect(payments()).toBe(after);
    expect(clients()).toBe(clientsBefore);
  });

  test('unmounting kills the pin', () => {
    const { st } = capturePin();
    const { unmount } = render(<Features t={translations.es} />);
    unmount();
    expect(st.kill).toHaveBeenCalled();
  });
});

describe('mode switching', () => {
  test('crossing the breakpoint swaps modes, reverts the pin and refreshes ScrollTrigger', () => {
    const mm = liveMatchMedia({ [DESKTOP]: true });
    const { st, pinCalls } = capturePin();
    const refresh = vi.spyOn(ScrollTrigger, 'refresh').mockImplementation(() => {});
    render(<Features t={translations.es} />);
    expect(screen.getAllByRole('tab')).toHaveLength(3);
    refresh.mockClear();

    mm.set(DESKTOP, false);
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.getAllByTestId('feature-panel')).toHaveLength(3);
    expect(st.kill).toHaveBeenCalled();
    expect(refresh).toHaveBeenCalled();

    refresh.mockClear();
    mm.set(DESKTOP, true);
    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(pinCalls()).toHaveLength(2);
    expect(refresh).toHaveBeenCalled();
  });

  test('turning on reduced motion drops the pin', () => {
    const mm = liveMatchMedia({ [DESKTOP]: true });
    const { st } = capturePin();
    vi.spyOn(ScrollTrigger, 'refresh').mockImplementation(() => {});
    render(<Features t={translations.es} />);
    mm.set(REDUCED, true);
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(st.kill).toHaveBeenCalled();
  });

  test('a short desktop window (< 560px tall) stacks instead of pinning, live', () => {
    const mm = liveMatchMedia({ [DESKTOP]: true, [SHORT]: true });
    const { pinCalls } = capturePin();
    vi.spyOn(ScrollTrigger, 'refresh').mockImplementation(() => {});
    render(<Features t={translations.es} />);
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(pinCalls()).toHaveLength(0);
    mm.set(SHORT, false);
    expect(screen.getAllByRole('tab')).toHaveLength(3);
  });

  test('no subgrid support: stacks instead of pinning', () => {
    mockMatchMedia({ [DESKTOP]: true });
    const supports = vi.spyOn(CSS, 'supports').mockImplementation((...args: string[]) => !args.join(' ').includes('subgrid'));
    const { pinCalls } = capturePin();
    render(<Features t={translations.es} />);
    expect(supports).toHaveBeenCalled();
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(pinCalls()).toHaveLength(0);
  });

  test('media listeners are removed on unmount', () => {
    const mm = liveMatchMedia({});
    const { unmount } = render(<Features t={translations.es} />);
    expect(mm.count()).toBeGreaterThan(0);
    unmount();
    expect(mm.count()).toBe(0);
  });
});
