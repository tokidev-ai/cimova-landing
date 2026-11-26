import {
  ArrowLeft01Icon,
  Call02Icon,
  SquareLock01Icon,
  Mic01Icon,
  SmileIcon,
  Tick02Icon,
  Video01Icon,
} from '@hugeicons/core-free-icons';
import { useLayoutEffect, useEffect, useRef, useState } from 'react';
import { CHAT_BOOKED_DELAY_MS, CHAT_START_DELAY_MS, buildChatSchedule } from '../../anim/chatSchedule';
import { prefersReducedMotion } from '../../anim/motion';
import { CHAT } from '../../data/mock';
import type { Dict } from '../../i18n';
import { NovaStar } from '../brand/NovaStar';
import { Icon } from '../ui/Icon';
import './chatmock.css';

interface ChatMockProps {
  t: Dict;
  /** false -> true starts the conversation (once). Under reduced motion everything is shown from the start. */
  play: boolean;
}

/** Stable React key for a chat line (speaker + time is unique in CHAT; ChatMock.test.tsx checks it). */
export function chatKey(m: { side: string; time: string }): string {
  return `${m.side}-${m.time}`;
}

const SCHEDULE = buildChatSchedule(CHAT.map((m) => m.side));

/**
 * WhatsApp-style phone with CIMA booking an appointment.
 * Progress lives in `shown` / `typing` / `booked`; the copy always comes from `t`, so a language
 * switch mid-play (or after) swaps the text without touching the progress.
 */
export function ChatMock({ t, play }: ChatMockProps) {
  const c = t.cima.chat;
  const [reduced] = useState(prefersReducedMotion);
  const [shown, setShown] = useState(reduced ? CHAT.length : 0);
  const [typing, setTyping] = useState<number | null>(null);
  const [booked, setBooked] = useState(reduced);
  const finished = useRef(reduced);
  const list = useRef<HTMLDivElement>(null);

  // Sequence: plays once. The effect only depends on `play`, never on the language or the progress.
  useEffect(() => {
    if (reduced || !play || finished.current) return;
    setShown(0);
    setTyping(null);
    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, fn: () => void) => timers.push(setTimeout(fn, CHAT_START_DELAY_MS + ms));

    SCHEDULE.forEach((step, i) => {
      if (step.showTypingAt !== null) at(step.showTypingAt, () => setTyping(i));
      at(step.showAt, () => {
        setTyping(null);
        setShown(i + 1);
      });
    });
    const end = SCHEDULE.length ? SCHEDULE[SCHEDULE.length - 1].showAt : 0;
    at(end + CHAT_BOOKED_DELAY_MS, () => {
      finished.current = true;
      setBooked(true);
    });

    return () => timers.forEach(clearTimeout);
  }, [play, reduced]);

  // Keep the newest line in view by scrolling the device's own list (never the page).
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const top = el.scrollHeight - el.clientHeight;
    if (!reduced && typeof el.scrollTo === 'function') el.scrollTo({ top, behavior: 'smooth' });
    else el.scrollTop = top;
  }, [shown, typing, booked, reduced]);

  return (
    <div className="chat">
      <div className="chat__screen">
        <span className="chat__island" aria-hidden="true" />
        <header className="chat__header">
          <Icon icon={ArrowLeft01Icon} size={22} className="chat__back" />
          <span className="chat__avatar" aria-hidden="true">
            <NovaStar size={20} solid className="chat__avatar-star" />
          </span>
          <div className="chat__who">
            <span className="chat__name">{c.header}</span>
            <span className={`chat__status${typing !== null ? ' chat__status--typing' : ''}`}>
              {typing !== null ? c.typing : c.status}
            </span>
          </div>
          <span className="chat__actions" aria-hidden="true">
            <Icon icon={Video01Icon} size={20} />
            <Icon icon={Call02Icon} size={19} />
          </span>
        </header>

        <div className="chat__list" ref={list} role="log" aria-live="off" aria-label={c.header}>
          <div className="chat__flow">
            <p className="chat__day">
              <span>{c.today}</span>
            </p>
            <p className="chat__note">
              <Icon icon={SquareLock01Icon} size={13} />
              <span>{c.encrypted}</span>
            </p>

            {CHAT.slice(0, shown).map((m, i) => (
              <div key={chatKey(m)} className={`bubble bubble--${m.side}`} data-testid="chat-msg">
                <p className="bubble__text">{t.cima.messages[i]}</p>
                <span className="bubble__time">{m.time}</span>
              </div>
            ))}

            {typing !== null && (
              <div className="bubble bubble--cima bubble--typing" data-testid="chat-typing" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
            )}

            {booked && (
              <p className="chat__booked" data-testid="chat-booked">
                <span className="chat__booked-tick">
                  <Icon icon={Tick02Icon} size={14} />
                </span>
                <span>{c.booked}</span>
                <NovaStar size={14} glow />
              </p>
            )}
          </div>
        </div>

        <div className="chat__input" aria-hidden="true">
          <Icon icon={SmileIcon} size={20} className="chat__input-icon" />
          <span className="chat__field">{c.placeholder}</span>
          <span className="chat__mic">
            <Icon icon={Mic01Icon} size={18} />
          </span>
        </div>
      </div>
    </div>
  );
}
