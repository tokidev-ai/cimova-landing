import { useState } from 'react';
import type { Dict } from '../i18n';

const KEY = 'cimova-cookie';

export function CookieBanner({ t }: { t: Dict }) {
  const [open, setOpen] = useState(() => {
    try {
      return !localStorage.getItem(KEY);
    } catch {
      return true;
    }
  });
  if (!open) return null;
  const choose = (v: 'accepted' | 'rejected') => () => {
    try {
      localStorage.setItem(KEY, v);
    } catch {}
    setOpen(false);
  };
  return (
    <div className="cookie" role="dialog" aria-live="polite">
      <span className="cookie-text">{t.cookie.text}</span>
      <div className="cookie-actions">
        <button type="button" onClick={choose('rejected')} className="cookie-reject">
          {t.cookie.reject}
        </button>
        <button type="button" onClick={choose('accepted')} className="cookie-accept">
          {t.cookie.accept}
        </button>
      </div>
    </div>
  );
}
