import { useEffect, useState } from 'react';
import { translations, type Dict, type Lang } from './i18n';
import { DEFAULT_LANG } from './config';
import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { Concept } from './components/Concept';
import { Story } from './components/Story';
import { Mission } from './components/Mission';
import { Team } from './components/Team';
import { Products } from './components/Products';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { CookieBanner } from './components/CookieBanner';

const LANG_KEY = 'cimova-lang';

function initialLang(): Lang {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored === 'es' || stored === 'en') return stored;
  } catch {}
  return DEFAULT_LANG;
}

export function App() {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const t: Dict = translations[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description);
  }, [lang, t]);

  const setLang = (l: Lang) => {
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {}
    setLangState(l);
  };

  return (
    <>
      <Nav t={t} lang={lang} setLang={setLang} />
      <Hero t={t} />
      <Concept t={t} />
      <Story t={t} />
      <Mission t={t} />
      <Team t={t} />
      <Products t={t} />
      <Contact t={t} />
      <Footer t={t} />
      <CookieBanner t={t} />
    </>
  );
}
