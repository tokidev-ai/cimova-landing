import { useEffect, useRef, type PointerEvent, type RefObject } from 'react';
import { isDesktopPointer, prefersReducedMotion } from './motion';

export interface PointerFxOptions {
  /** Max tilt in degrees (writes `--rx` / `--ry`). Omit for spotlight only. */
  tilt?: number;
}

/**
 * Cursor spotlight (+ optional 3D tilt) for a card, only on a desktop fine pointer and never
 * under reduced motion. Handlers go on a STABLE outer element (so the hit area doesn't move
 * while it tilts); the values are written to `target` as CSS variables, at most once per frame:
 * `--mx` / `--my` (px, relative to the outer element), `--rx` / `--ry` (deg) and `[data-spot]`.
 * `target` may be the same element or an inner wrapper (keeps transforms off GSAP-animated nodes).
 */
export function usePointerFx<T extends HTMLElement>(target: RefObject<T | null>, { tilt = 0 }: PointerFxOptions = {}) {
  const frame = useRef(0);
  const pending = useRef<{ x: number; y: number; el: HTMLElement } | null>(null);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      pending.current = null;
    },
    [],
  );

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion() || !isDesktopPointer()) return;
    pending.current = { x: e.clientX, y: e.clientY, el: e.currentTarget };
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const node = target.current;
      const p = pending.current;
      if (!node || !p) return;
      const r = p.el.getBoundingClientRect();
      const dx = p.x - r.left;
      const dy = p.y - r.top;
      node.style.setProperty('--mx', `${Math.round(dx)}px`);
      node.style.setProperty('--my', `${Math.round(dy)}px`);
      if (tilt > 0 && r.width > 0 && r.height > 0) {
        // -1..1 from the card centre; the top edge tips away (positive rotateX), the left edge tips left.
        const nx = Math.max(-1, Math.min(1, (dx / r.width) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, (dy / r.height) * 2 - 1));
        node.style.setProperty('--rx', `${+(-ny * tilt).toFixed(2)}deg`);
        node.style.setProperty('--ry', `${+(nx * tilt).toFixed(2)}deg`);
      }
      node.dataset.spot = '';
    });
  };

  const onPointerLeave = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    pending.current = null;
    const node = target.current;
    if (!node) return;
    delete node.dataset.spot;
    if (tilt > 0) {
      node.style.setProperty('--rx', '0deg');
      node.style.setProperty('--ry', '0deg');
    }
  };

  return { onPointerMove, onPointerLeave };
}
