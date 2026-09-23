import { useRef } from 'react';
import type { Dict } from '../i18n';
import { SHOW_STARFIELD } from '../config';
import { clamp01, prefersReducedMotion, scrollToId, useScrollFx } from '../motion';
import { HeroArt } from './HeroArt';
import { Reveal } from './Reveal';
import { Starfield } from './Starfield';

export function Hero({ t }: { t: Dict }) {
  const hero = useRef<HTMLElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const m1 = useRef<SVGGElement>(null);
  const m2 = useRef<SVGGElement>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useScrollFx(() => {
    if (prefersReducedMotion()) return;
    const y = scrollY, vh = innerHeight;
    if (m1.current) m1.current.style.transform = `translateY(${y * 0.22}px)`;
    if (m2.current) m2.current.style.transform = `translateY(${y * 0.1}px)`;
    if (text.current && y < vh * 1.2) {
      text.current.style.transform = `translateY(${y * 0.35}px)`;
      text.current.style.opacity = String(clamp01(1 - y / (vh * 0.7)));
    }
  });

  return (
    <header
      id="top"
      ref={hero}
      className="hero"
      onMouseMove={(e) => {
        pointer.current.x = e.clientX / innerWidth - 0.5;
        pointer.current.y = e.clientY / innerHeight - 0.5;
      }}
    >
      {SHOW_STARFIELD && <Starfield host={hero} pointer={pointer} />}
      <div className="hero-blob hero-blob-1" />
      <div className="hero-blob hero-blob-2" />
      <HeroArt m1={m1} m2={m2} />
      <div ref={text} className="hero-text">
        <Reveal className="hero-eyebrow">
          <span className="hero-eyebrow-dot" />
          {t.hero.eyebrow}
        </Reveal>
        <Reveal as="h1" delay={120} className="hero-title">
          {t.hero.t1} <span className="grad-text">{t.hero.t2}</span>
        </Reveal>
        <Reveal as="p" delay={260} className="hero-sub">
          {t.hero.sub}
        </Reveal>
        <Reveal delay={400} className="hero-ctas">
          <a href="#historia" onClick={scrollToId('historia')} className="btn-primary">
            {t.hero.c1} <span>↓</span>
          </a>
          <a href="#contacto" onClick={scrollToId('contacto')} className="btn-ghost">
            {t.hero.c2}
          </a>
        </Reveal>
      </div>
    </header>
  );
}
