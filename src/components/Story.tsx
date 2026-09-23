import { useRef } from 'react';
import type { Dict } from '../i18n';
import { clamp01, prefersReducedMotion, useScrollFx } from '../motion';
import { Reveal } from './Reveal';
import { Star } from './Star';

export function Story({ t }: { t: Dict }) {
  const tl = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);

  useScrollFx(() => {
    if (!tl.current || !fill.current) return;
    const rt = tl.current.getBoundingClientRect();
    const p = prefersReducedMotion() ? 1 : clamp01((innerHeight * 0.6 - rt.top) / rt.height);
    fill.current.style.height = `calc(${p * 100}% - ${p * 16}px)`;
  });

  return (
    <section id="historia" className="section">
      <div className="story-grid">
        <div className="story-head">
          <Reveal className="kicker">
            <Star />
            {t.story.kicker}
          </Reveal>
          <Reveal as="h2" delay={100} className="h2">
            {t.story.title}
          </Reveal>
        </div>
        <div ref={tl} className="timeline">
          <div className="timeline-track" />
          <div ref={fill} className="timeline-fill" />
          <div className="timeline-steps">
            {t.story.steps.map((s) => (
              <Reveal key={s.k} className="timeline-step">
                <div className="timeline-dot" />
                <div className="timeline-k">{s.k}</div>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
