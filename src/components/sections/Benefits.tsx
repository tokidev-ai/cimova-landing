import {
  AiChat02Icon,
  BrowserIcon,
  CoinsDollarIcon,
  DashboardSquare01Icon,
  LanguageSquareIcon,
  Notification01Icon,
} from '@hugeicons/core-free-icons';
import type { IconSvgElement } from '@hugeicons/react';
import { useRef } from 'react';
import { usePointerFx } from '../../anim/usePointerFx';
import { useReveal } from '../../anim/useReveal';
import { useAmbientPause } from '../../anim/useAmbientPause';
import type { Dict } from '../../i18n';
import { Halos } from '../brand/Halos';
import { GlassCard } from '../ui/GlassCard';
import { Icon } from '../ui/Icon';
import { Kicker } from '../ui/Kicker';
import './benefits.css';

interface BenefitsProps {
  t: Dict;
}

/**
 * One icon per card, in the same order as `t.why.cards`: language, booking page, CIMA, no commissions, all-in-one,
 * reminders. Benefits.test.tsx asserts the counts match in both languages.
 */
export const BENEFIT_ICONS: IconSvgElement[] = [
  LanguageSquareIcon,
  BrowserIcon,
  AiChat02Icon,
  CoinsDollarIcon,
  DashboardSquare01Icon,
  Notification01Icon,
];

interface BenefitCardProps {
  icon: IconSvgElement;
  title: string;
  body: string;
}

/**
 * Glass card. On a desktop fine pointer (and never under reduced motion) a soft radial highlight
 * follows the cursor: the position is two CSS variables written at most once per frame.
 */
function BenefitCard({ icon, title, body }: BenefitCardProps) {
  const ref = useRef<HTMLElement | null>(null);
  const fx = usePointerFx(ref);

  return (
    <GlassCard
      as="article"
      ref={ref}
      className="benefit"
      data-reveal
      onPointerMove={fx.onPointerMove}
      onPointerLeave={fx.onPointerLeave}
    >
      <span className="benefit__tile">
        <Icon icon={icon} size={26} />
      </span>
      <h3 className="benefit__title">{title}</h3>
      <p className="benefit__body">{body}</p>
    </GlassCard>
  );
}

export function Benefits({ t }: BenefitsProps) {
  const root = useRef<HTMLElement>(null);
  const w = t.why;

  // Content is visible in CSS by default; the hook only writes GSAP from-states (no-op under reduced motion).
  useReveal(root, { stagger: 0.09 });

  // Endless decorative CSS animations pause while the section is offscreen.
  useAmbientPause(root);

  return (
    <section id="por-que" ref={root} className="benefits">
      <div className="benefits__bg" aria-hidden="true">
        <Halos variant="section" />
      </div>
      <div className="container">
        <header className="benefits__head">
          <div data-reveal>
            <Kicker>{w.kicker}</Kicker>
          </div>
          <h2 className="benefits__title" data-reveal>
            {w.title}
          </h2>
        </header>
        <div className="benefits__grid">
          {w.cards.map((card, i) => (
            <BenefitCard key={card.title} icon={BENEFIT_ICONS[i]} title={card.title} body={card.body} />
          ))}
        </div>
      </div>
    </section>
  );
}
