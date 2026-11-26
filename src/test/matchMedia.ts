const original = window.matchMedia;

/**
 * Make `window.matchMedia` report `matches` per query from `map` (default false).
 * Restored automatically after each test.
 */
export function mockMatchMedia(map: Record<string, boolean>): void {
  window.matchMedia = (query: string): MediaQueryList => ({
    matches: map[query] ?? false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}

afterEach(() => {
  window.matchMedia = original;
});
