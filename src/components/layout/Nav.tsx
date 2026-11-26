import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Cancel01Icon, Menu01Icon } from '@hugeicons/core-free-icons';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { prefersReducedMotion, registerGsap } from '../../anim/motion';
import { appUrl, type SectionId } from '../../config';
import type { Dict, Lang } from '../../i18n';
import { Logo } from '../brand/Logo';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { goToSection } from './anchor';
import './layout.css';

interface NavProps {
  t: Dict;
  lang: Lang;
  setLang: (lang: Lang) => void;
}

const LINKS: { id: SectionId; key: 'features' | 'cima' | 'solutions' | 'pricing' | 'team' }[] = [
  { id: 'funciones', key: 'features' },
  { id: 'cima', key: 'cima' },
  { id: 'soluciones', key: 'solutions' },
  { id: 'precios', key: 'pricing' },
  { id: 'equipo', key: 'team' },
];

const LANGS: Lang[] = ['es', 'en'];

/** Scroll distance after which the transparent bar condenses into the floating pill. */
const MORPH_AT = 40;
const BAR_WIDE = 1600; // px: effectively full width at the top of the page
const BAR_PILL = 1120; // px: the floating pill
const DESKTOP_MIN = 1024;

export function Nav({ t, lang, setLang }: NavProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => typeof window !== 'undefined' && window.scrollY > MORPH_AT);
  const [active, setActive] = useState<SectionId | null>(null);

  const headerRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const firstMorph = useRef(true);

  // Following a link from the open mobile menu closes it and hands focus back to the burger (the panel's
  // links disappear with it). On desktop the menu is never open, so focus stays where it is.
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  }, [open]);
  const closeMenu = useCallback(() => {
    if (!openRef.current) return;
    setOpen(false);
    burgerRef.current?.focus({ preventScroll: true });
  }, []);

  // Condense on scroll. Lenis scrolls the real document, so a passive scroll listener is enough.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > MORPH_AT);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // The morph itself: GSAP owns these inline styles (instant under reduced motion and on first paint).
  useGSAP(
    () => {
      if (!headerRef.current || !barRef.current || !bgRef.current) return;
      const duration = firstMorph.current || prefersReducedMotion() ? 0 : 0.4;
      firstMorph.current = false;
      const vars = { duration, ease: 'power3.out', overwrite: 'auto' } as const;
      gsap.to(headerRef.current, { paddingTop: scrolled ? 12 : 0, paddingLeft: scrolled ? 12 : 0, paddingRight: scrolled ? 12 : 0, ...vars });
      gsap.to(barRef.current, { maxWidth: scrolled ? BAR_PILL : BAR_WIDE, ...vars });
      gsap.to(bgRef.current, { opacity: scrolled ? 1 : 0, ...vars });
    },
    { scope: headerRef, dependencies: [scrolled] },
  );

  // Scroll-spy: one ScrollTrigger per linked section. Pure state updates, so it also runs under reduced motion.
  useEffect(() => {
    registerGsap();
    const triggers = LINKS.flatMap(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return [];
      return [
        ScrollTrigger.create({
          trigger: el,
          start: 'top center',
          end: 'bottom center',
          onToggle: (self) => setActive((cur) => (self.isActive ? id : cur === id ? null : cur)),
        }),
      ];
    });
    return () => triggers.forEach((tr) => tr.kill());
  }, []);

  // Sliding indicator: measure the active link and hand its box to CSS, which animates it.
  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const link = active ? list.querySelector<HTMLElement>(`[data-section="${active}"]`) : null;
    if (!link) {
      list.style.setProperty('--ind-w', '0px');
      return;
    }
    list.style.setProperty('--ind-x', `${link.offsetLeft}px`);
    list.style.setProperty('--ind-w', `${link.offsetWidth}px`);
  }, [active]);

  useLayoutEffect(measure, [measure, lang]);
  useEffect(() => {
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  // Mobile menu: Escape closes and hands focus back to the button, a press outside closes it, and growing past
  // the breakpoint resets it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      burgerRef.current?.focus();
    };
    const onResize = () => {
      if (window.innerWidth >= DESKTOP_MIN) setOpen(false);
    };
    // A press anywhere outside the header closes it (focus stays with whatever was pressed).
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && e.target instanceof Node && !headerRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  const indicatorStyle = { '--ind-x': '0px', '--ind-w': '0px' } as CSSProperties;

  return (
    <header ref={headerRef} className="nav" data-scrolled={scrolled} data-open={open}>
      <div ref={barRef} className="nav__bar">
        <div ref={bgRef} className="nav__bg" aria-hidden="true" />

        <a href="#top" className="nav__logo" aria-label={t.nav.homeLabel} onClick={goToSection('top', closeMenu)}>
          <Logo />
        </a>

        {/* Before the panel in the DOM, so Tab from the button goes into the menu it just opened (CSS keeps it on the right). */}
        <button
          ref={burgerRef}
          type="button"
          className="nav__burger"
          aria-expanded={open}
          aria-controls="nav-panel"
          aria-label={open ? t.nav.closeMenu : t.nav.menu}
          onClick={() => setOpen((o) => !o)}
        >
          <Icon icon={open ? Cancel01Icon : Menu01Icon} size={22} />
        </button>

        <div id="nav-panel" className="nav__panel" data-open={open}>
          <nav aria-label={t.nav.sectionsLabel} className="nav__links">
            <ul ref={listRef} style={indicatorStyle} data-active={active !== null}>
              <li aria-hidden="true" className="nav__indicator" />
              {LINKS.map(({ id, key }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    data-section={id}
                    className="nav__link"
                    aria-current={active === id ? 'location' : undefined}
                    onClick={goToSection(id, closeMenu)}
                  >
                    {t.nav[key]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav__actions">
            <div role="group" aria-label={t.nav.langLabel} className="lang-toggle">
              {LANGS.map((l) => (
                <button
                  key={l}
                  type="button"
                  className="lang-toggle__btn"
                  aria-pressed={lang === l}
                  onClick={() => setLang(l)}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <Button href="#contacto" variant="ghost" className="nav__talk" onClick={goToSection('contacto', closeMenu)}>
              {t.nav.talk}
            </Button>
            <Button href={appUrl(lang, '/signup')} variant="primary" className="nav__start">
              {t.nav.start}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
