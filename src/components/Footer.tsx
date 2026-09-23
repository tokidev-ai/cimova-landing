import type { Dict } from '../i18n';
import { GLOWAPP_URL } from '../config';
import { scrollToId } from '../motion';
import { navItems } from './Nav';

export function Footer({ t }: { t: Dict }) {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-col footer-brand">
          <div className="nav-wordmark">CIMOVΛ</div>
          <div className="footer-tag">{t.concept.tag}</div>
        </div>
        <div className="footer-col">
          <div className="footer-h">{t.footer.products}</div>
          <a href={GLOWAPP_URL}>GlowApp</a>
          <span className="footer-dim">
            {t.products.homeName} · {t.products.homeBadge}
          </span>
        </div>
        <div className="footer-col">
          <div className="footer-h">{t.footer.company}</div>
          {navItems(t).map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={scrollToId(id)}>
              {label}
            </a>
          ))}
        </div>
        <div className="footer-col">
          <div className="footer-h">{t.footer.legal}</div>
          <a href={t.footer.privacyHref}>{t.footer.privacy}</a>
          <a href={t.footer.termsHref}>{t.footer.terms}</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Cimova. {t.footer.rights}</span>
        <span>cimova.app</span>
      </div>
      <div className="footer-giant" aria-hidden="true">
        CIMOVΛ
      </div>
    </footer>
  );
}
