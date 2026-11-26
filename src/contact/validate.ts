export interface ContactFields {
  name: string;
  email: string;
  industry: string;
  terms: boolean;
}

export type ContactField = 'name' | 'email' | 'industry' | 'terms';

export interface ContactValidation {
  ok: boolean;
  errors: Partial<Record<ContactField, true>>;
}

/**
 * One "@", no whitespace, a non-empty local part and a domain made of dot-separated, non-empty labels
 * with at least one dot ("a@b" fails). Deliberately not RFC-complete: the server is the real authority.
 */
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

/** Pure check of the required contact fields (phone and message are optional and not validated). */
export function validateContact(f: ContactFields): ContactValidation {
  const errors: ContactValidation['errors'] = {};
  if (f.name.trim() === '') errors.name = true;
  if (!EMAIL.test(f.email.trim())) errors.email = true;
  if (f.industry === '') errors.industry = true;
  if (!f.terms) errors.terms = true;
  return { ok: Object.keys(errors).length === 0, errors };
}
