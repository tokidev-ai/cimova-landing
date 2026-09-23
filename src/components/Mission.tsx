import { useRef, type MouseEvent } from 'react';
import type { Dict } from '../i18n';
import { clamp01, prefersReducedMotion, useScrollFx } from '../motion';
import { Reveal } from './Reveal';
import { Star } from './Star';

const spotlight = (e: MouseEvent<HTMLElement>) => {
  const el = e.currentTarget, b = el.getBoundingClientRect();
  el.style.setProperty('--mx', e.clientX - b.left + 'px');
  el.style.setProperty('--my', e.clientY - b.top + 'px');
};

export function Mission({ t }: { t: Dict }) {
  const quote = useRef<HTMLParagraphElement>(null);
  const words = t.mission.quote.split(' ');

  // Light the quote up word by word as it scrolls through the viewport;
  // the last four words settle into lilac.
  useScrollFx(() => {
    const el = quote.current;
    if (!el) return;
    const vh = innerHeight, rw = el.getBoundingClientRect();
    const spans = el.querySelectorAll<HTMLElement>('[data-w]');
    const p = prefersReducedMotion() ? 1 : clamp01((vh * 0.85 - rw.top) / (rw.height + vh * 0.35));
    const n = spans.length;
    spans.forEach((w, i) => {
      const o = clamp01(p * (n + 2) - i);
      w.style.opacity = String(0.16 + 0.84 * o);
      w.style.color = o > 0.98 && i >= n - 4 ? '#C4A6FF' : '';
    });
  }, [t]);

  return (
    <section id="mision" className="section mission">
      <div className="container">
        <Reveal className="kicker">
          <Star />
          {t.mission.kicker}
        </Reveal>
        <p ref={quote} className="mission-quote">
          {words.map((w, i) => (
            <span key={i} data-w="1">
              {w}
            </span>
          ))}
        </p>
        <Reveal className="kicker kicker-muted mission-vk">{t.mission.vk}</Reveal>
        <div className="values">
          {t.mission.values.map((v) => (
            <Reveal key={v.n} className="value-card" onMouseMove={spotlight}>
              <div className="value-top">
                <span className="value-n">{v.n}</span>
                <Star size={16} fill="rgba(196,166,255,.5)" />
              </div>
              <div>
                <h3>{v.title}</h3>
                <p>{v.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
