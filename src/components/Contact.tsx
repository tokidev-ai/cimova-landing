import { useState, type FormEvent } from 'react';
import type { Dict } from '../i18n';
import { CONTACT_EMAIL, WHATSAPP_URL } from '../config';
import { Reveal } from './Reveal';
import { Star } from './Star';

const empty = { name: '', email: '', msg: '' };

export function Contact({ t }: { t: Dict }) {
  const [type, setType] = useState(0);
  const [form, setForm] = useState(empty);
  const [sent, setSent] = useState(false);

  const field = (k: keyof typeof empty) => ({
    value: form[k],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value })),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // TODO: send { type: t.contact.types[type], ...form } to a real endpoint.
    setSent(true);
  };

  return (
    <section id="contacto" className="section contact">
      <div className="contact-glow" />
      <div className="contact-grid">
        <div>
          <Reveal className="kicker">
            <Star />
            {t.contact.kicker}
          </Reveal>
          <Reveal as="h2" delay={100} className="contact-title">
            {t.contact.title}
          </Reveal>
          <Reveal as="p" delay={200} className="contact-sub">
            {t.contact.sub}
          </Reveal>
          <Reveal delay={300} className="contact-links">
            <a href={`mailto:${CONTACT_EMAIL}`} className="contact-email">
              {CONTACT_EMAIL} <span>↗</span>
            </a>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener" className="contact-wa">
              <span className="contact-wa-dot" />
              {t.contact.wa}
            </a>
          </Reveal>
        </div>
        <Reveal delay={150} className="contact-card">
          {!sent ? (
            <form onSubmit={submit} className="contact-form">
              <div className="contact-types">
                {t.contact.types.map((label, i) => (
                  <button key={i} type="button" onClick={() => setType(i)} className={i === type ? 'chip chip-on' : 'chip'} aria-pressed={i === type}>
                    {label}
                  </button>
                ))}
              </div>
              <input className="input" name="name" autoComplete="name" required placeholder={t.contact.name} aria-label={t.contact.name} {...field('name')} />
              <input className="input" name="email" type="email" autoComplete="email" required placeholder={t.contact.email} aria-label={t.contact.email} {...field('email')} />
              <textarea className="input" name="msg" rows={5} placeholder={t.contact.msg} aria-label={t.contact.msg} {...field('msg')} />
              <button type="submit" className="contact-send">
                {t.contact.send} →
              </button>
            </form>
          ) : (
            <div className="contact-sent" role="status">
              <div className="contact-sent-star">
                <Star size="100%" fill="#5EEAD4" />
              </div>
              <div className="contact-sent-t">{t.contact.sentT}</div>
              <div className="contact-sent-b">{t.contact.sentB}</div>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setForm(empty);
                }}
                className="contact-again"
              >
                {t.contact.again}
              </button>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
