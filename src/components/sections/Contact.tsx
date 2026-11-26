import { AlertCircleIcon, ArrowDown01Icon, WhatsappIcon } from '@hugeicons/core-free-icons';
import { useEffect, useId, useRef, useState, type CSSProperties, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { useReveal } from '../../anim/useReveal';
import { useAmbientPause } from '../../anim/useAmbientPause';
import { legalUrl, whatsappUrl } from '../../config';
import { validateContact, type ContactField } from '../../contact/validate';
import type { Dict, Lang } from '../../i18n';
import { Halos } from '../brand/Halos';
import { NovaStar } from '../brand/NovaStar';
import { Button } from '../ui/Button';
import { GlassCard } from '../ui/GlassCard';
import { Icon } from '../ui/Icon';
import { Kicker } from '../ui/Kicker';
import { FinalCta } from './FinalCta';
import './contact.css';

interface ContactProps {
  t: Dict;
  lang: Lang;
}

/** Stable option values. Order and length MUST match `Dict.contact.industries` (guarded by a test). */
export const INDUSTRY_KEYS = ['barber', 'nail', 'spa', 'cleaning', 'contractor', 'landscaping', 'auto', 'other'] as const;

interface Values {
  name: string;
  email: string;
  phone: string;
  industry: string;
  message: string;
  terms: boolean;
}

const EMPTY: Values = { name: '', email: '', phone: '', industry: '', message: '', terms: false };

/** Eight stars flying out of the success mark, as fixed offsets (px) so the CSS needs no trigonometry. */
const BURST = Array.from({ length: 8 }, (_, i) => {
  const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
  const radius = i % 2 === 0 ? 84 : 62;
  return {
    x: Math.round(Math.cos(angle) * radius),
    y: Math.round(Math.sin(angle) * radius),
    size: i % 2 === 0 ? 14 : 10,
    delay: (i % 4) * 0.05,
  };
});

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  children: (a: { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }) => ReactNode;
}

/** Label + control + inline error. The error is text with an icon (never color alone) and is the control's description. */
function Field({ id, label, error, children }: FieldProps) {
  const errId = `${id}-error`;
  return (
    <div className="field" data-invalid={error ? '' : undefined}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      {children({ id, ...(error ? { 'aria-invalid': true as const, 'aria-describedby': errId } : {}) })}
      {error && <FieldError id={errId}>{error}</FieldError>}
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p className="field__error" id={id}>
      <Icon icon={AlertCircleIcon} size={16} />
      <span>{children}</span>
    </p>
  );
}

export function Contact({ t, lang }: ContactProps) {
  const c = t.contact;
  const uid = useId();
  const ids = {
    name: `${uid}-name`,
    email: `${uid}-email`,
    phone: `${uid}-phone`,
    industry: `${uid}-industry`,
    message: `${uid}-message`,
    terms: `${uid}-terms`,
  };

  const [values, setValues] = useState<Values>(EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const [sent, setSent] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const industryRef = useRef<HTMLSelectElement>(null);
  const termsRef = useRef<HTMLInputElement>(null);
  const sentHeadingRef = useRef<HTMLHeadingElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const resetRequested = useRef(false);
  /** A pending "focus this invalid field" request; honoured after the commit that renders its error. */
  const [focusRequest, setFocusRequest] = useState<{ field: ContactField }>();
  /** Height of the form card at send time: the sent panel keeps it, so the page below does not jump. */
  const [lockedHeight, setLockedHeight] = useState<number>();

  // Scoped to the form body only: FinalCta runs its own useReveal on its own nodes, so no element is animated twice
  // and the form reveals when it scrolls in, not when the CTA does.
  useReveal(bodyRef, { stagger: 0.1 });
  // Endless decorative CSS animations (the CTA glow, halos) pause while the section is offscreen.
  const root = useRef<HTMLElement>(null);
  useAmbientPause(root);

  // Errors are derived: nothing shows before the first submit attempt, then each one disappears as soon as its field is fixed.
  const errors = submitted ? validateContact(values).errors : {};

  // Focus: the success heading when sent, the first field after "send another".
  useEffect(() => {
    if (sent) sentHeadingRef.current?.focus();
    else if (resetRequested.current) {
      resetRequested.current = false;
      nameRef.current?.focus();
    }
  }, [sent]);

  // Focus the first invalid field once React has committed aria-invalid / aria-describedby / the error element,
  // so screen readers announce the error together with the field.
  useEffect(() => {
    if (!focusRequest) return;
    const refs: Record<ContactField, HTMLElement | null> = {
      name: nameRef.current,
      email: emailRef.current,
      industry: industryRef.current,
      terms: termsRef.current,
    };
    refs[focusRequest.field]?.focus();
  }, [focusRequest]);

  const setText =
    (key: Exclude<keyof Values, 'terms'>) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setValues((v) => ({ ...v, [key]: e.target.value }));

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    const result = validateContact(values);
    if (!result.ok) {
      const first = (['name', 'email', 'industry', 'terms'] as const).find((field) => result.errors[field]);
      if (first) setFocusRequest({ field: first });
      return;
    }
    // TODO(endpoint): POST `values` (name, email, phone, industry, message, terms, lang) to the contact backend here and
    // only show the sent state once it answers OK. Until the endpoint exists this is local only: nothing leaves the browser.
    setLockedHeight(cardRef.current?.offsetHeight);
    setSent(true);
  };

  const sendAnother = () => {
    resetRequested.current = true;
    setValues(EMPTY);
    setSubmitted(false);
    setSent(false);
    setLockedHeight(undefined);
  };

  return (
    <section id="contacto" ref={root} className="contact">
      <FinalCta t={t} lang={lang} />

      <div className="contact__body" ref={bodyRef}>
        <div className="contact__bg" aria-hidden="true">
          <Halos variant="section" />
        </div>
        <div className="container contact__grid">
          <div className="contact__copy">
            <div data-reveal>
              <Kicker>{c.kicker}</Kicker>
            </div>
            <h2 className="contact__title" data-reveal>
              {c.title}
            </h2>
            <p className="contact__sub" data-reveal>
              {c.sub}
            </p>
            <div className="contact__wa" data-reveal>
              <Button href={whatsappUrl(lang, 'info')} variant="ghost" size="lg" external>
                <Icon icon={WhatsappIcon} size={20} />
                {c.whatsapp}
              </Button>
            </div>
          </div>

          <div className="contact__card-wrap" data-reveal>
            <GlassCard
              ref={cardRef}
              className="contact__card"
              style={sent && lockedHeight ? { minHeight: lockedHeight } : undefined}
            >
              {sent ? (
                <div className="sent" data-testid="contact-sent">
                  <div className="sent__mark" aria-hidden="true">
                    {BURST.map((b, i) => (
                      <span
                        key={i}
                        className="sent__spark"
                        style={{ '--x': `${b.x}px`, '--y': `${b.y}px`, '--delay': `${b.delay}s` } as CSSProperties}
                      >
                        <NovaStar size={b.size} />
                      </span>
                    ))}
                    <NovaStar size={52} glow />
                  </div>
                  <h3 className="sent__title" ref={sentHeadingRef} tabIndex={-1}>
                    {c.sentTitle}
                  </h3>
                  <p className="sent__body">{c.sentBody}</p>
                  <Button variant="ghost" onClick={sendAnother}>
                    {c.sentAgain}
                  </Button>
                </div>
              ) : (
                <form className="form" noValidate onSubmit={onSubmit}>
                  <Field id={ids.name} label={c.name} error={errors.name ? c.errors.name : undefined}>
                    {(a) => (
                      <input
                        {...a}
                        ref={nameRef}
                        className="field__control"
                        type="text"
                        name="name"
                        autoComplete="name"
                        aria-required="true"
                        value={values.name}
                        onChange={setText('name')}
                      />
                    )}
                  </Field>

                  <Field id={ids.email} label={c.email} error={errors.email ? c.errors.email : undefined}>
                    {(a) => (
                      <input
                        {...a}
                        ref={emailRef}
                        className="field__control"
                        type="email"
                        name="email"
                        autoComplete="email"
                        inputMode="email"
                        aria-required="true"
                        value={values.email}
                        onChange={setText('email')}
                      />
                    )}
                  </Field>

                  <Field id={ids.phone} label={c.phone}>
                    {(a) => (
                      <input
                        {...a}
                        className="field__control"
                        type="tel"
                        name="phone"
                        autoComplete="tel"
                        inputMode="tel"
                        value={values.phone}
                        onChange={setText('phone')}
                      />
                    )}
                  </Field>

                  <Field id={ids.industry} label={c.businessType} error={errors.industry ? c.errors.industry : undefined}>
                    {(a) => (
                      <div className="field__select">
                        <select
                          {...a}
                          ref={industryRef}
                          className="field__control"
                          name="industry"
                          aria-required="true"
                          data-empty={values.industry === '' ? '' : undefined}
                          value={values.industry}
                          onChange={setText('industry')}
                        >
                          <option value="" disabled>
                            {c.industryPlaceholder}
                          </option>
                          {c.industries.map((label, i) => (
                            <option key={INDUSTRY_KEYS[i]} value={INDUSTRY_KEYS[i]}>
                              {label}
                            </option>
                          ))}
                        </select>
                        <Icon icon={ArrowDown01Icon} size={18} className="field__chevron" />
                      </div>
                    )}
                  </Field>

                  <Field id={ids.message} label={c.message}>
                    {(a) => (
                      <textarea
                        {...a}
                        className="field__control field__control--area"
                        name="message"
                        rows={4}
                        value={values.message}
                        onChange={setText('message')}
                      />
                    )}
                  </Field>

                  <div className="field field--terms" data-invalid={errors.terms ? '' : undefined}>
                    <div className="terms">
                      <input
                        ref={termsRef}
                        id={ids.terms}
                        className="terms__box"
                        type="checkbox"
                        name="terms"
                        aria-required="true"
                        {...(errors.terms ? { 'aria-invalid': true, 'aria-describedby': `${ids.terms}-error` } : {})}
                        checked={values.terms}
                        onChange={(e) => setValues((v) => ({ ...v, terms: e.target.checked }))}
                      />
                      <label className="terms__label" htmlFor={ids.terms}>
                        {c.consent.before}{' '}
                        {/* legalUrl is deliberately not localized: /terms and /privacy never carry the /es prefix. */}
                        <a href={legalUrl('terms')} target="_blank" rel="noopener noreferrer">
                          {c.consent.terms}
                        </a>{' '}
                        {c.consent.and}{' '}
                        <a href={legalUrl('privacy')} target="_blank" rel="noopener noreferrer">
                          {c.consent.privacy}
                        </a>
                      </label>
                    </div>
                    {errors.terms && <FieldError id={`${ids.terms}-error`}>{c.errors.terms}</FieldError>}
                  </div>

                  <Button type="submit" variant="primary" size="lg" className="form__submit">
                    {c.send}
                  </Button>
                </form>
              )}
            </GlassCard>
          </div>
        </div>
      </div>
    </section>
  );
}
