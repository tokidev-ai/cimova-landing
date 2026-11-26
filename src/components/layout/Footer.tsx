import type { Dict, Lang } from '../../i18n';
import { appUrl, legalUrl, whatsappUrl } from '../../config';
import { Halos } from '../brand/Halos';
import { Logo } from '../brand/Logo';
import { Peaks } from '../brand/Peaks';
import { goToSection } from './anchor';
import './layout.css';

interface FooterProps {
  t: Dict;
  lang: Lang;
}

type FooterLink = { label: string; href: string; section?: string };

export function Footer({ t, lang }: FooterProps) {
  const f = t.footer;
  const columns: { title: string; links: FooterLink[] }[] = [
    {
      title: f.productsTitle,
      links: [
        { label: f.beauty, href: '#soluciones', section: 'soluciones' },
        { label: f.cima, href: appUrl(lang, '/cima') },
        { label: f.home, href: '#soluciones', section: 'soluciones' },
        { label: f.pricing, href: '#precios', section: 'precios' },
      ],
    },
    {
      title: f.companyTitle,
      links: [
        { label: f.why, href: '#por-que', section: 'por-que' },
        { label: f.contact, href: '#contacto', section: 'contacto' },
        { label: f.support, href: whatsappUrl(lang, 'support') },
      ],
    },
    {
      title: f.legalTitle,
      links: [
        { label: f.privacy, href: legalUrl('privacy') },
        { label: f.terms, href: legalUrl('terms') },
      ],
    },
  ];

  return (
    <footer className="footer">
      <Halos variant="section" />
      <Peaks className="footer__peaks" />

      <div className="container footer__inner">
        <div className="footer__top">
          <div className="footer__brand">
            <a href="#top" aria-label={t.nav.homeLabel} onClick={goToSection('top')}>
              <Logo />
            </a>
            <p className="footer__tagline">{f.tagline}</p>
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title} className="footer__col">
              <h3 className="footer__heading">{col.title}</h3>
              <ul>
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.section ? (
                      <a href={l.href} className="footer__link" onClick={goToSection(l.section)}>
                        {l.label}
                      </a>
                    ) : (
                      <a href={l.href} className="footer__link" target="_blank" rel="noopener noreferrer">
                        {l.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="footer__bottom">
          <p>{f.rights}</p>
          <p>
            {f.madeIn}
            <span className="footer__sep" aria-hidden="true">
              ·
            </span>
            {f.bilingual}
          </p>
        </div>
      </div>
    </footer>
  );
}
