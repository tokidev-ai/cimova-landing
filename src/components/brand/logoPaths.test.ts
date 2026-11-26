import { readFileSync } from 'node:fs';
import { ISOTYPE_SHAPES, LOGO_GRADIENTS, LOGO_VIEWBOX, WORDMARK_PATHS } from './logoPaths';

// The brand manual's master file (vitest runs from the project root).
const svg = new DOMParser().parseFromString(
  readFileSync('docs/superpowers/specs/assets/logo-horizontal.svg', 'utf8'),
  'image/svg+xml',
);

test('viewBox matches the spec SVG', () => {
  expect(svg.documentElement.getAttribute('viewBox')).toBe(LOGO_VIEWBOX.horizontal);
});

test('gradients match the spec SVG (ids are cv-<key>)', () => {
  const fromSpec = [...svg.querySelectorAll('linearGradient')].map((g) => ({
    key: g.id.replace(/^cv-/, ''),
    attrs: Object.fromEntries([...g.attributes].filter((a) => a.name !== 'id').map((a) => [a.name, a.value])),
    stops: [...g.querySelectorAll('stop')].map((s) => ({
      offset: Number(s.getAttribute('offset')),
      color: s.getAttribute('stop-color'),
    })),
  }));
  expect(LOGO_GRADIENTS).toEqual(fromSpec);
});

test('isotype and wordmark paths are the spec geometry, unchanged', () => {
  const paths = [...svg.querySelectorAll('path')];
  const loose = paths.filter((p) => p.parentElement?.tagName !== 'g');
  const grouped = paths.filter((p) => p.parentElement?.tagName === 'g');

  expect(
    ISOTYPE_SHAPES.map((s) => ({
      d: s.d,
      transform: s.transform ?? null,
      fill: s.fill === 'currentColor' ? 'currentColor' : `url(#cv-${s.fill})`,
    })),
  ).toEqual(loose.map((p) => ({ d: p.getAttribute('d'), transform: p.getAttribute('transform'), fill: p.getAttribute('fill') })));

  expect(grouped[0].parentElement!.getAttribute('fill')).toBe('currentColor');
  expect(WORDMARK_PATHS).toEqual(grouped.map((p) => p.getAttribute('d')));
});
