import { validateContact } from './validate';

const valid = { name: 'Ana', email: 'ana@x.com', industry: 'nail', terms: true };

test('empty / wrong everything flags all four fields', () => {
  const r = validateContact({ name: '', email: 'x', industry: '', terms: false });
  expect(r.ok).toBe(false);
  expect(r.errors).toEqual({ name: true, email: true, industry: true, terms: true });
});

test('a valid form passes with no errors', () => {
  expect(validateContact(valid)).toEqual({ ok: true, errors: {} });
});

test('whitespace-only name is empty', () => {
  expect(validateContact({ ...valid, name: '   \t ' }).errors).toEqual({ name: true });
});

test('name is trimmed, not rejected for surrounding spaces', () => {
  expect(validateContact({ ...valid, name: '  Ana  ' }).ok).toBe(true);
});

test.each(['a@b', 'a b@c.com', 'a@b@c.com', '@c.com', 'a@.com', 'a@c.', 'a@c..com', 'ana', '', '   '])(
  'rejects bad email %j',
  (email) => {
    expect(validateContact({ ...valid, email }).errors).toEqual({ email: true });
  },
);

test.each(['a+b@c.co', 'ana.perez@mail.example.com', ' ana@x.com ', 'ANA@X.COM'])('accepts email %j', (email) => {
  expect(validateContact({ ...valid, email }).ok).toBe(true);
});

test('terms must be true', () => {
  expect(validateContact({ ...valid, terms: false }).errors).toEqual({ terms: true });
});

test('industry must be chosen', () => {
  expect(validateContact({ ...valid, industry: '' }).errors).toEqual({ industry: true });
});
