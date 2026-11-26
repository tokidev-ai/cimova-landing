import { ArrowRight01Icon } from '@hugeicons/core-free-icons';
import { useRef } from 'react';
import { useReveal } from '../../anim/useReveal';
import { appUrl } from '../../config';
import type { Dict, Lang } from '../../i18n';
import { Halos } from '../brand/Halos';
import { Logo } from '../brand/Logo';
import { Peaks } from '../brand/Peaks';
import { goToSection } from '../layout/anchor';
import { Button } from '../ui/Button';
import { GlassCard } from '../ui/GlassCard';
import { Icon } from '../ui/Icon';
import './contact.css';

interface FinalCtaProps {
  t: Dict;
  lang: Lang;
}

/**
 * Closing call to action, rendered inside the #contacto section above the form.
 * The isotipo is the unmodified logo: the only motion is a soft glow pulsing behind it.
 */
export function FinalCta({ t, lang }: FinalCtaProps) {
  const root = useRef<HTMLDivElement>(null);
  const f = t.finalCta;

  useReveal(root, { stagger: 0.1 });

  return (
    <div ref={root} className="final-cta">
      <Halos variant="cta" />
      <div className="final-cta__peaks" aria-hidden="true">
        <Peaks />
      </div>

      <div className="container final-cta__inner">
        <GlassCard className="final-cta__panel">
          <div className="final-cta__mark" data-reveal>
            <Logo variant="isotype" />
          </div>
          <h2 className="final-cta__title" data-reveal>
            {f.title}
          </h2>
          <p className="final-cta__sub" data-reveal>
            {f.sub}
          </p>
          <div className="final-cta__actions" data-reveal>
            <Button href={appUrl(lang, '/signup')} variant="primary" size="lg">
              {f.primary}
            </Button>
            <Button href="#soluciones" variant="ghost" size="lg" onClick={goToSection('soluciones')}>
              {f.secondary}
              <Icon icon={ArrowRight01Icon} size={18} />
            </Button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
