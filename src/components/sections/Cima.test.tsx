import { act, render, screen } from '@testing-library/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CHAT_START_DELAY_MS } from '../../anim/chatSchedule';
import { translations } from '../../i18n';
import { mockMatchMedia } from '../../test/matchMedia';
import { Cima, CIMA_FALLBACK_MS } from './Cima';

/** The chat's own trigger (useReveal's per-node triggers also go through ScrollTrigger.create). */
const isChat = (v: ScrollTrigger.StaticVars) => (v.trigger as Element | undefined)?.classList?.contains('cima__phone') ?? false;

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

test('CTAs (EN)', () => {
  render(<Cima t={translations.en} lang="en" />);
  expect(screen.getByRole('link', { name: 'Learn more' })).toHaveAttribute('href', 'https://cimova.app/cima');
  expect(screen.getByRole('link', { name: 'Get CIMA for your business' })).toHaveAttribute(
    'href',
    'https://cimova.app/signup',
  );
});

test('CTAs (ES) carry the /es prefix', () => {
  render(<Cima t={translations.es} lang="es" />);
  expect(screen.getByRole('link', { name: 'Conoce más' })).toHaveAttribute('href', 'https://cimova.app/es/cima');
  expect(screen.getByRole('link', { name: 'Quiero a CIMA en mi negocio' })).toHaveAttribute(
    'href',
    'https://cimova.app/es/signup',
  );
});

test('is the #cima section: kicker, one h2, text and three bullets', () => {
  const { container } = render(<Cima t={translations.es} lang="es" />);
  expect(container.querySelector('section')).toHaveAttribute('id', 'cima');
  expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(translations.es.cima.title);
  expect(screen.getByText('ASISTENTE IA')).toBeInTheDocument();
  expect(screen.getByText(translations.es.cima.text)).toBeInTheDocument();
  const bullets = screen.getAllByRole('listitem');
  expect(bullets.map((b) => b.textContent)).toEqual(translations.es.cima.points);
  bullets.forEach((b) => expect(b.querySelector('svg.nova')).not.toBeNull());
});

test('reduced motion: the whole chat is visible without any scroll trigger', () => {
  mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
  const create = vi.spyOn(ScrollTrigger, 'create');
  render(<Cima t={translations.en} lang="en" />);
  expect(screen.getAllByTestId('chat-msg')).toHaveLength(6);
  expect(screen.getByTestId('chat-booked')).toBeInTheDocument();
  expect(create.mock.calls.filter(([v]) => v.onEnter)).toHaveLength(0);
});

test('the chat is empty until the scroll trigger fires, then plays once', () => {
  vi.useFakeTimers();
  // jsdom has no layout, so the real trigger would fire on creation: capture its config instead.
  const create = vi.spyOn(ScrollTrigger, 'create').mockImplementation(() => ({ kill() {} }) as ScrollTrigger);
  render(<Cima t={translations.en} lang="en" />);
  expect(screen.queryAllByTestId('chat-msg')).toHaveLength(0);

  // (useReveal creates per-node triggers too: pick the one that starts the chat.)
  const calls = create.mock.calls.filter(([v]) => isChat(v));
  expect(calls).toHaveLength(1);
  const vars = calls[0][0];
  expect(vars.once).toBe(true);
  act(() => vars.onEnter?.({ kill() {} } as ScrollTrigger));
  act(() => void vi.advanceTimersByTime(12000));
  expect(screen.getAllByTestId('chat-msg')).toHaveLength(6);
  expect(screen.getByTestId('chat-booked')).toBeInTheDocument();
});

describe('fallback when ScrollTrigger never fires', () => {
  const noTrigger = () => vi.spyOn(ScrollTrigger, 'create').mockImplementation(() => ({ kill() {} }) as ScrollTrigger);
  const advance = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

  test('the chat still plays once the safety timeout passes', () => {
    vi.useFakeTimers();
    noTrigger();
    render(<Cima t={translations.en} lang="en" />);
    advance(CIMA_FALLBACK_MS - 1);
    expect(screen.queryAllByTestId('chat-msg')).toHaveLength(0);
    advance(1); // the fallback fires and sets `play`; ChatMock then schedules its own timers
    advance(CHAT_START_DELAY_MS + 100);
    expect(screen.getAllByTestId('chat-msg').length).toBeGreaterThan(0);
    advance(12000);
    expect(screen.getAllByTestId('chat-msg')).toHaveLength(6);
    expect(screen.getByTestId('chat-booked')).toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(0);
  });

  test('when the trigger fires first, the fallback is cancelled and does not restart playback', () => {
    vi.useFakeTimers();
    const create = noTrigger();
    render(<Cima t={translations.en} lang="en" />);
    const vars = create.mock.calls.find(([v]) => isChat(v))![0];
    act(() => vars.onEnter?.({ kill() {} } as ScrollTrigger));
    advance(12000);
    expect(screen.getAllByTestId('chat-msg')).toHaveLength(6);
    expect(vi.getTimerCount()).toBe(0); // fallback timeout was cleared when the trigger fired
    advance(CIMA_FALLBACK_MS * 2);
    expect(screen.getAllByTestId('chat-msg')).toHaveLength(6);
  });

  test('a second trigger callback does not double-start', () => {
    vi.useFakeTimers();
    const create = noTrigger();
    render(<Cima t={translations.en} lang="en" />);
    const vars = create.mock.calls.find(([v]) => isChat(v))![0];
    act(() => vars.onEnter?.({ kill() {} } as ScrollTrigger));
    advance(2000);
    const before = screen.getAllByTestId('chat-msg').length;
    act(() => vars.onEnterBack?.({ kill() {} } as ScrollTrigger));
    expect(screen.getAllByTestId('chat-msg')).toHaveLength(before);
  });

  test('if ScrollTrigger.create throws, the chat plays immediately', () => {
    vi.useFakeTimers();
    // (useReveal's per-node triggers also call create: only the chat trigger throws.)
    vi.spyOn(ScrollTrigger, 'create').mockImplementation((vars) => {
      if (isChat(vars)) throw new Error('boom');
      return { kill() {} } as ScrollTrigger;
    });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<Cima t={translations.en} lang="en" />);
    // The failure is reported, not swallowed.
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('CIMA'), expect.any(Error));
    advance(CHAT_START_DELAY_MS + 100);
    expect(screen.getAllByTestId('chat-msg').length).toBeGreaterThan(0);
  });

  test('is unmounted cleanly: no timer left behind', () => {
    vi.useFakeTimers();
    noTrigger();
    const { unmount } = render(<Cima t={translations.en} lang="en" />);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  test('reduced motion starts no fallback timer', () => {
    mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
    vi.useFakeTimers();
    render(<Cima t={translations.en} lang="en" />);
    expect(vi.getTimerCount()).toBe(0);
  });
});
