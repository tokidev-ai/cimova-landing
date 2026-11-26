import { translations } from './i18n';

type Node = unknown;

function walk(node: Node, path: string, visit: (value: unknown, path: string) => void) {
  visit(node, path);
  if (Array.isArray(node)) node.forEach((v, i) => walk(v, `${path}[${i}]`, visit));
  else if (node && typeof node === 'object') Object.entries(node).forEach(([k, v]) => walk(v, `${path}.${k}`, visit));
}

test('no empty strings in either language', () => {
  for (const lang of ['es', 'en'] as const) {
    let leaves = 0;
    walk(translations[lang], lang, (value, path) => {
      if (typeof value === 'string') {
        leaves++;
        expect(value.trim().length, path).toBeGreaterThan(0);
      }
    });
    expect(leaves).toBeGreaterThan(100);
  }
});

test('arrays have equal length across languages', () => {
  const lengths = (dict: unknown) => {
    const out: Record<string, number> = {};
    walk(dict, 'dict', (value, path) => { if (Array.isArray(value)) out[path] = value.length; });
    return out;
  };
  const es = lengths(translations.es);
  const en = lengths(translations.en);
  expect(Object.keys(es).length).toBeGreaterThan(5);
  expect(en).toEqual(es);
});

test('both dicts share the same key structure', () => {
  const shape = (dict: unknown) => {
    const out: string[] = [];
    walk(dict, 'dict', (_v, path) => out.push(path));
    return out;
  };
  expect(shape(translations.en)).toEqual(shape(translations.es));
});

test('hero H1 per brand', () => {
  expect(translations.es.hero.title).toBe('Tu negocio bajo control.');
  expect(translations.en.hero.title).toBe('Your business, under control.');
});

test('8 industries in contact', () => { expect(translations.es.contact.industries).toHaveLength(8); });
