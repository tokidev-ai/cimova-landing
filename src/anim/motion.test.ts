import { mockMatchMedia } from '../test/matchMedia';
import { readFileSync } from 'node:fs';
import { NAV_OFFSET, destroySmoothScroll, initSmoothScroll, isDesktopPointer, prefersReducedMotion, scrollToSection, scrollToY } from './motion';

test('reduced motion → no Lenis', () => {
  mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
  expect(prefersReducedMotion()).toBe(true);
  expect(initSmoothScroll()).toBeNull();
});

test('isDesktopPointer follows the desktop + fine pointer query', () => {
  expect(isDesktopPointer()).toBe(false);
  mockMatchMedia({ '(min-width: 1024px) and (pointer: fine)': true });
  expect(isDesktopPointer()).toBe(true);
});

test('scrollToY falls back to a native smooth window.scrollTo without Lenis', () => {
  scrollToY(1234.4);
  expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 1234, behavior: 'smooth' });
  scrollToY(-50);
  expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: 'smooth' });
});

test('scrollToSection falls back to window.scrollTo without Lenis', () => {
  mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
  const el = document.createElement('section');
  el.id = 'precios';
  document.body.appendChild(el);
  scrollToSection('precios');
  expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'auto' }));
  el.remove();
});

test('scrollToSection through Lenis targets a number, so the section scroll-margin is not added twice', () => {
  mockMatchMedia({});
  const lenis = initSmoothScroll()!;
  const spy = vi.spyOn(lenis, 'scrollTo').mockImplementation(() => {});
  const el = document.createElement('section');
  el.id = 'equipo';
  el.getBoundingClientRect = () => ({ top: 1500 }) as DOMRect;
  document.body.appendChild(el);
  scrollToSection('equipo');
  expect(spy).toHaveBeenCalledWith(1500 + window.scrollY - NAV_OFFSET);
  el.remove();
  destroySmoothScroll();
});

test('the CSS --nav-h token matches NAV_OFFSET', () => {
  const tokens = readFileSync('src/styles/tokens.css', 'utf8') // vitest runs from the project root;
  expect(tokens).toMatch(new RegExp(`--nav-h:\\s*${NAV_OFFSET}px;`));
});

test('native anchor jumps (a shared /#precios link) also clear the floating nav', () => {
  const base = readFileSync('src/styles/base.css', 'utf8');
  expect(base).toMatch(/section\[id\]\s*\{[^}]*scroll-margin-top:\s*var\(--nav-h\)/);
});
