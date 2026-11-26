import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion, registerGsap } from '../../anim/motion';
import { useAmbientPause } from '../../anim/useAmbientPause';
import { useReveal } from '../../anim/useReveal';
import { appUrl } from '../../config';
import type { Dict, Lang } from '../../i18n';
import { Halos } from '../brand/Halos';
import { NovaStar } from '../brand/NovaStar';
import { ChatMock } from '../mockups/ChatMock';
import { Button } from '../ui/Button';
import { Kicker } from '../ui/Kicker';
import './cima.css';

interface CimaProps {
  t: Dict;
  lang: Lang;
}

/** Share of the phone that must be on screen before the chat starts. */
const PLAY_AT = 0.4;
/** Safety net: if the scroll trigger has not started the chat this long after mount, start it anyway. */
export const CIMA_FALLBACK_MS = 7000;

export function Cima({ t, lang }: CimaProps) {
  const root = useRef<HTMLElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const [play, setPlay] = useState(false);
  const c = t.cima;

  // Content is visible in CSS by default; the hook only writes GSAP from-states (no-op under reduced motion).
  useReveal(root, { stagger: 0.09 });

  // Endless decorative CSS animations pause while the section is offscreen.
  useAmbientPause(root);

  // The chat starts exactly once, whichever of these fires first: the scroll trigger (40% of the phone in
  // view), the safety timeout, or an immediate start if the trigger cannot be created. Under reduced motion
  // none of this runs: ChatMock shows the finished conversation by itself.
  const started = useRef(false);
  const fallback = useRef<ReturnType<typeof setTimeout> | null>(null);
  const start = () => {
    if (started.current) return;
    started.current = true;
    if (fallback.current !== null) clearTimeout(fallback.current);
    fallback.current = null;
    setPlay(true);
  };

  useGSAP(
    () => {
      const el = phone.current;
      if (!el || prefersReducedMotion()) return;
      try {
        registerGsap();
        // ScrollTrigger can call back synchronously while it is being created, so the trigger arrives as an argument.
        const go = (self: ScrollTrigger) => {
          start();
          self.kill();
        };
        ScrollTrigger.create({
          trigger: el,
          // The phone's top edge sits (40% of its height) above the viewport's bottom edge.
          start: () => `top bottom-=${Math.round(Math.min(el.offsetHeight * PLAY_AT, window.innerHeight * 0.6))}`,
          once: true,
          invalidateOnRefresh: true,
          onEnter: go,
          // Arriving from below (page opened already scrolled past the phone) must start it too.
          onEnterBack: go,
        });
      } catch (err) {
        console.warn('CIMA chat: scroll trigger unavailable, starting the chat now.', err);
        start();
      }
    },
    { scope: root },
  );

  useEffect(() => {
    if (started.current || prefersReducedMotion()) return;
    fallback.current = setTimeout(start, CIMA_FALLBACK_MS);
    return () => {
      if (fallback.current !== null) clearTimeout(fallback.current);
      fallback.current = null;
    };
    // `start` only touches refs and a state setter: it is stable in effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section id="cima" ref={root} className="cima">
      <div className="cima__bg" aria-hidden="true">
        <Halos variant="section" />
      </div>

      <div className="container cima__grid">
        <div className="cima__copy">
          <div data-reveal>
            <Kicker>{c.kicker}</Kicker>
          </div>
          <h2 className="cima__title" data-reveal>
            {c.title}
          </h2>
          <p className="cima__text" data-reveal>
            {c.text}
          </p>
          <ul className="cima__points">
            {c.points.map((point) => (
              <li key={point} className="cima__point" data-reveal>
                <span className="cima__point-star">
                  <NovaStar size={16} />
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <div className="cima__ctas" data-reveal>
            <Button href={appUrl(lang, '/signup')} variant="primary" size="lg">
              {c.ctaPrimary}
            </Button>
            <Button href={appUrl(lang, '/cima')} variant="ghost" size="lg">
              {c.ctaSecondary}
            </Button>
          </div>
        </div>

        <div className="cima__stage" data-reveal>
          <div className="cima__light" aria-hidden="true">
            <span className="cima__rays">
              <span className="cima__rays-spin" />
            </span>
            <span className="cima__glow" />
            <span className="cima__star cima__star--a">
              <NovaStar size={26} glow />
            </span>
            <span className="cima__star cima__star--b">
              <NovaStar size={16} glow />
            </span>
            <span className="cima__star cima__star--c">
              <NovaStar size={20} glow />
            </span>
          </div>
          <div className="cima__float">
            <div ref={phone} className="cima__phone">
              <ChatMock t={t} play={play} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
