import { useEffect, useLayoutEffect, useRef, type DependencyList } from 'react';

export const STAR_PATH = 'M50 0C54 36 64 46 100 50C64 54 54 64 50 100C46 64 36 54 0 50C36 46 46 36 50 0Z';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const easeInOutCubic = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);

// One shared, rAF-throttled scroll/resize listener that drives every scroll effect.
type Fx = () => void;
const effects = new Set<Fx>();
let ticking = false;
const runAll = () => effects.forEach((fn) => fn());
const onScroll = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    runAll();
  });
};

/** Runs `fn` now, on every scroll frame and on resize. Re-runs when deps change. */
export function useScrollFx(fn: Fx, deps: DependencyList = []) {
  const ref = useRef(fn);
  ref.current = fn;
  useLayoutEffect(() => {
    ref.current();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => {
    const cb = () => ref.current();
    if (effects.size === 0) {
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', runAll);
    }
    effects.add(cb);
    return () => {
      effects.delete(cb);
      if (effects.size === 0) {
        removeEventListener('scroll', onScroll);
        removeEventListener('resize', runAll);
      }
    };
  }, []);
}

// Fade-up-on-enter: elements with the `rv` class start hidden (see styles.css)
// and get `rv-in` once they scroll into view.
let io: IntersectionObserver | null = null;
const getIO = () =>
  (io ??= new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('rv-in');
          io!.unobserve(e.target);
        }
      }),
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  ));

export function useReveal<T extends Element>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.classList.add('rv-in');
      return;
    }
    const obs = getIO();
    obs.observe(el);
    return () => obs.unobserve(el);
  }, []);
  return ref;
}

/** Smooth-scrolls to a section id, leaving room for the fixed nav. */
export const scrollToId = (id: string) => (e?: { preventDefault(): void }) => {
  e?.preventDefault();
  const el = document.getElementById(id);
  if (!el) return;
  window.scrollTo({
    top: el.getBoundingClientRect().top + scrollY - (id === 'top' ? 0 : 60),
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });
};
