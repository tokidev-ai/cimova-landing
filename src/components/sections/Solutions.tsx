import { ArrowRight01Icon, Home01Icon, Leaf01Icon, Scissor01Icon, SparklesIcon } from '@hugeicons/core-free-icons';
import type { IconSvgElement } from '@hugeicons/react';
import { useRef } from 'react';
import { usePointerFx } from '../../anim/usePointerFx';
import { useReveal } from '../../anim/useReveal';
import { useAmbientPause } from '../../anim/useAmbientPause';
import { appUrl } from '../../config';
import type { Dict, Lang } from '../../i18n';
import { Halos } from '../brand/Halos';
import { GlassCard } from '../ui/GlassCard';
import { Icon } from '../ui/Icon';
import { Kicker } from '../ui/Kicker';
import './solutions.css';

interface SolutionsProps {
  t: Dict;
  lang: Lang;
}

/** Icon per solution `key`. */
const ICONS: Record<string, IconSvgElement> = {
  glowapp: SparklesIcon,
  barberapp: Scissor01Icon,
  spaapp: Leaf01Icon,
  home: Home01Icon,
};

/** Solutions without a live app yet: dimmed, badged, no link. */
const SOON = new Set(['home']);

const MAX_TILT = 6; // degrees

interface SolutionCardProps {
  item: Dict['solutions']['items'][number];
  copy: Dict['solutions'];
  lang: Lang;
}

/**
 * The outer <article> is the GSAP-revealed node and the stable pointer target; the inner glass
 * card is what tilts (a transform on the revealed node would fight GSAP) and shows the spotlight.
 */
function SolutionCard({ item, copy, lang }: SolutionCardProps) {
  const inner = useRef<HTMLElement | null>(null);
  const fx = usePointerFx(inner, { tilt: MAX_TILT });
  const soon = SOON.has(item.key);

  return (
    <article
      className="solution"
      data-reveal
      {...(soon ? { 'data-soon': '' } : {})}
      // The dimmed "Pronto" card is not interactive: no tilt or spotlight.
      onPointerMove={soon ? undefined : fx.onPointerMove}
      onPointerLeave={soon ? undefined : fx.onPointerLeave}
    >
      <GlassCard ref={inner} className="solution__inner">
        {soon && <span className="solution__badge">{copy.soon}</span>}
        <span className="solution__tile">
          <Icon icon={ICONS[item.key] ?? SparklesIcon} size={28} />
        </span>
        <p className="solution__tag">{item.tag}</p>
        <h3 className="solution__name">{item.name}</h3>
        <p className="solution__text">{item.text}</p>
        {!soon && (
          <a className="solution__link" href={appUrl(lang, `/${item.key}`)}>
            <span>
              {copy.learnMore}
              <span className="visually-hidden"> {item.name}</span>
            </span>
            <Icon icon={ArrowRight01Icon} size={18} className="solution__arrow" />
          </a>
        )}
      </GlassCard>
    </article>
  );
}

export function Solutions({ t, lang }: SolutionsProps) {
  const root = useRef<HTMLElement>(null);
  const s = t.solutions;

  // Content is visible in CSS by default; the hook only writes GSAP from-states (no-op under reduced motion).
  useReveal(root, { stagger: 0.1 });

  // Endless decorative CSS animations pause while the section is offscreen.
  useAmbientPause(root);

  return (
    <section id="soluciones" ref={root} className="solutions">
      <div className="solutions__bg" aria-hidden="true">
        <Halos variant="section" />
      </div>
      <div className="container">
        <header className="solutions__head">
          <div data-reveal>
            <Kicker>{s.kicker}</Kicker>
          </div>
          <h2 className="solutions__title" data-reveal>
            {s.title}
          </h2>
          <p className="solutions__sub" data-reveal>
            {s.sub}
          </p>
        </header>
        <div className="solutions__grid">
          {s.items.map((item) => (
            <SolutionCard key={item.key} item={item} copy={s} lang={lang} />
          ))}
        </div>
      </div>
    </section>
  );
}
