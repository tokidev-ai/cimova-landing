import { buildChatSchedule } from './chatSchedule';

test('schedule (defaults: gap 700, typing 900)', () => {
  const s = buildChatSchedule(['client', 'cima', 'client']);
  expect(s[0]).toEqual({ showTypingAt: null, showAt: 0 });
  expect(s[1]).toEqual({ showTypingAt: 700, showAt: 1600 });
  expect(s[2]).toEqual({ showTypingAt: null, showAt: 2300 });
});

test('custom gap and typing durations', () => {
  const s = buildChatSchedule(['client', 'cima', 'cima'], { gapMs: 500, typingMs: 300 });
  expect(s).toEqual([
    { showTypingAt: null, showAt: 0 },
    { showTypingAt: 500, showAt: 800 },
    { showTypingAt: 1300, showAt: 1600 },
  ]);
});

test('a single option falls back to the other default', () => {
  expect(buildChatSchedule(['client', 'cima'], { typingMs: 100 })[1]).toEqual({ showTypingAt: 700, showAt: 800 });
  expect(buildChatSchedule(['client', 'cima'], { gapMs: 0 })[1]).toEqual({ showTypingAt: 0, showAt: 900 });
});

test('all-client conversation never shows typing', () => {
  const s = buildChatSchedule(['client', 'client', 'client']);
  expect(s.map((m) => m.showTypingAt)).toEqual([null, null, null]);
  expect(s.map((m) => m.showAt)).toEqual([0, 700, 1400]);
});

test('the first message is shown at 0 even when CIMA speaks first', () => {
  expect(buildChatSchedule(['cima', 'client'])[0]).toEqual({ showTypingAt: null, showAt: 0 });
});

test('empty conversation gives an empty schedule', () => {
  expect(buildChatSchedule([])).toEqual([]);
});
