# Cimova Landing Rebrand Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current Cimova company page with an app-first, bilingual, dark-first landing that follows the 2026 brand manual, mirrors cimova.app's structure/copy, and carries useglow-level scroll animation.

**Architecture:** Single-page React app. A content layer (`config.ts` + `i18n.ts` + `data/mock.ts`) feeds presentational sections; a small motion layer (`anim/`) wraps GSAP + ScrollTrigger + Lenis and degrades to static rendering under reduced motion. Each section owns its component + CSS file; product mockups are HTML/CSS components so they animate and stay crisp.

**Tech Stack:** React 19, Vite 8, TypeScript, GSAP 3.15 + ScrollTrigger + `@gsap/react` 2.1, Lenis 1.3, `@hugeicons/react` 1.1 + `@hugeicons/core-free-icons` 4.4, Vitest 5 + Testing Library 16 + jsdom.

**Spec:** `docs/superpowers/specs/2026-11-26-cimova-rebrand-design.md` · Copy source: `docs/superpowers/specs/copy-cimova-app.md` · Logo SVGs: `docs/superpowers/specs/assets/`

## Global Constraints

- **No `git commit`, `git push`, or `firebase deploy`** without explicit user authorization. Each task ends with a verification checkpoint instead of a commit.
- Colors exactly: Noche `#0A0714`, Aguamarina `#5EEAD4`, Niebla `#F3F0FA`, Lavanda claro `#B9B2D2`, Lavanda `#C4A6FF`.
- Fonts: Outfit (headings, nav, buttons, numbers), Lato (body). Google Fonts, `display=swap`.
- Icons: Hugeicons only, Stroke style (Solid for active states). No emojis outside the chat bubbles.
- Logo is never animated by parts, rotated, recolored or distorted; only a soft glow/fade around it. Min width 96 px (isotipo 20 px).
- Copy is verbatim from `copy-cimova-app.md`; Spanish uses "tú".
- External URLs: ES → `https://cimova.app/es/<path>`, EN → `https://cimova.app/<path>`; `/terms` and `/privacy` never prefixed; WhatsApp `https://wa.me/17039289235`.
- Default language ES, persisted in `localStorage` key `cimova-lang`.
- Section ids, in order: `top`, `por-que`, `funciones`, `cima`, `soluciones`, `precios`, `equipo`, `contacto`.
- `prefers-reduced-motion: reduce` → no Lenis, no pin/scrub, no ambient motion; everything in final state.
- Pinned Features section only when `(min-width: 1024px) and (pointer: fine)`.
- WCAG AA contrast; visible focus rings; keyboard-operable tabs/toggles/menu.
- Breakpoints to verify: 360, 768, 1024, 1280, 1440.

## Review Focus

1. **Reduced motion** — a visitor with reduced motion sees every section fully rendered (all chat messages, final counter values, all three features stacked), never blank. → tests in Tasks 2, 6, 8, 9.
2. **Touch / narrow screens** — below 1024 px or coarse pointer, Features is not pinned and shows all three panels stacked. → test in Task 8.
3. **Language switch after scroll triggers exist** — copy length changes; pins must recalc (`ScrollTrigger.refresh()` after lang change) and every external link flips prefix. → tests in Task 4.
4. **Storage blocked (private mode)** — `localStorage` throwing must not crash; falls back to ES and cookie banner still works. → test in Task 4.
5. **Anchor navigation with smooth scroll/pins** — nav links and mobile menu land on the section (offset for the floating nav) and close the menu. → test in Task 4.

---

## File Structure

```
index.html                         fonts, favicon, meta (modify)
vite.config.ts                     + vitest config (modify)
src/main.tsx                       imports styles (modify)
src/App.tsx                        lang state, motion init, section order (rewrite)
src/config.ts                      URLs, team data, constants (rewrite)
src/i18n.ts                        full ES/EN dictionary (rewrite)
src/data/mock.ts                   language-agnostic mockup data
src/anim/motion.ts                 reduced-motion/pointer queries, Lenis+ScrollTrigger init, scrollToSection
src/anim/useReveal.ts              staggered enter animation hook
src/styles/tokens.css              CSS variables (palette, type scale, radii, glass)
src/styles/base.css                reset, typography, container, focus, utilities
src/components/brand/logoPaths.ts  path data extracted from assets/*.svg
src/components/brand/Logo.tsx      horizontal | isotype, unique gradient ids
src/components/brand/NovaStar.tsx  4-point star
src/components/brand/Peaks.tsx     layered mountain silhouettes
src/components/brand/Halos.tsx     blurred aqua/violet light spots
src/components/brand/Sparkles.tsx  deterministic twinkling stars
src/components/ui/{Button,GlassCard,Kicker,Icon,CountUp}.tsx (+ ui.css)
src/components/mockups/{WindowFrame,BookingsMock,OverviewMock,ClientsMock,PaymentsMock,ChatMock}.tsx (+ mockups.css)
src/components/layout/{Nav,Footer,CookieBanner}.tsx (+ css)
src/components/sections/{Hero,Benefits,Features,Cima,Solutions,Pricing,Team,FinalCta,Contact}.tsx (+ one css each)
src/test/setup.ts                  jest-dom, matchMedia/IntersectionObserver mocks
src/**/*.test.ts(x)                colocated tests
```
Delete: `src/components/{Concept,Story,Mission,HeroArt,Starfield,Star,Reveal,Products,Team,Hero,Nav,Footer,Contact,CookieBanner}.tsx`, `src/motion.ts`, `src/styles.css`.

---

### Task 1: Tooling, content layer and clean slate

**Files:**
- Modify: `package.json`, `vite.config.ts`, `index.html`, `src/main.tsx`
- Rewrite: `src/App.tsx`, `src/config.ts`, `src/i18n.ts`
- Create: `src/data/mock.ts`, `src/test/setup.ts`, `src/config.test.ts`, `src/i18n.test.ts`
- Delete: files listed above under "Delete"

**Interfaces:**
- Produces:
  - `type Lang = 'es' | 'en'` (in `i18n.ts`), `DEFAULT_LANG: Lang = 'es'`, `LANG_KEY = 'cimova-lang'`
  - `translations: { es: Dict; en: Dict }`, `type Dict = typeof es` — `en` is annotated `: Dict` so key parity is compile-checked.
  - Dict top-level keys: `meta, nav, hero, mock, why, features, cima, solutions, pricing, team, finalCta, contact, footer, cookie`
  - `appUrl(lang: Lang, path: string): string`, `legalUrl(kind: 'terms' | 'privacy'): string`, `whatsappUrl(lang: Lang, kind: 'info' | 'support'): string`
  - `TEAM: { name?: string; photo?: string }[]` (length 4, all empty now), `initialsOf(name: string): string`
  - `SECTION_IDS = ['top','por-que','funciones','cima','soluciones','precios','equipo','contacto'] as const`
  - `mock.ts`: `BOOKINGS`, `SERVICE_TOTALS`, `CLIENTS`, `PAYMENTS`, `PERIOD_TOTALS`, `CHAT` (see copy doc; texts that differ by language — statuses, relative dates, chat lines — live in `Dict.mock`/`Dict.cima`, data rows reference them by key)

- [ ] **Step 1: Install deps**

Run: `npm i gsap@^3.15.1 @gsap/react@^2.1.2 lenis@^1.3.28 @hugeicons/react@^1.1.10 @hugeicons/core-free-icons@^4.4.0 && npm i -D vitest@^5.1.2 @testing-library/react@^16.3.3 @testing-library/jest-dom @testing-library/user-event jsdom@^31.0.1`
Add script `"test": "vitest run"`. In `vite.config.ts` add `test: { environment: 'jsdom', setupFiles: ['src/test/setup.ts'], globals: true }` (add `/// <reference types="vitest/config" />`). `setup.ts`: import `@testing-library/jest-dom/vitest`; define `window.matchMedia` returning `{ matches: false, ... }` (overridable per test via `vi.spyOn`); stub `IntersectionObserver`; `window.scrollTo = vi.fn()`.

- [ ] **Step 2: Write failing tests**

```ts
// src/config.test.ts
test('ES links carry /es prefix', () => expect(appUrl('es', '/signup?plan=starter')).toBe('https://cimova.app/es/signup?plan=starter'));
test('EN links have no prefix', () => expect(appUrl('en', '/glowapp')).toBe('https://cimova.app/glowapp'));
test('legal links never prefixed', () => expect(legalUrl('privacy')).toBe('https://cimova.app/privacy'));
test('whatsapp info ES', () => expect(whatsappUrl('es', 'info')).toBe('https://wa.me/17039289235?text=' + encodeURIComponent('Hola, quiero más información sobre CIMOVA.')));
test('initials', () => { expect(initialsOf('Ana María Pérez')).toBe('AP'); expect(initialsOf('Rodrigo')).toBe('R'); });
test('team has 4 slots, no fake names', () => { expect(TEAM).toHaveLength(4); expect(TEAM.every(m => !m.name)).toBe(true); });

// src/i18n.test.ts
test('no empty strings in either language', () => { /* walk both dicts recursively; every leaf string has trim().length > 0 */ });
test('arrays have equal length across languages', () => { /* walk; for every array path, es.length === en.length */ });
test('hero H1 per brand', () => { expect(translations.es.hero.title).toBe('Tu negocio bajo control.'); expect(translations.en.hero.title).toBe('Your business, under control.'); });
test('8 industries in contact', () => { expect(translations.es.contact.industries).toHaveLength(8); });
```

- [ ] **Step 3: Run** `npm test` → FAIL (exports missing).

- [ ] **Step 4: Implement `config.ts`, `i18n.ts`, `data/mock.ts`** with every string from `copy-cimova-app.md`. Delete the old components/styles/motion. `App.tsx` for now: lang state (`initialLang()` reads `localStorage` inside try/catch, falls back to `DEFAULT_LANG`), sets `document.documentElement.lang`, `document.title`, meta description, and renders `<main id="top" />`. `main.tsx` imports `./styles/tokens.css` and `./styles/base.css` (create empty files now). `index.html`: replace Manrope/JetBrains link with `Outfit:wght@400;500;600;700;800` + `Lato:wght@400;700`, `theme-color #0A0714`, favicon → `/favicon.svg` regenerated from `assets/isotipo.svg` (copy to `public/favicon.svg`).

- [ ] **Step 5: Run** `npm test` → PASS; `npm run build` → exits 0.

- [ ] **Checkpoint (no commit):** `npm test && npm run build` both green.

---

### Task 2: Design tokens, motion layer, brand & UI primitives

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/base.css`, `src/anim/motion.ts`, `src/anim/useReveal.ts`, `src/components/brand/*`, `src/components/ui/*`, `src/components/brand/brand.test.tsx`, `src/components/ui/ui.test.tsx`, `src/anim/motion.test.ts`

**Interfaces:**
- Consumes: `Dict`, `Lang` (Task 1)
- Produces:
  - `prefersReducedMotion(): boolean`, `isDesktopPointer(): boolean` (`(min-width: 1024px) and (pointer: fine)`)
  - `initSmoothScroll(): Lenis | null` — registers ScrollTrigger once; null under reduced motion; otherwise Lenis synced via `lenis.on('scroll', ScrollTrigger.update)` and `gsap.ticker.add(t => lenis.raf(t * 1000))`, `gsap.ticker.lagSmoothing(0)`
  - `scrollToSection(id: string): void` — Lenis `scrollTo('#id', { offset: -NAV_OFFSET })` when active, else `window.scrollTo` (behavior `auto` under reduced motion). `NAV_OFFSET = 80`.
  - `useReveal(scope: RefObject<HTMLElement | null>, opts?: { selector?: string; stagger?: number; y?: number }): void` — default selector `[data-reveal]`, `y 28`, `stagger 0.08`, `ScrollTrigger start 'top 85%'`, `once: true`; no-op under reduced motion. Elements are visible by default in CSS (GSAP sets the from-state), so no-JS/reduced-motion never hides content.
  - `<Logo variant?: 'horizontal' | 'isotype'; className?: string />` — inline SVG, `role="img"`, `aria-label="Cimova"`, gradient ids suffixed with `useId()`.
  - `<NovaStar size?: number; className?: string; glow?: boolean />`, `<Peaks className?: string />` (3 layers each `data-peak-layer`), `<Halos variant: 'hero' | 'section' | 'cta' />` (spots `data-halo`), `<Sparkles count: number; className?: string />` (deterministic positions from index, no `Math.random` in render)
  - `<Button href?: string; onClick?: () => void; variant: 'primary' | 'ghost'; size?: 'md' | 'lg'; children />` (renders `<a>` when href, else `<button>`), `<GlassCard as?: ElementType; className?; children />`, `<Kicker>` (NovaStar + uppercase Outfit label), `<Icon icon: IconSvgElement; size?: number; className? />` (wraps `HugeiconsIcon`, `strokeWidth 1.6`), `<CountUp value: number; prefix?: string; className? />` + `formatNumber(value: number, prefix = ''): string`

- [ ] **Step 1: Write failing tests**

```tsx
test('formatNumber', () => { expect(formatNumber(1340, '$')).toBe('$1,340'); expect(formatNumber(5820, '$')).toBe('$5,820'); expect(formatNumber(248)).toBe('248'); });
test('reduced motion → no Lenis', () => { mockMatchMedia({ '(prefers-reduced-motion: reduce)': true }); expect(initSmoothScroll()).toBeNull(); });
test('two Logos have unique gradient ids', () => { const { container } = render(<><Logo /><Logo /></>); const ids = [...container.querySelectorAll('linearGradient')].map(g => g.id); expect(new Set(ids).size).toBe(ids.length); });
test('Logo is labelled', () => { render(<Logo />); expect(screen.getByRole('img', { name: 'Cimova' })).toBeInTheDocument(); });
test('CountUp shows final value under reduced motion', () => { mockMatchMedia({ '(prefers-reduced-motion: reduce)': true }); render(<CountUp value={1340} prefix="$" />); expect(screen.getByText('$1,340')).toBeInTheDocument(); });
test('Button with href renders link', () => { render(<Button href="https://cimova.app/es/signup" variant="primary">Empieza gratis</Button>); expect(screen.getByRole('link', { name: 'Empieza gratis' })).toHaveAttribute('href', 'https://cimova.app/es/signup'); });
```
(`mockMatchMedia(map)` helper lives in `src/test/setup.ts`, exported.)

- [ ] **Step 2: Run** `npm test` → FAIL.

- [ ] **Step 3: Implement.** `tokens.css`: palette vars from Global Constraints + `--glass-bg: rgba(243,240,250,.05)`, `--glass-border: rgba(243,240,250,.12)`, `--glass-blur: 20px`, `--grad-brand: linear-gradient(120deg, #5EEAD4, #C4A6FF)`, fluid type scale (H1 `clamp(2.75rem, 6vw, 5.5rem)`), radii 14/20/28, ease `cubic-bezier(.22,1,.36,1)`. `base.css`: body bg Noche, color Niebla, Lato body / Outfit headings, `.container` max 1200 px + 24 px gutter (16 px < 480), `:focus-visible` 2 px aqua ring, `@media (prefers-reduced-motion: reduce)` kills CSS animations. `logoPaths.ts`: copy path `d`/transform strings from `docs/superpowers/specs/assets/logo-horizontal.svg`. Peaks: three overlapping triangle-ish silhouettes in lavender→transparent gradients (PDF p.17 "Cimas en capas"). Halos: absolutely positioned circles, `filter: blur(80px)`, aqua `#5EEAD4` @ .18 and lavender `#C4A6FF` @ .22, slow CSS drift keyframes (40–60 s). Sparkles: NovaStar instances with CSS twinkle, staggered by index. NovaStar `glow` → slow pulse (scale 1→1.08, glow opacity, 3 s). Button `primary`: `--grad-brand` fill, dark Noche text, hover → light sheen sweeping across (pseudo-element, 0.8 s) + magnetic offset ≤ 6 px toward cursor only when `isDesktopPointer()`; `ghost`: glass with border. Pick Hugeicons by meaning; verify each import name exists in `@hugeicons/core-free-icons`. Custom brand icons (PDF p.17 mountain/star variants) are built from Peaks/NovaStar shapes and used as decorative accents in kickers and section dividers.

- [ ] **Step 4: Run** `npm test` → PASS; `npm run build` → 0.

- [ ] **Checkpoint (no commit):** tests + build green.

---

### Task 3: Product mockups

**Files:**
- Create: `src/components/mockups/{WindowFrame,BookingsMock,OverviewMock,ClientsMock,PaymentsMock}.tsx`, `mockups.css`, `mockups.test.tsx`

**Interfaces:**
- Consumes: `Dict`, `mock.ts` data, `CountUp`, `Icon`
- Produces: `<WindowFrame title: string; className?; children />`; `<BookingsMock t: Dict />`, `<OverviewMock t: Dict />`, `<ClientsMock t: Dict />`, `<PaymentsMock t: Dict />`. Each root has `data-mock="<name>"`; animatable rows carry `data-mock-row`.

- [ ] **Step 1: Write failing tests**

```tsx
test('bookings: 5 rows, one pending (ES)', () => { render(<BookingsMock t={translations.es} />); expect(screen.getAllByText(/Confirmada/)).toHaveLength(4); expect(screen.getByText('Pendiente')).toBeInTheDocument(); expect(screen.getByText('Hoy · Jueves 26')).toBeInTheDocument(); });
test('clients: 6 rows and 248 header (EN)', () => { const { container } = render(<ClientsMock t={translations.en} />); expect(container.querySelectorAll('[data-mock-row]')).toHaveLength(6); expect(screen.getByText('248 registered clients')).toBeInTheDocument(); });
test('payments totals', () => { mockMatchMedia({ '(prefers-reduced-motion: reduce)': true }); render(<PaymentsMock t={translations.es} />); ['$255', '$1,340', '$5,820'].forEach(v => expect(screen.getByText(v)).toBeInTheDocument()); });
test('overview 5 service bars', () => { const { container } = render(<OverviewMock t={translations.es} />); expect(container.querySelectorAll('[data-bar]')).toHaveLength(5); });
```

- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** — dark glass app chrome (traffic-light dots, title bar), Outfit numerals, status pills (Confirmada aqua tint, Pendiente lavender tint), service color bars using palette, avatar initials circles with brand gradient. Bar widths proportional to amount (max $90 = 100%). **Step 4: Run** → PASS.

- [ ] **Checkpoint (no commit):** tests + build green.

---

### Task 4: App shell — Nav, Footer, Cookie banner, language & scroll wiring

**Files:**
- Create: `src/components/layout/{Nav,Footer,CookieBanner}.tsx`, `layout.css`, `src/App.test.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `Dict`, `Lang`, `appUrl`, `legalUrl`, `whatsappUrl`, `Logo`, `Button`, `initSmoothScroll`, `scrollToSection`, `SECTION_IDS`
- Produces: `App` renders `<Nav t lang setLang />`, `<main>` with sections (placeholders `<section id=…>` until later tasks replace them), `<Footer t lang />`, `<CookieBanner t />`. `Nav` props `{ t: Dict; lang: Lang; setLang: (l: Lang) => void }`. Cookie consent key `cimova-cookies` = `'accepted' | 'rejected'`.

- [ ] **Step 1: Write failing tests** (`App.test.tsx`)

```tsx
test('switching to EN flips signup link prefix', async () => { render(<App />); await user.click(screen.getByRole('button', { name: 'EN' })); expect(screen.getAllByRole('link', { name: 'Start free' })[0]).toHaveAttribute('href', 'https://cimova.app/signup'); });
test('ES default signup link', () => { render(<App />); expect(screen.getAllByRole('link', { name: 'Empieza gratis' })[0]).toHaveAttribute('href', 'https://cimova.app/es/signup'); });
test('lang persisted', async () => { render(<App />); await user.click(screen.getByRole('button', { name: 'EN' })); expect(localStorage.getItem('cimova-lang')).toBe('en'); });
test('localStorage throwing falls back to ES', () => { vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); }); render(<App />); expect(document.documentElement.lang).toBe('es'); });
test('lang change refreshes ScrollTrigger', async () => { const spy = vi.spyOn(ScrollTrigger, 'refresh'); render(<App />); await user.click(screen.getByRole('button', { name: 'EN' })); expect(spy).toHaveBeenCalled(); });
// file top: vi.mock('./anim/motion', async (orig) => ({ ...(await orig()), scrollToSection: vi.fn() })) — ESM exports can't be spied directly
test('nav link scrolls to section and closes mobile menu', async () => { const spy = vi.mocked(scrollToSection); render(<App />); await user.click(screen.getByRole('button', { name: /menú/i })); await user.click(screen.getAllByRole('link', { name: 'Precios' })[0]); expect(spy).toHaveBeenCalledWith('precios'); expect(screen.getByRole('button', { name: /menú/i })).toHaveAttribute('aria-expanded', 'false'); });
test('cookie banner hides after reject', async () => { render(<App />); await user.click(screen.getByRole('button', { name: 'Rechazar' })); expect(screen.queryByRole('button', { name: 'Rechazar' })).toBeNull(); });
test('sections in spec order', () => { const { container } = render(<App />); expect([...container.querySelectorAll('main > section')].map(s => s.id)).toEqual(['top','por-que','funciones','cima','soluciones','precios','equipo','contacto']); });
```

- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.**
  - Nav: fixed; at top it is transparent full-width; after 40 px scroll it morphs (GSAP `to`, 0.4 s) into a centered floating glass pill (`--glass-*`, radius 999). Sliding active-section indicator driven by ScrollTrigger `onToggle` per section. Logo hover → soft glow only. ES/EN segmented toggle (buttons named `ES`/`EN`, `aria-pressed`). Ghost "Hablemos/Talk to us" → `#contacto`, primary "Empieza gratis/Start free" → `appUrl(lang,'/signup')`. Below 1024 px: hamburger button (`aria-label` "Abrir menú"/"Open menu", `aria-expanded`) opening a glass panel; Escape and link click close it.
  - App: `useEffect(() => { const l = initSmoothScroll(); return () => l?.destroy(); }, [])`; on `lang` change `ScrollTrigger.refresh()`.
  - Footer: logo, tagline, 3 columns per copy doc, bottom row; subtle Peaks echo + halo.
  - CookieBanner: glass card bottom-right; Accept/Reject persist (try/catch).
- [ ] **Step 4: Run** → PASS.

- [ ] **Checkpoint (no commit):** tests + build green; `npm run dev` and view nav at 1440 and 375 in the browser pane (launch config `dev`, port 5173).

---

### Task 5: Hero

**Files:** Create `src/components/sections/Hero.tsx`, `hero.css`, `Hero.test.tsx`; Modify `App.tsx` (replace `top` placeholder)

**Interfaces:** Consumes `Dict`, `Lang`, `appUrl`, `Peaks`, `Halos`, `Sparkles`, `Kicker`, `Button`, `BookingsMock`, `OverviewMock`, `scrollToSection`. Produces `<Hero t: Dict; lang: Lang />` as `<section id="top">`.

- [ ] **Step 1: Failing tests**

```tsx
test('hero headline + CTAs (ES)', () => { render(<Hero t={translations.es} lang="es" />); expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Tu negocio bajo control.'); expect(screen.getByRole('link', { name: 'Empieza gratis' })).toHaveAttribute('href', 'https://cimova.app/es/signup'); expect(screen.getByRole('link', { name: 'Ver cómo funciona' })).toHaveAttribute('href', '#funciones'); });
test('hero shows both mockups', () => { const { container } = render(<Hero t={translations.en} lang="en" />); expect(container.querySelector('[data-mock="bookings"]')).not.toBeNull(); expect(container.querySelector('[data-mock="overview"]')).not.toBeNull(); });
```

- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** — two-column ≥1024 (copy left, mockup stack right), single column below with mockup under copy and Overview card smaller/overlapping. H1 words wrapped in spans; "bajo control"/"under control" in `--grad-brand` text. Load timeline via `useGSAP` (skip under reduced motion): halos fade/scale in (0–0.6 s) → Peaks layers rise with stagger 0.12 → kicker/H1 words/sub/CTAs stagger 0.06 → Bookings window from `rotateX 12°, y 40, opacity 0` to flat (0.9 s) → Overview card enters at +0.3 s then floats (yoyo y ±8, 4 s). Scroll parallax (`scrub: true`): Peaks layers at y 0/-40/-80, halos -60, mockup stack y 60 + scale .96. "See it in action" → `scrollToSection('funciones')` (keep `href="#funciones"`). **Step 4: Run** → PASS.

- [ ] **Checkpoint (no commit):** tests + build green; visually check the load sequence at 1440 and 375.

---

### Task 6: Why Cimova (benefits)

**Files:** Create `sections/Benefits.tsx`, `benefits.css`, `Benefits.test.tsx`; Modify `App.tsx`

**Interfaces:** Consumes `Dict`, `GlassCard`, `Kicker`, `Icon`, `useReveal`. Produces `<Benefits t: Dict />` as `<section id="por-que">`.

- [ ] **Step 1: Failing test**

```tsx
test('six benefit cards, visible under reduced motion', () => { mockMatchMedia({ '(prefers-reduced-motion: reduce)': true }); render(<Benefits t={translations.es} />); expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(6); expect(screen.getByText('Sin comisiones')).toBeVisible(); });
```

- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** — 3×2 grid (2 cols at 768, 1 col below), glass cards with icon in a gradient-ringed tile; `useReveal` stagger; pointer-follow radial highlight on cards only when `isDesktopPointer()`. **Step 4: Run** → PASS.

- [ ] **Checkpoint (no commit):** tests + build green.

---

### Task 7: CIMA chat

**Files:** Create `sections/Cima.tsx`, `mockups/ChatMock.tsx`, `src/anim/chatSchedule.ts`, `chatSchedule.test.ts`, `Cima.test.tsx`, `cima.css`; Modify `App.tsx`

**Interfaces:**
- Consumes `Dict`, `Lang`, `appUrl`, `CHAT`, `NovaStar`, `Kicker`, `Button`
- Produces: `buildChatSchedule(from: ('client' | 'cima')[], opts?: { gapMs?: number; typingMs?: number }): { showTypingAt: number | null; showAt: number }[]` — defaults `gapMs 700`, `typingMs 900`; first message `showAt 0`; each next: `t += gap`; if `cima`: `showTypingAt = t`, `t += typing`; `showAt = t`. `<ChatMock t: Dict; play: boolean />` (reduced motion → all shown). `<Cima t; lang />` as `<section id="cima">`.

- [ ] **Step 1: Failing tests**

```ts
test('schedule', () => { const s = buildChatSchedule(['client','cima','client']); expect(s[0]).toEqual({ showTypingAt: null, showAt: 0 }); expect(s[1]).toEqual({ showTypingAt: 700, showAt: 1600 }); expect(s[2]).toEqual({ showTypingAt: null, showAt: 2300 }); });
test('reduced motion shows whole conversation + booked state', () => { mockMatchMedia({ '(prefers-reduced-motion: reduce)': true }); render(<ChatMock t={translations.es} play={false} />); expect(screen.getAllByTestId('chat-msg')).toHaveLength(6); expect(screen.getByTestId('chat-booked')).toBeInTheDocument(); });
test('CTAs (EN)', () => { render(<Cima t={translations.en} lang="en" />); expect(screen.getByRole('link', { name: 'Learn more' })).toHaveAttribute('href', 'https://cimova.app/cima'); });
```

- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** — phone-shaped glass device with lavender/aqua glow and soft light rays behind (useglow reference); WhatsApp-like header with Nova-star avatar on gradient circle, "en línea", encryption note, bubbles (client right in lavender tint, CIMA left in glass), typing dots, timestamps; plays once when 40% in view (ScrollTrigger `once`), timers cleared on unmount; final "✓" pill with NovaStar (`data-testid="chat-booked"`). Copy column: kicker, title, text, 3 bullets with NovaStar, two CTAs. **Step 4: Run** → PASS.

- [ ] **Checkpoint (no commit):** tests + build green.

---

### Task 8: Features (pinned scroll showcase)

**Files:** Create `sections/Features.tsx`, `src/anim/featureIndex.ts`, `featureIndex.test.ts`, `Features.test.tsx`, `features.css`; Modify `App.tsx`

**Interfaces:** Consumes `Dict`, `ClientsMock`, `BookingsMock`, `PaymentsMock`, `isDesktopPointer`, `prefersReducedMotion`. Produces `featureIndexFromProgress(progress: number, count: number): number` (clamped floor) and `<Features t: Dict />` as `<section id="funciones">`.

- [ ] **Step 1: Failing tests**

```ts
test.each([[0,0],[0.34,1],[0.99,2],[1,2],[-0.2,0]])('progress %f → %i', (p, i) => expect(featureIndexFromProgress(p, 3)).toBe(i));
test('stacked layout on touch/narrow', () => { /* matchMedia default false → not desktop */ render(<Features t={translations.es} />); expect(screen.getAllByTestId('feature-panel')).toHaveLength(3); expect(screen.queryByRole('tablist')).toBeNull(); });
test('pinned layout on desktop exposes tabs', async () => { mockMatchMedia({ '(min-width: 1024px) and (pointer: fine)': true }); render(<Features t={translations.es} />); expect(screen.getAllByRole('tab')).toHaveLength(3); expect(screen.getByRole('tab', { name: 'Clientes' })).toHaveAttribute('aria-selected', 'true'); });
test('reduced motion on desktop still stacks', () => { mockMatchMedia({ '(min-width: 1024px) and (pointer: fine)': true, '(prefers-reduced-motion: reduce)': true }); render(<Features t={translations.es} />); expect(screen.getAllByTestId('feature-panel')).toHaveLength(3); });
```

- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** — pinned mode: ScrollTrigger `pin: true`, `end: '+=300%'`, `scrub: 0.6`, `onUpdate: self => setIndex(featureIndexFromProgress(self.progress, 3))`; crossfade + slight y/scale between mockups and copy (0.5 s), tab pills with animated active background (aqua→lavender), thin progress bar under tabs, "Sigue bajando / Keep scrolling" hint fading out at end; clicking a tab scrolls to `start + (end-start) * (i + 0.5) / 3`. Mockup sits on a glass stage with halo and a slow light sweep. Stacked mode: three `feature-panel` articles with `useReveal`. Decide mode once on mount and on `matchMedia` change. **Step 4: Run** → PASS.

- [ ] **Checkpoint (no commit):** tests + build green; scroll through at 1440 (pin works, tabs sync, no jump at unpin) and at 375 (stacked).

---

### Task 9: Solutions & Pricing

**Files:** Create `sections/{Solutions,Pricing}.tsx`, `solutions.css`, `pricing.css`, `Solutions.test.tsx`, `Pricing.test.tsx`; Modify `App.tsx`

**Interfaces:** Consumes `Dict`, `Lang`, `appUrl`, `GlassCard`, `Icon`, `Button`, `Kicker`, `useReveal`, `isDesktopPointer`. Produces `<Solutions t lang />` (`id="soluciones"`), `<Pricing t lang />` (`id="precios"`).

- [ ] **Step 1: Failing tests**

```tsx
test('four solutions; home services has Pronto and no link', () => { render(<Solutions t={translations.es} lang="es" />); expect(screen.getAllByRole('article')).toHaveLength(4); expect(screen.getByText('Pronto')).toBeInTheDocument(); expect(screen.getAllByRole('link', { name: /Conocer/ })).toHaveLength(3); expect(screen.getAllByRole('link', { name: /Conocer/ })[0]).toHaveAttribute('href', 'https://cimova.app/es/glowapp'); });
test('pricing links per plan (EN)', () => { render(<Pricing t={translations.en} lang="en" />); const starts = screen.getAllByRole('link', { name: 'Start free' }); expect(starts[0]).toHaveAttribute('href', 'https://cimova.app/signup?plan=starter'); expect(starts[1]).toHaveAttribute('href', 'https://cimova.app/signup?plan=professional'); expect(screen.getByRole('link', { name: 'Talk to us' })).toHaveAttribute('href', '#contacto'); });
test('professional is highlighted', () => { render(<Pricing t={translations.es} lang="es" />); expect(screen.getByText('MÁS POPULAR').closest('[data-plan]')).toHaveAttribute('data-plan', 'professional'); });
```

- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** — Solutions: 4 glass cards with icon tile, category label, name, pitch, link with arrow that slides on hover; subtle 3D tilt (max 6°) + cursor spotlight only when `isDesktopPointer()`; "Pronto" card dimmed with lavender badge. Pricing: 3 cards; Professional raised, animated conic-gradient border (aqua↔lavender, 6 s loop, static under reduced motion), price numbers in Outfit; feature lists with NovaStar bullets; on mobile Professional first (CSS `order`). Note line under cards. **Step 4: Run** → PASS.

- [ ] **Checkpoint (no commit):** tests + build green.

---

### Task 10: Team (mission, values, people)

**Files:** Create `sections/Team.tsx`, `team.css`, `Team.test.tsx`; Modify `App.tsx`

**Interfaces:** Consumes `Dict`, `TEAM`, `initialsOf`, `GlassCard`, `Kicker`, `Icon`, `useReveal`. Produces `<Team t: Dict />` (`id="equipo"`); cards render from `TEAM[i]` + `t.team.roles[i]`.

- [ ] **Step 1: Failing tests**

```tsx
test('no names yet → roles only, no initials', () => { render(<Team t={translations.es} />); expect(screen.getAllByTestId('team-card')).toHaveLength(4); expect(screen.getByText('Ingeniería')).toBeInTheDocument(); expect(screen.queryByTestId('team-initials')).toBeNull(); });
test('name present → initials + name', () => { TEAM[0].name = 'Ana Pérez'; render(<Team t={translations.es} />); expect(screen.getByTestId('team-initials')).toHaveTextContent('AP'); expect(screen.getByText('Ana Pérez')).toBeInTheDocument(); TEAM[0].name = undefined; });
test('four values from brand manual', () => { render(<Team t={translations.en} />); ['Innovation','Professionalism','Minimalism','Trust'].forEach(v => expect(screen.getByText(v)).toBeInTheDocument()); });
```

- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** — compact: value-proposition line large in Outfit with gradient on second sentence, mission paragraph, 4 value cards (2×2 → 1 col), team grid 4 → 2 → 2 cols; role-only card shows a role icon in a gradient ring; photo replaces it when `photo` set. **Step 4: Run** → PASS.

- [ ] **Checkpoint (no commit):** tests + build green.

---

### Task 11: Final CTA & Contact

**Files:** Create `sections/{FinalCta,Contact}.tsx`, `src/contact/validate.ts`, `validate.test.ts`, `Contact.test.tsx`, `contact.css`; Modify `App.tsx`

**Interfaces:** Consumes `Dict`, `Lang`, `appUrl`, `whatsappUrl`, `legalUrl`, `Peaks`, `Halos`, `Logo`, `Button`. Produces `validateContact(f: { name: string; email: string; industry: string; terms: boolean }): { ok: boolean; errors: Partial<Record<'name' | 'email' | 'industry' | 'terms', true>> }`; `<FinalCta t lang />` (rendered inside the `contacto` section, above the form) and `<Contact t lang />` (`id="contacto"`).

- [ ] **Step 1: Failing tests**

```ts
test('validate', () => { expect(validateContact({ name: '', email: 'x', industry: '', terms: false }).errors).toEqual({ name: true, email: true, industry: true, terms: true }); expect(validateContact({ name: 'Ana', email: 'ana@x.com', industry: 'nail', terms: true }).ok).toBe(true); });
test('cannot send without accepting terms', async () => { render(<Contact t={translations.es} lang="es" />); /* fill name, email, choose industry, leave terms */ await user.click(screen.getByRole('button', { name: 'Enviar mensaje' })); expect(screen.queryByTestId('contact-sent')).toBeNull(); expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true'); });
test('valid submit shows sent state', async () => { /* fill all + check terms */ expect(await screen.findByTestId('contact-sent')).toBeInTheDocument(); });
test('8 industries + placeholder', () => { render(<Contact t={translations.en} lang="en" />); expect(screen.getAllByRole('option')).toHaveLength(9); });
```

- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** — FinalCta: big centered glass panel, Peaks silhouette rising from bottom, halos, isotipo with soft pulse glow (no part animation), headline + sub + "Comenzar gratis" → `appUrl(lang,'/signup')` + "Ver todas las apps" → `#soluciones`. Contact: two columns (copy + WhatsApp link left, glass form right); fields per copy doc; inline error states (lavender border + message), terms label links to `legalUrl`; submit is local only (keep TODO comment for endpoint) → success panel with NovaStar burst. **Step 4: Run** → PASS.

- [ ] **Checkpoint (no commit):** tests + build green.

---

### Task 12: Polish, responsive & motion QA, local hand-off

**Files:** Modify any section CSS as found; no new features.

- [ ] **Step 1:** `npm test && npm run build` → both green; note gzip JS size from build output (expect ≤ ~140 KB gz).
- [ ] **Step 2:** `npm run dev` (launch config `dev`), open `http://localhost:5173` in the browser pane. Screenshot full scroll at 1440, 1280, 1024, 768, 375, 360. Check: no horizontal scroll, text never overlaps mockups, nav pill readable over every section, Features pin enters/leaves without jump, chat plays once, counters land on exact values.
- [ ] **Step 3:** Emulate `prefers-reduced-motion: reduce` (DevTools via `javascript_tool` check `matchMedia` or OS setting) and confirm Review Focus #1: all content visible, no pin.
- [ ] **Step 4:** Switch to EN mid-page; confirm Review Focus #3 (copy swaps, links lose `/es`, pinned section still aligned).
- [ ] **Step 5:** Keyboard pass: Tab through nav, toggle, menu, tabs, form; focus ring always visible; Escape closes menu.
- [ ] **Step 6:** Contrast spot-check: Lavanda claro `#B9B2D2` body text on Noche ≥ 4.5:1; any text on glass cards ≥ 4.5:1.
- [ ] **Step 7:** Hand off to the user with the local URL and screenshots. **Do not commit, push or deploy** — wait for explicit authorization.
