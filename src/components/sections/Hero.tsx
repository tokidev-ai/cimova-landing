import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ArrowDown01Icon } from '@hugeicons/core-free-icons';
import { useRef } from 'react';
import { prefersReducedMotion, registerGsap } from '../../anim/motion';
import { useAmbientPause } from '../../anim/useAmbientPause';
import { appUrl, type SectionId } from '../../config';
import type { Dict, Lang } from '../../i18n';
import { Halos } from '../brand/Halos';
import { NovaStar } from '../brand/NovaStar';
import { Peaks } from '../brand/Peaks';
import { Sparkles } from '../brand/Sparkles';
import { goToSection } from '../layout/anchor';
import { BookingsMock } from '../mockups/BookingsMock';
import { OverviewMock } from '../mockups/OverviewMock';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Kicker } from '../ui/Kicker';
import './hero.css';

interface HeroProps {
  t: Dict;
  lang: Lang;
}

/** Where the secondary CTA leads (typed against SECTION_IDS). */
const FEATURES_ID: SectionId = 'funciones';

/** Peaks parallax (y in SVG user units): back layer stays, the nearer ones pull away faster. */
const PEAK_PARALLAX: Record<'back' | 'mid' | 'front', number> = { back: 0, mid: -40, front: -80 };

/**
 * The H1 as word spans (so GSAP can stagger them). `accent` is rendered in the brand gradient;
 * whatever follows it in the title (the closing period) rides on the accent's last word.
 * Each word carries its own trailing space (`white-space: pre`), so the animated spans never have
 * loose text-node siblings that a tween could reorder.
 */
function Headline({ title, accent }: { title: string; accent: string }) {
  const at = title.indexOf(accent);
  if (at < 0) return <>{title}</>;

  const before = title.slice(0, at).split(/\s+/).filter(Boolean);
  const inside = accent.split(/\s+/).filter(Boolean);
  const after = title.slice(at + accent.length).trim();

  return (
    <>
      {before.map((w, i) => (
        <span key={`b${i}`} className="hero__word" data-hero-item>{`${w} `}</span>
      ))}
      <span className="text-grad hero__accent">
        {inside.map((w, i) => {
          const last = i === inside.length - 1;
          return (
            <span key={`a${i}`} className="hero__word" data-hero-item>
              {last ? w : `${w} `}
              {last && after && <span className="hero__punct">{after}</span>}
            </span>
          );
        })}
      </span>
    </>
  );
}

export function Hero({ t, lang }: HeroProps) {
  const root = useRef<HTMLElement>(null);
  const h = t.hero;

  // Endless decorative CSS animations pause while the section is offscreen.
  useAmbientPause(root);

  // Load timeline + scroll parallax. Content is visible in CSS by default: GSAP only writes the
  // from-states, so reduced motion (which returns early) and no-JS never see hidden content.
  useGSAP(
    () => {
      const scope = root.current;
      if (!scope || prefersReducedMotion()) return;
      registerGsap();

      const pick = <T extends Element = HTMLElement>(selector: string) => gsap.utils.toArray<T>(selector, scope);
      const halos = pick('[data-hero="halos"] .halos');
      const layers = (['back', 'mid', 'front'] as const).map((name) => ({
        name,
        el: scope.querySelector<SVGGElement>(`[data-peak-layer="${name}"]`),
      }));
      const peakEls = layers.flatMap((l) => (l.el ? [l.el] : []));
      const items = pick('[data-hero-item]');
      const [bookings] = pick('[data-hero="bookings"]');
      const [overview] = pick('[data-hero="overview"]');
      const [float] = pick('[data-hero="float"]');
      const [glow] = pick('[data-hero="glow"]');

      // ---- Load sequence (~2 s) ----
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      if (halos.length) tl.from(halos, { opacity: 0, scale: 0.88, duration: 0.6, ease: 'power2.out' }, 0);
      if (peakEls.length) tl.from(peakEls, { yPercent: 32, opacity: 0, duration: 0.9, stagger: 0.12 }, 0.15);
      if (items.length) {
        tl.from(items, { y: 26, opacity: 0, duration: 0.75, stagger: 0.06, clearProps: 'opacity,transform' }, 0.5);
      }
      if (glow) tl.from(glow, { opacity: 0, scale: 0.8, duration: 1.1, ease: 'power2.out' }, 0.6);
      if (bookings) {
        tl.from(
          bookings,
          {
            rotateX: 12,
            y: 40,
            opacity: 0,
            transformPerspective: 1200,
            transformOrigin: '50% 100%',
            duration: 0.9,
            clearProps: 'opacity,transform',
          },
          0.65,
        );
      }
      if (overview) {
        tl.from(overview, { y: 36, opacity: 0, scale: 0.94, duration: 0.8, clearProps: 'opacity,transform' }, 0.95);
      }

      // The Overview card hovers once it has landed: ±8 px, 4 s per loop (paused until then).
      if (float) {
        const hover = gsap.to(float, {
          keyframes: [
            { y: -8, duration: 1, ease: 'sine.inOut' },
            { y: 8, duration: 2, ease: 'sine.inOut' },
            { y: 0, duration: 1, ease: 'sine.inOut' },
          ],
          repeat: -1,
          paused: true,
        });
        tl.add(() => {
          hover.play();
        }, 1.75);
      }

      // ---- Scroll parallax: layers only (never the logo), scrubbed to the hero leaving the viewport ----
      const trigger = { trigger: scope, start: 'top top', end: 'bottom top', scrub: true } as const;
      for (const { name, el } of layers) {
        if (el && PEAK_PARALLAX[name] !== 0) gsap.to(el, { y: PEAK_PARALLAX[name], ease: 'none', scrollTrigger: trigger });
      }
      if (halos.length) gsap.to(pick('[data-hero="halos"]'), { y: -60, ease: 'none', scrollTrigger: trigger });
      const [stage] = pick('[data-hero="stage"]');
      if (stage) gsap.to(stage, { y: 60, scale: 0.96, ease: 'none', scrollTrigger: trigger });
    },
    { scope: root },
  );

  return (
    <section id="top" ref={root} className="hero">
      <div className="hero__bg" aria-hidden="true">
        <div className="hero__halos" data-hero="halos">
          <Halos variant="hero" />
        </div>
        <Sparkles count={16} className="hero__sparkles" />
        <span className="hero__star hero__star--a">
          <NovaStar size={34} glow />
        </span>
        <span className="hero__star hero__star--b">
          <NovaStar size={20} glow />
        </span>
        <span className="hero__star hero__star--c">
          <NovaStar size={26} glow />
        </span>
        <div className="hero__peaks">
          <Peaks />
        </div>
      </div>

      <div className="container hero__grid">
        <div className="hero__copy">
          <div data-hero-item>
            <Kicker>{h.kicker}</Kicker>
          </div>
          <h1 className="hero__title">
            <Headline title={h.title} accent={h.titleAccent} />
          </h1>
          <p className="hero__sub" data-hero-item>
            {h.sub}
          </p>
          <div className="hero__ctas">
            <span className="hero__cta" data-hero-item>
              <Button href={appUrl(lang, '/signup')} variant="primary" size="lg">
                {h.ctaPrimary}
              </Button>
            </span>
            <span className="hero__cta" data-hero-item>
              <Button href={`#${FEATURES_ID}`} variant="ghost" size="lg" onClick={goToSection(FEATURES_ID)}>
                {h.ctaSecondary}
                <Icon icon={ArrowDown01Icon} size={18} />
              </Button>
            </span>
          </div>
          <p className="hero__audience" data-hero-item>
            {h.audience}
          </p>
        </div>

        <div className="hero__stage" data-hero="stage" aria-hidden="true">
          <div className="hero__glow" data-hero="glow" />
          <div className="hero__bookings" data-hero="bookings">
            <BookingsMock t={t} />
          </div>
          <div className="hero__overview" data-hero="overview">
            <div className="hero__float" data-hero="float">
              <OverviewMock t={t} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
