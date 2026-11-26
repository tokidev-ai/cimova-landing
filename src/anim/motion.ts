import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

export const NAV_OFFSET = 80;

// Make @gsap/react use this exact gsap instance, so context.revert() reaches our tweens
// (in tests, node_modules can otherwise resolve a second gsap copy).
gsap.registerPlugin(useGSAP);

export const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';
export const DESKTOP_QUERY = '(min-width: 1024px) and (pointer: fine)';

function matches(query: string): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
}

export function prefersReducedMotion(): boolean {
  return matches(REDUCED_QUERY);
}

/** Pointer-driven effects (magnetism, tilt, spotlight, pinned Features) only on desktop with a fine pointer. */
export function isDesktopPointer(): boolean {
  return matches(DESKTOP_QUERY);
}

let pluginsRegistered = false;
/** Registers ScrollTrigger exactly once. Safe to call from anywhere. */
export function registerGsap(): void {
  if (pluginsRegistered) return;
  gsap.registerPlugin(ScrollTrigger);
  pluginsRegistered = true;
}

let lenis: Lenis | null = null;
let tick: ((time: number) => void) | null = null;

/** Starts Lenis synced to ScrollTrigger. Returns null (and does nothing) under reduced motion. */
export function initSmoothScroll(): Lenis | null {
  if (prefersReducedMotion()) return null;
  registerGsap();
  if (lenis) return lenis;

  const instance = new Lenis();
  instance.on('scroll', ScrollTrigger.update);
  tick = (time: number) => instance.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  lenis = instance;
  return instance;
}

/** Tears Lenis down (effect cleanup / StrictMode re-mount). */
export function destroySmoothScroll(): void {
  if (tick) gsap.ticker.remove(tick);
  tick = null;
  lenis?.destroy();
  lenis = null;
}

export function getLenis(): Lenis | null {
  return lenis;
}

/** Scroll to an absolute document position: through Lenis when it runs, natively otherwise. */
export function scrollToY(top: number): void {
  const y = Math.max(0, Math.round(top));
  if (lenis) {
    lenis.scrollTo(y, { duration: 1.1 });
    return;
  }
  window.scrollTo({ top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

/** Scroll to a section id, clear of the floating nav. */
export function scrollToSection(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET);
  // A number, not the element: Lenis adds an element's scroll-margin-top (the nav clearance in base.css) itself.
  if (lenis) {
    lenis.scrollTo(top);
    return;
  }
  window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}
