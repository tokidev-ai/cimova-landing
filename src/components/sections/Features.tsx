import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Calendar03Icon, MouseScroll01Icon, UserGroupIcon, Wallet01Icon } from '@hugeicons/core-free-icons';
import type { IconSvgElement } from '@hugeicons/react';
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ComponentType, type CSSProperties, type KeyboardEvent } from 'react';
import { featureIndexFromProgress } from '../../anim/featureIndex';
import {
  DESKTOP_QUERY,
  REDUCED_QUERY,
  isDesktopPointer,
  prefersReducedMotion,
  registerGsap,
  scrollToY,
} from '../../anim/motion';
import { useAmbientPause } from '../../anim/useAmbientPause';
import { useReveal } from '../../anim/useReveal';
import type { Dict } from '../../i18n';
import { Halos } from '../brand/Halos';
import { BookingsMock } from '../mockups/BookingsMock';
import { ClientsMock } from '../mockups/ClientsMock';
import { PaymentsMock } from '../mockups/PaymentsMock';
import { Icon } from '../ui/Icon';
import { Kicker } from '../ui/Kicker';
import './features.css';

interface FeaturesProps {
  t: Dict;
}

/** Icon and mockup per feature, in the order of `t.features.items`: clients, bookings, payments. */
const ICONS: IconSvgElement[] = [UserGroupIcon, Calendar03Icon, Wallet01Icon];
const MOCKS: ComponentType<{ t: Dict }>[] = [ClientsMock, BookingsMock, PaymentsMock];
const COUNT = 3;

/** Crossfade between features (seconds). */
const SWAP = 0.5;

/** Windows shorter than this clip the pinned mockup: they get the stacked layout instead. */
export const SHORT_QUERY = '(max-height: 559.98px)';

function isShortViewport(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(SHORT_QUERY).matches;
}

/** The pinned grid aligns copy and mockup with subgrid; without it the stacked layout is the safe choice. */
function supportsSubgrid(): boolean {
  if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') return true;
  return CSS.supports('grid-template-rows', 'subgrid');
}

/**
 * Pinned showcase only on a desktop fine pointer (`DESKTOP_QUERY`, required by the spec), in a window at least
 * 560px tall, with subgrid support, and never under reduced motion.
 */
function canPin(): boolean {
  return isDesktopPointer() && !isShortViewport() && !prefersReducedMotion() && supportsSubgrid();
}

/** Tracks `canPin()` live: both media queries can flip at runtime (window resize, OS setting). */
function useCanPin(): boolean {
  const [value, setValue] = useState(canPin);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const lists = [DESKTOP_QUERY, SHORT_QUERY, REDUCED_QUERY].map((q) => window.matchMedia(q));
    const onChange = () => setValue(canPin());
    lists.forEach((mql) => (mql.addEventListener ? mql.addEventListener('change', onChange) : mql.addListener(onChange)));
    onChange(); // it may have changed between the first render and this effect
    return () =>
      lists.forEach((mql) =>
        mql.removeEventListener ? mql.removeEventListener('change', onChange) : mql.removeListener(onChange),
      );
  }, []);
  return value;
}

function StepNumber({ i }: { i: number }) {
  return (
    <span className="fx-step" aria-hidden="true">
      {String(i + 1).padStart(2, '0')}
      <span className="fx-step__of">/{String(COUNT).padStart(2, '0')}</span>
    </span>
  );
}

/** Decorative glass stage behind a mockup: halo, glass plate and a slow light sweep. */
function Stage() {
  return (
    <div className="fx-stage" aria-hidden="true">
      <span className="fx-stage__halo" />
      <span className="fx-stage__glass">
        <span className="fx-stage__sweep" />
      </span>
    </div>
  );
}

function Head({ t, className }: FeaturesProps & { className?: string }) {
  const f = t.features;
  return (
    <header className={`fx-head${className ? ` ${className}` : ''}`}>
      <div data-reveal>
        <Kicker>{f.kicker}</Kicker>
      </div>
      <h2 className="fx-title" data-reveal>
        {f.title}
      </h2>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Stacked: touch, narrow screens, reduced motion, or a failed pin.     */
/* ------------------------------------------------------------------ */

/** One feature: copy and stage rise in as the article itself scrolls into view. */
function StackedItem({ t, i }: FeaturesProps & { i: number }) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref, { stagger: 0.12 });
  const item = t.features.items[i];
  const Mock = MOCKS[i];
  return (
    <article ref={ref} className="fx-item" data-testid="feature-panel">
      <div className="fx-item__copy" data-reveal>
        <span className="fx-badge">
          <Icon icon={ICONS[i]} size={22} />
        </span>
        <StepNumber i={i} />
        <h3 className="fx-copy__title">{item.title}</h3>
        <p className="fx-copy__text">{item.text}</p>
      </div>
      <div className="fx-item__stage" data-reveal>
        <Stage />
        <div className="fx-item__mock">
          <Mock t={t} />
        </div>
      </div>
    </article>
  );
}

function FeaturesStacked({ t }: FeaturesProps) {
  const head = useRef<HTMLDivElement>(null);
  useReveal(head, { stagger: 0.1 });

  return (
    <div className="container fx-stack">
      <div ref={head}>
        <Head t={t} className="fx-head--center" />
      </div>
      <div className="fx-list">
        {t.features.items.map((item, i) => (
          <StackedItem key={item.key} t={t} i={i} />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pinned: the section holds for three screens; scroll drives the tabs. */
/* ------------------------------------------------------------------ */

interface PinnedProps extends FeaturesProps {
  onFail: () => void;
}

function FeaturesPinned({ t, onFail }: PinnedProps) {
  const f = t.features;
  const pinRef = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [index, setIndex] = useState(0);
  // Bumped for a panel each time it becomes active: its mockup remounts, so the Payments numbers count again
  // in view instead of having finished while the panel was hidden.
  const [visits, setVisits] = useState<number[]>(() => Array.from({ length: COUNT }, () => 0));
  const current = useRef(0);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const shown = useRef<number | null>(null);
  const uid = useId();
  const tabId = (i: number) => `${uid}-tab-${i}`;
  const panelId = (i: number) => `${uid}-panel-${i}`;

  // Kicker and title rise in as the section arrives (before the pin engages).
  useReveal(pinRef, { stagger: 0.1 });

  // The pin. Progress bar and hint ride a scrubbed timeline; the feature index is React state.
  useGSAP(
    () => {
      const el = pinRef.current;
      if (!el) return;
      let st: ScrollTrigger | null = null;
      try {
        registerGsap();
        const tl = gsap.timeline({ defaults: { ease: 'none' } });
        const fill = el.querySelector('.fx-progress__fill');
        const hint = el.querySelector('.fx-hint');
        if (fill) tl.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
        if (hint) tl.to(hint, { autoAlpha: 0, y: 8, duration: 0.1 }, 0.82);

        const sync = (self: ScrollTrigger) => {
          const next = featureIndexFromProgress(self.progress, COUNT);
          if (next === current.current) return;
          current.current = next;
          setIndex(next);
          setVisits((v) => v.map((n, i) => (i === next ? n + 1 : n)));
        };
        st = ScrollTrigger.create({
          trigger: el,
          pin: true,
          start: 'top top',
          end: '+=300%',
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          // Refresh before triggers created earlier/later (nav scroll-spy, reveals) so they see the pin spacing.
          refreshPriority: 1,
          animation: tl,
          onUpdate: sync,
          onRefresh: sync,
        });
        trigger.current = st;
      } catch {
        onFail();
        return;
      }
      return () => {
        st?.kill(true);
        trigger.current = null;
      };
    },
    { scope: pinRef },
  );

  // Crossfade copy and mockup whenever the index changes; the first run just sets the start state.
  useGSAP(
    () => {
      const el = pinRef.current;
      if (!el) return;
      const panels = gsap.utils.toArray<HTMLElement>('.fx-panel', el);
      const parts = (p: HTMLElement) => ({
        copy: p.querySelector('.fx-copy'),
        mock: p.querySelector('.fx-mock'),
      });
      const from = shown.current;
      shown.current = index;
      // Reverting the context (unmount, StrictMode re-mount) clears the inline states: start over then.
      const reset = () => {
        shown.current = null;
      };
      if (from === null) {
        panels.forEach((p, i) => {
          const { copy, mock } = parts(p);
          gsap.set([copy, mock], { autoAlpha: i === index ? 1 : 0 });
        });
        return reset;
      }
      if (from === index) return;
      const dir = index > from ? 1 : -1;
      panels.forEach((p, i) => {
        const { copy, mock } = parts(p);
        const base = { duration: SWAP, ease: 'power3.out', overwrite: true } as const;
        if (i === index) {
          // A part still fading out (quick back-and-forth) turns around from where it is, without a blink.
          const hidden = (el: Element | null) => !el || Number(gsap.getProperty(el, 'opacity')) < 0.02;
          if (hidden(copy)) gsap.set(copy, { y: 22 * dir });
          if (hidden(mock)) gsap.set(mock, { y: 34 * dir, scale: 0.965 });
          // Incoming parts wait for most of the outgoing fade, so two texts never sit legibly on top of each other.
          gsap.to(copy, { autoAlpha: 1, y: 0, ...base, delay: SWAP * 0.4 });
          gsap.to(mock, { autoAlpha: 1, y: 0, scale: 1, ...base, delay: SWAP * 0.25 });
        } else {
          gsap.to(copy, { autoAlpha: 0, y: -14 * dir, ...base, duration: SWAP * 0.5, ease: 'power2.in' });
          gsap.to(mock, { autoAlpha: 0, y: -22 * dir, scale: 0.985, ...base, duration: SWAP * 0.6, ease: 'power2.in' });
        }
      });
    },
    { scope: pinRef, dependencies: [index] },
  );

  // The outgoing panel turns inert: if it held focus (keyboard or screen reader user), hand focus to the incoming
  // panel before the browser drops it to <body>. A focused tab keeps its focus.
  const focusedIndex = useRef(index);
  useLayoutEffect(() => {
    const prev = focusedIndex.current;
    focusedIndex.current = index;
    if (prev === index) return;
    const old = panels.current[prev];
    const active = document.activeElement;
    if (old && active && old.contains(active)) panels.current[index]?.focus({ preventScroll: true });
  }, [index]);

  // The glass stage hugs the tallest mockup (they differ in height and change with width and language).
  useEffect(() => {
    const el = pinRef.current;
    const grid = el?.querySelector<HTMLElement>('.fx-grid');
    if (!el || !grid || typeof ResizeObserver === 'undefined') return;
    const mocks = [...el.querySelectorAll<HTMLElement>('.fx-mock')];
    const fit = () => {
      const h = Math.max(...mocks.map((m) => m.offsetHeight));
      if (h > 0) grid.style.setProperty('--fx-stage-h', `${h}px`);
    };
    const ro = new ResizeObserver(fit);
    mocks.forEach((m) => ro.observe(m));
    fit();
    return () => ro.disconnect();
  }, []);

  const goTo = useCallback((i: number) => {
    const st = trigger.current;
    if (!st) return;
    scrollToY(st.start + ((st.end - st.start) * (i + 0.5)) / COUNT);
  }, []);

  const onKeyDown = (i: number) => (e: KeyboardEvent<HTMLButtonElement>) => {
    let next: number;
    if (e.key === 'ArrowRight') next = (i + 1) % COUNT;
    else if (e.key === 'ArrowLeft') next = (i - 1 + COUNT) % COUNT;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = COUNT - 1;
    else return;
    e.preventDefault();
    tabs.current[next]?.focus({ preventScroll: true });
    goTo(next);
  };

  return (
    <div ref={pinRef} className="fx-pin">
      <div className="fx-pin__bg" aria-hidden="true">
        <Halos variant="section" />
      </div>
      <div className="container fx-grid" style={{ '--fx-i': index } as CSSProperties}>
        <Head t={t} />

        <div className="fx-nav">
          <div role="tablist" aria-label={f.tablistLabel} className="fx-tabs">
            <span className="fx-tabs__pill" aria-hidden="true" />
            {f.items.map((item, i) => (
              <button
                key={item.key}
                ref={(node) => {
                  tabs.current[i] = node;
                }}
                type="button"
                role="tab"
                id={tabId(i)}
                aria-selected={i === index}
                aria-controls={panelId(i)}
                tabIndex={i === index ? 0 : -1}
                className="fx-tab"
                onClick={() => goTo(i)}
                onKeyDown={onKeyDown(i)}
              >
                <Icon icon={ICONS[i]} size={18} />
                <span>{item.tab}</span>
              </button>
            ))}
          </div>
          <div className="fx-progress" aria-hidden="true">
            <span className="fx-progress__fill" />
          </div>
        </div>

        <Stage />

        {f.items.map((item, i) => {
          const Mock = MOCKS[i];
          const active = i === index;
          return (
            <div
              key={item.key}
              ref={(node) => {
                panels.current[i] = node;
              }}
              role="tabpanel"
              id={panelId(i)}
              aria-labelledby={tabId(i)}
              aria-hidden={active ? undefined : true}
              inert={!active}
              tabIndex={active ? 0 : -1}
              className="fx-panel"
              data-active={active}
            >
              <div className="fx-copy">
                <StepNumber i={i} />
                <h3 className="fx-copy__title">{item.title}</h3>
                <p className="fx-copy__text">{item.text}</p>
              </div>
              <div className="fx-mock">
                <Mock key={visits[i]} t={t} />
              </div>
            </div>
          );
        })}

        <p className="fx-hint" aria-hidden="true">
          <span className="fx-hint__icon">
            <Icon icon={MouseScroll01Icon} size={18} />
          </span>
          {f.scrollHint}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function Features({ t }: FeaturesProps) {
  const allowed = useCanPin();
  const [failed, setFailed] = useState(false);
  const pinned = allowed && !failed;
  const onFail = useCallback(() => setFailed(true), []);
  const root = useRef<HTMLElement>(null);
  // Endless decorative CSS animations (halos, light sweeps) pause while the section is offscreen.
  useAmbientPause(root);

  // Switching modes adds or removes three screens of pin spacing: every trigger below must re-measure.
  const firstMode = useRef(true);
  useEffect(() => {
    if (firstMode.current) {
      firstMode.current = false;
      return;
    }
    registerGsap();
    ScrollTrigger.refresh();
  }, [pinned]);

  return (
    <section id="funciones" ref={root} className={`features${pinned ? ' features--pinned' : ''}`}>
      {pinned ? <FeaturesPinned t={t} onFail={onFail} /> : <FeaturesStacked t={t} />}
    </section>
  );
}
