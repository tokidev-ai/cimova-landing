import type { Lang } from './i18n';

export { DEFAULT_LANG, LANG_KEY } from './i18n';

const APP_BASE = 'https://cimova.app';
const WHATSAPP_BASE = 'https://wa.me/17039289235';

export const CONTACT_EMAIL = 'hola@cimova.app';

/** Section ids, in page order. */
export const SECTION_IDS = ['top', 'por-que', 'funciones', 'cima', 'soluciones', 'precios', 'equipo', 'contacto'] as const;
export type SectionId = (typeof SECTION_IDS)[number];

/** Link into the Cimova app. ES carries the /es prefix (as on cimova.app); EN has none. `path` starts with "/". */
export function appUrl(lang: Lang, path: string): string {
  return `${APP_BASE}${lang === 'es' ? '/es' : ''}${path}`;
}

/** Terms / privacy live outside the language prefix. */
export function legalUrl(kind: 'terms' | 'privacy'): string {
  return `${APP_BASE}/${kind}`;
}

const WHATSAPP_TEXT: Record<'info' | 'support', Record<Lang, string>> = {
  info: {
    es: 'Hola, quiero más información sobre CIMOVA.',
    en: 'Hi, I want more information about CIMOVA.',
  },
  support: {
    es: 'Hola, necesito soporte con mi cuenta de ADEC Nova.',
    en: 'Hi, I need support with my ADEC Nova account.',
  },
};

export function whatsappUrl(lang: Lang, kind: 'info' | 'support'): string {
  return `${WHATSAPP_BASE}?text=${encodeURIComponent(WHATSAPP_TEXT[kind][lang])}`;
}

export interface TeamSlot {
  name?: string;
  photo?: string;
}

/**
 * Team slots, in the same order as `Dict.team.roles`.
 * Fill `name` (and optionally `photo`) to show initials + name (or the photo) instead of the role icon.
 */
export const TEAM: TeamSlot[] = [{}, {}, {}, {}];

/** First letter of the first and last word: "Ana María Pérez" -> "AP", "Rodrigo" -> "R". */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
}
