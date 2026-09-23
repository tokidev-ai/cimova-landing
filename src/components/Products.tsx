import type { MouseEvent } from 'react';
import type { Dict } from '../i18n';
import { GLOWAPP_URL } from '../config';
import { prefersReducedMotion, scrollToId } from '../motion';
import { Reveal } from './Reveal';
import { Star } from './Star';

const tilt = (e: MouseEvent<HTMLElement>) => {
  if (prefersReducedMotion()) return;
  const el = e.currentTarget, b = el.getBoundingClientRect();
  const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
  el.style.transform = `perspective(1000px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
  el.style.setProperty('--mx', e.clientX - b.left + 'px');
  el.style.setProperty('--my', e.clientY - b.top + 'px');
};
const untilt = (e: MouseEvent<HTMLElement>) => {
  e.currentTarget.style.transform = '';
};

export function Products({ t }: { t: Dict }) {
  return (
    <section id="productos" className="section products">
      <div className="container">
        <Reveal className="kicker">
          <Star />
          {t.products.kicker}
        </Reveal>
        <Reveal as="h2" delay={100} className="h2">
          {t.products.title}
        </Reveal>
        <Reveal as="p" delay={200} className="lead products-sub">
          {t.products.sub}
        </Reveal>
        <div className="products-grid">
          <Reveal>
            <a href={GLOWAPP_URL} target="_blank" rel="noopener" onMouseMove={tilt} onMouseLeave={untilt} className="product product-glow">
              <div className="product-art">
                <div className="product-shine" />
                <div className="product-outline">Glow</div>
                <div className="product-badge">
                  <span className="ping">
                    <span />
                    <span />
                  </span>
                  {t.products.glowBadge}
                </div>
              </div>
              <div className="product-body">
                <div className="product-cat">{t.products.glowCat}</div>
                <div className="product-name">GlowApp</div>
                <p>{t.products.glowPitch}</p>
                <div className="product-link">
                  {t.products.glowLink} <span>→</span>
                </div>
              </div>
            </a>
          </Reveal>
          <Reveal delay={140}>
            <a href="#contacto" onClick={scrollToId('contacto')} onMouseMove={tilt} onMouseLeave={untilt} className="product product-home">
              <div className="product-art">
                <div className="product-shine" />
                <div className="product-outline">Hogar</div>
                <div className="product-badge product-badge-soon">{t.products.homeBadge}</div>
              </div>
              <div className="product-body">
                <div className="product-cat">{t.products.homeCat}</div>
                <div className="product-name">{t.products.homeName}</div>
                <p>{t.products.homePitch}</p>
                <div className="product-link">
                  {t.products.homeLink} <span>→</span>
                </div>
              </div>
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
