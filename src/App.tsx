import { useCallback, useEffect, useState } from 'react';
import { destroySmoothScroll, initSmoothScroll, registerGsap } from './anim/motion';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CookieBanner } from './components/layout/CookieBanner';
import { Footer } from './components/layout/Footer';
import { Nav } from './components/layout/Nav';
import { Benefits } from './components/sections/Benefits';
import { Cima } from './components/sections/Cima';
import { Contact } from './components/sections/Contact';
import { Features } from './components/sections/Features';
import { Hero } from './components/sections/Hero';
import { Pricing } from './components/sections/Pricing';
import { Solutions } from './components/sections/Solutions';
import { Team } from './components/sections/Team';
import { SECTION_IDS } from './config';
import { translations, DEFAULT_LANG, LANG_KEY, type Lang } from './i18n';

function initialLang(): Lang {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored === 'es' || stored === 'en') return stored;
  } catch {
    /* storage blocked: fall back to the default */
  }
  return DEFAULT_LANG;
}

export function App() {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const t = translations[lang];

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      /* storage blocked: the choice only lasts for this visit */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description);
    // Copy length changes section heights, so every trigger position needs recomputing.
    registerGsap();
    ScrollTrigger.refresh();
  }, [lang, t]);

  // Web fonts (display=swap) reflow every section once they land: re-measure all trigger positions then.
  useEffect(() => {
    const ready = typeof document !== 'undefined' ? document.fonts?.ready : undefined;
    if (!ready || typeof ready.then !== 'function') return;
    let live = true;
    ready.then(
      () => {
        if (!live) return;
        registerGsap();
        ScrollTrigger.refresh();
      },
      () => {},
    );
    return () => {
      live = false;
    };
  }, []);

  // Lenis (a no-op under reduced motion) lives for the whole page.
  useEffect(() => {
    initSmoothScroll();
    return destroySmoothScroll;
  }, []);

  return (
    <>
      <Nav t={t} lang={lang} setLang={setLang} />
      <main>
        {SECTION_IDS.map((id) => {
          if (id === 'top') return <Hero key={id} t={t} lang={lang} />;
          if (id === 'por-que') return <Benefits key={id} t={t} />;
          if (id === 'funciones') return <Features key={id} t={t} />;
          if (id === 'cima') return <Cima key={id} t={t} lang={lang} />;
          if (id === 'soluciones') return <Solutions key={id} t={t} lang={lang} />;
          if (id === 'precios') return <Pricing key={id} t={t} lang={lang} />;
          if (id === 'equipo') return <Team key={id} t={t} />;
          return <Contact key={id} t={t} lang={lang} />;
        })}
      </main>
      <Footer t={t} lang={lang} />
      <CookieBanner t={t} />
    </>
  );
}
