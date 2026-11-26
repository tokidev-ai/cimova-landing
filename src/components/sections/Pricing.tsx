import { useRef } from 'react';
import { useReveal } from '../../anim/useReveal';
import { useAmbientPause } from '../../anim/useAmbientPause';
import { appUrl } from '../../config';
import type { Dict, Lang } from '../../i18n';
import { NovaStar } from '../brand/NovaStar';
import { goToSection } from '../layout/anchor';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { Kicker } from '../ui/Kicker';
import './pricing.css';

interface PricingProps {
  t: Dict;
  lang: Lang;
}

/** The plan that gets the animated border and the badge. */
const FEATURED = 'professional';

/** Where each plan's CTA goes: the app's signup for the self-serve plans, the contact form for the top tier. */
function planHref(lang: Lang, key: string): string {
  return key === 'business' ? '#contacto' : appUrl(lang, `/signup?plan=${key}`);
}

export function Pricing({ t, lang }: PricingProps) {
  const root = useRef<HTMLElement>(null);
  const p = t.pricing;

  useReveal(root, { stagger: 0.12 });

  // Endless decorative CSS animations pause while the section is offscreen.
  useAmbientPause(root);

  return (
    <section id="precios" ref={root} className="pricing">
      <div className="container">
        <header className="pricing__head">
          <div data-reveal>
            <Kicker>{p.kicker}</Kicker>
          </div>
          <h2 className="pricing__title" data-reveal>
            {p.title}
          </h2>
          <p className="pricing__sub" data-reveal>
            {p.sub}
          </p>
        </header>

        <div className="pricing__grid">
          {p.plans.map((plan) => {
            const featured = plan.key === FEATURED;
            const href = planHref(lang, plan.key);
            const contact = href.startsWith('#');
            return (
              <article
                key={plan.key}
                className="plan"
                data-plan={plan.key}
                data-reveal
                {...(featured ? { 'data-featured': '' } : {})}
              >
                <GlassCard className="plan__inner">
                  {featured && <span className="plan__badge">{p.popular}</span>}
                  <h3 className="plan__name" id={`plan-${plan.key}`}>
                    {plan.name}
                  </h3>
                  <p className="plan__price-row">
                    <span className="plan__price">{plan.price}</span>
                    <span className="plan__per">{p.perMonth}</span>
                  </p>
                  <p className="plan__desc">{plan.desc}</p>
                  <ul className="plan__features">
                    {plan.features.map((f) => (
                      <li key={f}>
                        <NovaStar size={13} solid className="plan__star" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Button
                    href={href}
                    variant={featured ? 'primary' : 'ghost'}
                    size="lg"
                    className="plan__cta"
                    aria-describedby={`plan-${plan.key}`}
                    onClick={contact ? goToSection(href.slice(1)) : undefined}
                  >
                    {plan.cta}
                  </Button>
                </GlassCard>
              </article>
            );
          })}
        </div>

        <p className="pricing__note" data-reveal>
          {p.note}
        </p>
      </div>
    </section>
  );
}
