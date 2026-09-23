import { useRef } from 'react';
import type { Dict, Lang } from '../i18n';
import { scrollToId, useScrollFx } from '../motion';

export const navItems = (t: Dict) =>
  [
    ['mision', t.nav.mission],
    ['historia', t.nav.story],
    ['equipo', t.nav.team],
    ['productos', t.nav.products],
    ['contacto', t.nav.contact],
  ] as const;

export function Nav({ t, lang, setLang }: { t: Dict; lang: Lang; setLang: (l: Lang) => void }) {
  const ref = useRef<HTMLElement>(null);
  useScrollFx(() => ref.current?.classList.toggle('nav-scrolled', scrollY > 40));

  return (
    <nav ref={ref} className="nav">
      <a href="#top" onClick={scrollToId('top')} className="nav-brand">
        <svg width="30" height="30" viewBox="0 0 40 40" aria-hidden="true">
          <defs>
            <linearGradient id="cmLogoG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#B794FF" />
              <stop offset="1" stopColor="#5EEAD4" />
            </linearGradient>
          </defs>
          <polygon points="1,36 13,18 20,26 27,16 39,36" fill="url(#cmLogoG)" />
          <path
            d="M50 0C54 36 64 46 100 50C64 54 54 64 50 100C46 64 36 54 0 50C36 46 46 36 50 0Z"
            transform="translate(20.5 0) scale(.13)"
            fill="#F3F0FA"
          />
        </svg>
        <span className="nav-wordmark">CIMOVΛ</span>
      </a>
      <div className="nav-right">
        <div className="nav-links">
          {navItems(t).map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={scrollToId(id)}>
              {label}
            </a>
          ))}
        </div>
        <div className="lang-switch" role="group" aria-label="Language">
          <div className="lang-pill" style={{ left: lang === 'es' ? '3px' : '50%' }} />
          <button type="button" onClick={() => setLang('es')} aria-pressed={lang === 'es'}>
            ES
          </button>
          <button type="button" onClick={() => setLang('en')} aria-pressed={lang === 'en'}>
            EN
          </button>
        </div>
      </div>
    </nav>
  );
}
