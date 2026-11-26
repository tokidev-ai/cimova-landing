export type ChatSide = 'client' | 'cima';

export interface ChatStep {
  /** ms at which CIMA's typing dots appear (null for client messages and the first message). */
  showTypingAt: number | null;
  /** ms at which the message itself appears. */
  showAt: number;
}

export interface ChatScheduleOptions {
  /** Pause between the previous message and the next step (default 700). */
  gapMs?: number;
  /** How long CIMA "types" before her message lands (default 900). */
  typingMs?: number;
}

/** Wait after `play` flips on before the first message lands. */
export const CHAT_START_DELAY_MS = 350;
/** Wait after the last message before the "Booked" pill appears. */
export const CHAT_BOOKED_DELAY_MS = 600;

/**
 * Pure timeline for the animated chat. The first message lands at 0; every next one waits `gapMs`,
 * and a CIMA message first shows the typing dots for `typingMs`.
 */
export function buildChatSchedule(from: ChatSide[], opts: ChatScheduleOptions = {}): ChatStep[] {
  const { gapMs = 700, typingMs = 900 } = opts;
  let t = 0;
  return from.map((side, i) => {
    if (i === 0) return { showTypingAt: null, showAt: 0 };
    t += gapMs;
    let showTypingAt: number | null = null;
    if (side === 'cima') {
      showTypingAt = t;
      t += typingMs;
    }
    return { showTypingAt, showAt: t };
  });
}
