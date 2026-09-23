import { useRef } from 'react';
import type { Dict } from '../i18n';
import { clamp01, easeInOutCubic, prefersReducedMotion, useScrollFx } from '../motion';
import { Star } from './Star';

/** Scroll-pinned scene: "CIMA" + "NOVA" merge into "CIMOVΛ" and the star appears. */
export function Concept({ t }: { t: Dict }) {
  const section = useRef<HTMLElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const a = useRef<HTMLSpanElement>(null);
  const gap = useRef<HTMLSpanElement>(null);
  const n = useRef<HTMLSpanElement>(null);
  const a2 = useRef<HTMLSpanElement>(null);
  const lam = useRef<HTMLSpanElement>(null);
  const star = useRef<HTMLSpanElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);

  useScrollFx(() => {
    const c = section.current;
    if (!c || !a.current || !gap.current || !n.current || !a2.current || !lam.current || !star.current || !labels.current || !tag.current || !glow.current) return;
    const rc = c.getBoundingClientRect();
    const p = prefersReducedMotion() ? 1 : clamp01(-rc.top / (rc.height - innerHeight));
    const m = easeInOutCubic(clamp01((p - 0.08) / 0.42));
    const s = clamp01((p - 0.5) / 0.2);
    const tg = clamp01((p - 0.68) / 0.2);
    a.current.style.maxWidth = 0.8 * (1 - m) + 'em';
    a.current.style.opacity = String(1 - m);
    n.current.style.maxWidth = 0.85 * (1 - m) + 'em';
    n.current.style.opacity = String(1 - m);
    gap.current.style.width = 0.3 * (1 - m) + 'em';
    a2.current.style.opacity = String(1 - s);
    lam.current.style.opacity = String(s);
    star.current.style.opacity = String(s);
    star.current.style.transform = `translate(-50%, ${(1 - s) * 40}%) scale(${s}) rotate(${(1 - s) * -180}deg)`;
    labels.current.style.opacity = String(1 - m * 1.2);
    labels.current.style.transform = `translateY(${m * 30}px)`;
    tag.current.style.opacity = String(tg);
    tag.current.style.transform = `translateY(${(1 - tg) * 24}px)`;
    glow.current.style.opacity = String(Math.max(m * 0.4, s));
    glow.current.style.transform = `translate(-50%,-50%) scale(${0.7 + s * 0.4})`;
  });

  return (
    <section ref={section} className="concept">
      <div className="concept-stage">
        <div ref={glow} className="concept-glow" />
        <div className="kicker concept-kicker">
          <Star />
          {t.concept.kicker}
        </div>
        <div className="concept-word" aria-label="CIMA + NOVA = CIMOVA">
          <span>CIM</span>
          <span ref={a} className="concept-a">A</span>
          <span ref={gap} className="concept-gap" />
          <span ref={n} className="concept-n">N</span>
          <span className="lilac">OV</span>
          <span className="concept-last">
            <span ref={a2} className="lilac">A</span>
            <span ref={lam} className="concept-lambda">Λ</span>
            <span ref={star} className="concept-star">
              <Star size="100%" fill="#FFFFFF" />
            </span>
          </span>
        </div>
        <div ref={labels} className="concept-labels">
          <div className="concept-label-l">
            <div className="concept-label-k">CIMA →</div>
            <div className="concept-label-b">{t.concept.l1}</div>
          </div>
          <div>
            <div className="concept-label-k lilac">← NOVA</div>
            <div className="concept-label-b">{t.concept.l2}</div>
          </div>
        </div>
        <div ref={tag} className="concept-tag">
          <div className="concept-tag-t">= {t.concept.tag}</div>
          <div className="concept-tag-s">{t.concept.tagSub}</div>
        </div>
      </div>
    </section>
  );
}
