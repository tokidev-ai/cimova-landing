import { useEffect, type RefObject } from 'react';
import { prefersReducedMotion } from './motion';

/**
 * Pauses the endless decorative CSS animations (halo drift, star pulse/turn, light sweeps, CIMA rays, the
 * featured plan's spinning border, the CTA glow...) of a section while it is offscreen: the host gets
 * `data-offscreen="true"` and base.css sets `animation-play-state: paused` on everything inside it.
 *
 * One IntersectionObserver is shared by every host. No-op without IntersectionObserver (old browsers, jsdom
 * defaults to a stub that never reports) and under reduced motion (those animations are off anyway), so
 * nothing is ever paused by mistake: the attribute is only written from real intersection entries.
 */
export const OFFSCREEN_ATTR = 'data-offscreen';
/** Resume a little before the section scrolls in. */
const MARGIN = '200px 0px';

let observer: IntersectionObserver | null = null;
const hosts = new Set<Element>();

function sharedObserver(): IntersectionObserver {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) e.target.setAttribute(OFFSCREEN_ATTR, e.isIntersecting ? 'false' : 'true');
    },
    { rootMargin: MARGIN },
  );
  return observer;
}

export function observeAmbient(el: Element): () => void {
  if (typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) return () => {};
  const io = sharedObserver();
  hosts.add(el);
  io.observe(el);
  return () => {
    io.unobserve(el);
    hosts.delete(el);
    el.removeAttribute(OFFSCREEN_ATTR);
    if (hosts.size === 0) {
      io.disconnect();
      observer = null;
    }
  };
}

export function useAmbientPause(ref: RefObject<Element | null>): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return observeAmbient(el);
  }, [ref]);
}
