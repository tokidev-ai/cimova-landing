import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { RefObject } from 'react';
import { prefersReducedMotion, registerGsap } from './motion';

export interface RevealOptions {
  selector?: string;
  stagger?: number;
  y?: number;
}

/** Where a node's own top must reach before it rises in. */
export const REVEAL_START = 'top 88%';

/**
 * Fade/rise of each `[data-reveal]` child of `scope` when that node ITSELF reaches ~88% of the viewport (once),
 * so tall stacked sections (phones) reveal card by card instead of finishing offscreen. Nodes that enter
 * within the same short interval are batched and keep a stagger.
 * Content is visible by default in CSS: GSAP sets the from-state, so no-JS and reduced-motion users never get
 * hidden content (this hook is a no-op for them).
 */
export function useReveal(scope: RefObject<HTMLElement | null>, opts: RevealOptions = {}): void {
  const { selector = '[data-reveal]', stagger = 0.08, y = 28 } = opts;

  useGSAP(
    (_context, contextSafe) => {
      if (prefersReducedMotion() || !scope.current) return;
      registerGsap();
      const targets = gsap.utils.toArray<HTMLElement>(selector, scope.current);
      if (targets.length === 0) return;
      gsap.set(targets, { y, opacity: 0 });
      const reveal = contextSafe!((batch: Element[]) => {
        gsap.to(batch, {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          stagger,
          overwrite: true,
          clearProps: 'opacity,transform',
        });
      });
      ScrollTrigger.batch(targets, {
        start: REVEAL_START,
        // Active until the page bottom, so a page loaded already scrolled past a node still reveals it.
        end: 'max',
        once: true,
        interval: 0.12,
        onEnter: reveal,
      });
    },
    { scope, dependencies: [selector, stagger, y], revertOnUpdate: true },
  );
}
