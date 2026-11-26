import { act, render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { CHAT_BOOKED_DELAY_MS, CHAT_START_DELAY_MS } from '../../anim/chatSchedule';
import { translations } from '../../i18n';
import { mockMatchMedia } from '../../test/matchMedia';
import { CHAT } from '../../data/mock';
import { ChatMock, chatKey } from './ChatMock';

const REDUCED = { '(prefers-reduced-motion: reduce)': true };
const advance = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

// Default schedule: client 0, cima typing 700 / show 1600, client 2300, cima typing 3000 / show 3900,
// client 4600, cima typing 5300 / show 6200 (all offset by the start delay).
const T = CHAT_START_DELAY_MS;
const LAST = T + 6200;

afterEach(() => {
  vi.useRealTimers();
});

test('reduced motion shows whole conversation + booked state', () => {
  mockMatchMedia(REDUCED);
  render(<ChatMock t={translations.es} play={false} />);
  expect(screen.getAllByTestId('chat-msg')).toHaveLength(6);
  expect(screen.getByTestId('chat-booked')).toBeInTheDocument();
});

test.each(['es', 'en'] as const)('reduced motion renders every CHAT line in %s', (lang) => {
  mockMatchMedia(REDUCED);
  render(<ChatMock t={translations[lang]} play={false} />);
  const shown = screen.getAllByTestId('chat-msg').map((m) => m.textContent ?? '');
  translations[lang].cima.messages.forEach((line, i) => expect(shown[i]).toContain(line));
  expect(screen.getByText(translations[lang].cima.chat.booked)).toBeInTheDocument();
  expect(screen.getByText(translations[lang].cima.chat.status)).toBeInTheDocument();
});

test('reduced motion starts no timers', () => {
  mockMatchMedia(REDUCED);
  vi.useFakeTimers();
  render(<ChatMock t={translations.es} play />);
  expect(vi.getTimerCount()).toBe(0);
});

test('header, encryption note (Hugeicons lock, not the emoji) and timestamps', () => {
  mockMatchMedia(REDUCED);
  const { container } = render(<ChatMock t={translations.es} play={false} />);
  expect(screen.getByText('CIMA · Bella Studio')).toBeInTheDocument();
  expect(screen.getByText(translations.es.cima.chat.today)).toBeInTheDocument();
  const note = screen.getByText(translations.es.cima.chat.encrypted);
  expect(note.textContent).not.toContain('🔒');
  expect(note.parentElement?.querySelector('svg')).not.toBeNull();
  expect(screen.getAllByText('2:11')).toHaveLength(2);
  expect(screen.getByRole('log')).toHaveAttribute('aria-live', 'off');
  expect(screen.getByRole('log')).toHaveAccessibleName('CIMA · Bella Studio');
  // The avatar is a Nova star (gradient svg), never an <img>.
  expect(container.querySelector('img')).toBeNull();
  expect(container.querySelector('.chat__avatar svg.nova')).not.toBeNull();
});

test('without play nothing is revealed yet (not reduced motion)', () => {
  render(<ChatMock t={translations.es} play={false} />);
  expect(screen.queryAllByTestId('chat-msg')).toHaveLength(0);
  expect(screen.queryByTestId('chat-booked')).toBeNull();
});

test('messages appear progressively, typing dots precede CIMA, booked only at the end', () => {
  vi.useFakeTimers();
  render(<ChatMock t={translations.es} play />);
  const count = () => screen.queryAllByTestId('chat-msg').length;

  advance(T - 1);
  expect(count()).toBe(0);
  advance(1);
  expect(count()).toBe(1);

  // CIMA's first reply: dots first, then the message.
  advance(700 - 1);
  expect(screen.queryByTestId('chat-typing')).toBeNull();
  advance(1);
  expect(screen.getByTestId('chat-typing')).toHaveAttribute('aria-hidden', 'true');
  expect(screen.getByText(translations.es.cima.chat.typing)).toBeInTheDocument();
  expect(count()).toBe(1);
  advance(900);
  expect(count()).toBe(2);
  expect(screen.queryByTestId('chat-typing')).toBeNull();
  expect(screen.getByText(translations.es.cima.chat.status)).toBeInTheDocument();

  // Client messages come without dots.
  advance(700);
  expect(count()).toBe(3);
  expect(screen.queryByTestId('chat-typing')).toBeNull();

  advance(LAST - (T + 2300) - 1);
  expect(count()).toBe(5);
  expect(screen.queryByTestId('chat-booked')).toBeNull();
  advance(1);
  expect(count()).toBe(6);
  expect(screen.queryByTestId('chat-booked')).toBeNull();
  advance(CHAT_BOOKED_DELAY_MS);
  expect(screen.getByTestId('chat-booked')).toBeInTheDocument();
  expect(vi.getTimerCount()).toBe(0);
});

test('unmounting clears every pending timer', () => {
  vi.useFakeTimers();
  const { unmount } = render(<ChatMock t={translations.es} play />);
  advance(T + 1000);
  expect(vi.getTimerCount()).toBeGreaterThan(0);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});

test('play going back to false clears the timers', () => {
  vi.useFakeTimers();
  const { rerender } = render(<ChatMock t={translations.es} play />);
  expect(vi.getTimerCount()).toBeGreaterThan(0);
  rerender(<ChatMock t={translations.es} play={false} />);
  expect(vi.getTimerCount()).toBe(0);
});

test('plays once: a re-render while playing does not restart the sequence', () => {
  vi.useFakeTimers();
  const { rerender } = render(<ChatMock t={translations.es} play />);
  advance(T + 2000);
  const before = screen.getAllByTestId('chat-msg').length;
  rerender(<ChatMock t={translations.es} play />);
  expect(screen.getAllByTestId('chat-msg')).toHaveLength(before);
  advance(10000);
  expect(screen.getAllByTestId('chat-msg')).toHaveLength(6);
  expect(screen.getByTestId('chat-booked')).toBeInTheDocument();
});

test('switching language mid-play keeps the progress and swaps the text; after it ends everything stays', () => {
  vi.useFakeTimers();
  const { rerender } = render(<ChatMock t={translations.es} play />);
  advance(T + 2400);
  expect(screen.getAllByTestId('chat-msg')).toHaveLength(3);
  rerender(<ChatMock t={translations.en} play />);
  expect(screen.getAllByTestId('chat-msg')).toHaveLength(3);
  expect(screen.getByText(translations.en.cima.messages[0])).toBeInTheDocument();
  advance(10000);
  expect(screen.getAllByTestId('chat-msg')).toHaveLength(6);
  rerender(<ChatMock t={translations.es} play />);
  expect(screen.getAllByTestId('chat-msg')).toHaveLength(6);
  expect(screen.getByTestId('chat-booked')).toBeInTheDocument();
  expect(vi.getTimerCount()).toBe(0);
});

test('plays fully under StrictMode (effects mount twice)', () => {
  vi.useFakeTimers();
  render(
    <StrictMode>
      <ChatMock t={translations.es} play />
    </StrictMode>,
  );
  advance(10000);
  expect(screen.getAllByTestId('chat-msg')).toHaveLength(6);
  expect(screen.getByTestId('chat-booked')).toBeInTheDocument();
});

test('never scrolls the page: no scrollIntoView on the page', () => {
  const spy = vi.fn();
  Object.defineProperty(Element.prototype, 'scrollIntoView', { value: spy, configurable: true, writable: true });
  onTestFinished(() => {
    delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
  });
  vi.useFakeTimers();
  render(<ChatMock t={translations.es} play />);
  advance(10000);
  expect(spy).not.toHaveBeenCalled();
});

test('every chat line has a unique stable key', () => {
  expect(new Set(CHAT.map(chatKey)).size).toBe(CHAT.length);
});
