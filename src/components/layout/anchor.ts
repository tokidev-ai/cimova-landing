import type { MouseEvent } from 'react';
import { scrollToSection } from '../../anim/motion';

/**
 * Click handler for in-page `#section` links: keeps the real href (open in new tab, copy link)
 * but scrolls through Lenis / the offset-aware fallback instead of the browser's instant jump.
 * Modified clicks (cmd/ctrl/shift/middle) are left to the browser.
 */
export function goToSection(id: string, after?: () => void) {
  return (e: MouseEvent<HTMLElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    after?.();
    scrollToSection(id);
  };
}
