import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useRef } from 'react';
import { prefersReducedMotion, registerGsap } from '../../anim/motion';

export function formatNumber(value: number, prefix = ''): string {
  return `${prefix}${Math.round(value).toLocaleString('en-US')}`;
}

interface CountUpProps {
  value: number;
  prefix?: string;
  className?: string;
}

/**
 * Counts from 0 to `value` once when scrolled into view. The final value is always the
 * rendered markup (SSR / no JS / reduced motion / hidden tab panels never show "$0"):
 * the zero state is only written when the scroll trigger actually starts the tween.
 */
export function CountUp({ value, prefix = '', className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const final = formatNumber(value, prefix);

  useGSAP(
    () => {
      const node = ref.current?.firstChild;
      if (prefersReducedMotion() || !node) return;
      registerGsap();
      const counter = { n: 0 };
      gsap.to(counter, {
        n: value,
        duration: 1.6,
        ease: 'power2.out',
        scrollTrigger: { trigger: ref.current, start: 'top 90%', once: true },
        onStart: () => {
          node.nodeValue = formatNumber(0, prefix);
        },
        onUpdate: () => {
          node.nodeValue = formatNumber(counter.n, prefix);
        },
        onComplete: () => {
          node.nodeValue = final;
        },
      });
    },
    { scope: ref, dependencies: [value, prefix], revertOnUpdate: true },
  );

  return (
    <span ref={ref} className={`count-up${className ? ` ${className}` : ''}`}>
      {final}
    </span>
  );
}
