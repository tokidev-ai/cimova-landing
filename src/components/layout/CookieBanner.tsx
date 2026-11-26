import { CookieIcon } from '@hugeicons/core-free-icons';
import { useState } from 'react';
import type { Dict } from '../../i18n';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import './layout.css';

export const COOKIE_KEY = 'cimova-cookies';
type Decision = 'accepted' | 'rejected';

function storedDecision(): Decision | null {
  try {
    const v = localStorage.getItem(COOKIE_KEY);
    return v === 'accepted' || v === 'rejected' ? v : null;
  } catch {
    return null; // storage blocked: ask again rather than assume
  }
}

interface CookieBannerProps {
  t: Dict;
}

/** Bottom-right consent card. Remembers the choice; nothing is tracked until "accepted" (no analytics wired yet). */
export function CookieBanner({ t }: CookieBannerProps) {
  const [decision, setDecision] = useState<Decision | null>(storedDecision);

  if (decision) return null;

  const decide = (value: Decision) => {
    try {
      localStorage.setItem(COOKIE_KEY, value);
    } catch {
      /* storage blocked: the choice only lasts for this visit */
    }
    setDecision(value);
  };

  return (
    <section className="cookie glass" aria-labelledby="cookie-title" aria-describedby="cookie-text">
      <div className="cookie__head">
        <Icon icon={CookieIcon} size={20} />
        <p id="cookie-title" className="cookie__title">
          {t.cookie.title}
        </p>
      </div>
      <p id="cookie-text" className="cookie__text">
        {t.cookie.text}
      </p>
      <div className="cookie__actions">
        <Button variant="ghost" onClick={() => decide('rejected')}>
          {t.cookie.reject}
        </Button>
        <Button variant="primary" onClick={() => decide('accepted')}>
          {t.cookie.accept}
        </Button>
      </div>
    </section>
  );
}
